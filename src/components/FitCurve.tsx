const W = 1040
const H = 188
const PAD = { left: 40, right: 18, top: 16, bottom: 30 }

const X_MAX = 24
const Y_MAX = 2.4
const MU = 0.32
const K = 2.4
const T0 = 11.5

const xScale = (x: number) => PAD.left + (x / X_MAX) * (W - PAD.left - PAD.right)
const yScale = (y: number) => H - PAD.bottom - (y / Y_MAX) * (H - PAD.top - PAD.bottom)
const growth = (x: number) => K / (1 + Math.exp(-MU * (x - T0)))

const curve = Array.from({ length: 97 }, (_, i) => {
  const x = (i / 96) * X_MAX
  return { x, y: growth(x) }
})
const curvePath = curve
  .map((point, i) => `${i === 0 ? 'M' : 'L'} ${xScale(point.x).toFixed(2)} ${yScale(point.y).toFixed(2)}`)
  .join(' ')

const measured = [
  [0, 0.1],
  [2, 0.16],
  [4, 0.25],
  [6, 0.42],
  [8, 0.67],
  [10, 0.99],
  [12, 1.34],
  [14, 1.66],
  [16, 1.93],
  [18, 2.11],
  [20, 2.22],
  [22, 2.31],
  [24, 2.34],
]

// A tangent through the steepest point of the logistic curve, drawn as an annotation.
const tangentStart = { x: 6.3, y: growth(T0) + (MU * K) / 4 * (6.3 - T0) }
const tangentEnd = { x: 16.7, y: growth(T0) + (MU * K) / 4 * (16.7 - T0) }

export function FitCurve() {
  return (
    <figure className="fit-curve">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label="生长曲线与 μmax 拟合示意，包含实测点和拟合曲线"
        preserveAspectRatio="xMidYMid meet"
      >
        <g className="fit-grid" aria-hidden="true">
          {[0, 0.6, 1.2, 1.8, 2.4].map((value) => (
            <line
              key={value}
              x1={PAD.left}
              x2={W - PAD.right}
              y1={yScale(value)}
              y2={yScale(value)}
            />
          ))}
          {[0, 6, 12, 18, 24].map((value) => (
            <line
              key={value}
              x1={xScale(value)}
              x2={xScale(value)}
              y1={PAD.top}
              y2={H - PAD.bottom}
            />
          ))}
        </g>

        <g className="fit-axes" aria-hidden="true">
          <line
            x1={PAD.left}
            x2={W - PAD.right}
            y1={H - PAD.bottom}
            y2={H - PAD.bottom}
          />
          <line
            x1={PAD.left}
            x2={PAD.left}
            y1={PAD.top}
            y2={H - PAD.bottom}
          />
          {[0, 0.6, 1.2, 1.8, 2.4].map((value) => (
            <text key={value} x={PAD.left - 10} y={yScale(value) + 3} textAnchor="end">
              {value.toFixed(1)}
            </text>
          ))}
          {[0, 6, 12, 18, 24].map((value) => (
            <text key={value} x={xScale(value)} y={H - 8} textAnchor="middle">
              {value}
            </text>
          ))}
        </g>

        <line
          className="fit-tangent"
          x1={xScale(tangentStart.x)}
          y1={yScale(tangentStart.y)}
          x2={xScale(tangentEnd.x)}
          y2={yScale(tangentEnd.y)}
        />
        <path className="fit-line" d={curvePath} />

        {measured.map(([x, y]) => (
          <circle
            key={x}
            className="fit-point"
            cx={xScale(x)}
            cy={yScale(y)}
            r="3"
          />
        ))}

        <g className="fit-marker" aria-hidden="true">
          <circle cx={xScale(T0)} cy={yScale(growth(T0))} r="5.5" />
          <line
            x1={xScale(T0)}
            x2={xScale(T0) + 60}
            y1={yScale(growth(T0))}
            y2={yScale(growth(T0)) - 32}
          />
          <text x={xScale(T0) + 68} y={yScale(growth(T0)) - 36}>
            μmax
          </text>
        </g>
      </svg>
      <figcaption>
        <span>示例数据 · OD₆₀₀ / h</span>
        <span className="fit-legend">
          <span className="fit-legend__dot" />
          实测点
          <span className="fit-legend__line" />
          拟合
        </span>
      </figcaption>
    </figure>
  )
}
