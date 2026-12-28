export type StoredPresentationFile = {
  id: string
  name: string
  size: number
  type: string
  blob: Blob
}

const DB_NAME = 'bench-presentation-files'
const STORE_NAME = 'files'

function openDatabase() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    if (!('indexedDB' in window)) {
      reject(new Error('当前浏览器不支持本地文件存储'))
      return
    }
    const request = indexedDB.open(DB_NAME, 1)
    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' })
      }
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error ?? new Error('无法打开本地文件库'))
  })
}

function done(request: IDBRequest) {
  return new Promise<void>((resolve, reject) => {
    request.onsuccess = () => resolve()
    request.onerror = () => reject(request.error ?? new Error('本地文件写入失败'))
  })
}

export async function putPresentationFile(id: string, file: File) {
  const db = await openDatabase()
  try {
    const transaction = db.transaction(STORE_NAME, 'readwrite')
    await done(
      transaction.objectStore(STORE_NAME).put({
        id,
        name: file.name,
        size: file.size,
        type: file.type,
        blob: file,
      } satisfies StoredPresentationFile),
    )
  } finally {
    db.close()
  }
}

export async function getPresentationFile(id: string) {
  const db = await openDatabase()
  try {
    const request = db.transaction(STORE_NAME, 'readonly').objectStore(STORE_NAME).get(id)
    const value = await new Promise<StoredPresentationFile | undefined>((resolve, reject) => {
      request.onsuccess = () => resolve(request.result as StoredPresentationFile | undefined)
      request.onerror = () => reject(request.error ?? new Error('本地文件读取失败'))
    })
    return value
  } finally {
    db.close()
  }
}

export async function deletePresentationFile(id: string) {
  const db = await openDatabase()
  try {
    const transaction = db.transaction(STORE_NAME, 'readwrite')
    await done(transaction.objectStore(STORE_NAME).delete(id))
  } finally {
    db.close()
  }
}
