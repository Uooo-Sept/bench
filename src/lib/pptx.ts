import type { PresentationSlide } from '../data/demo'

function slideNumber(path: string) {
  return Number(/\/slide(\d+)\.xml$/.exec(path)?.[1] ?? 0)
}

function slideText(xml: string) {
  const doc = new DOMParser().parseFromString(xml, 'application/xml')
  if (doc.getElementsByTagName('parsererror').length) {
    throw new Error('PPTX 中的幻灯片 XML 无法解析')
  }

  const elements = Array.from(doc.getElementsByTagName('*'))
  const localName = (node: Element) =>
    node.localName || node.nodeName.split(':').pop() || ''
  const paragraphs = elements.filter((node) => localName(node) === 'p')
  if (paragraphs.length) {
    const lines = paragraphs
      .map((paragraph) =>
        Array.from(paragraph.getElementsByTagName('*'))
          .filter((node) => localName(node) === 't')
          .map((node) => node.textContent ?? '')
          .join('')
          .trim(),
      )
      .filter(Boolean)
    if (lines.length) return lines.join('\n')
  }

  return elements
    .filter((node) => localName(node) === 't')
    .map((node) => node.textContent ?? '')
    .join(' ')
    .trim()
}

/**
 * Extract slide text from a .pptx file entirely in the browser.
 * The original binary is kept out of GitHub and is stored separately in IndexedDB.
 */
export async function parsePptx(file: Blob): Promise<PresentationSlide[]> {
  const JSZip = (await import('jszip')).default
  let archive
  try {
    archive = await JSZip.loadAsync(await file.arrayBuffer())
  } catch {
    throw new Error('无法打开这个文件。请确认它是正常的 .pptx 演示文稿。')
  }

  const slidePaths = Object.keys(archive.files)
    .filter((path) => /^ppt\/slides\/slide\d+\.xml$/.test(path))
    .sort((a, b) => slideNumber(a) - slideNumber(b))

  if (!slidePaths.length) {
    throw new Error('没有找到幻灯片。请确认文件是 .pptx，而不是 .ppt 或 PDF。')
  }

  const slides: PresentationSlide[] = []
  for (const path of slidePaths) {
    const entry = archive.file(path)
    if (!entry) continue
    const xml = await entry.async('string')
    slides.push({ number: slideNumber(path), text: slideText(xml) })
  }

  if (!slides.length) throw new Error('没有读取到任何幻灯片内容。')
  return slides
}
