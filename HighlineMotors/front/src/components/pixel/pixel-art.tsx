import { useMemo, type SVGProps } from 'react'

export type Palette = Record<string, string>

type Run = { x: number; y: number; w: number; color: string }

function toRuns(rows: string[], palette: Palette): Run[] {
  const runs: Run[] = []
  rows.forEach((row, y) => {
    let x = 0
    while (x < row.length) {
      const ch = row[x]
      const color = palette[ch]
      if (!color) {
        x++
        continue
      }
      let w = 1
      while (row[x + w] === ch) w++
      runs.push({ x, y, w, color })
      x += w
    }
  })
  return runs
}

/** Renders a character grid as crisp SVG pixels; "." (or any unmapped char) is transparent. */
export function PixelArt({
  rows,
  palette,
  title,
  ...props
}: { rows: string[]; palette: Palette; title?: string } & SVGProps<SVGSVGElement>) {
  const width = Math.max(...rows.map((r) => r.length))
  const runs = useMemo(() => toRuns(rows, palette), [rows, palette])
  return (
    <svg
      viewBox={`0 0 ${width} ${rows.length}`}
      shapeRendering="crispEdges"
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      {...props}
    >
      {title && <title>{title}</title>}
      {runs.map((r, i) => (
        <rect key={i} x={r.x} y={r.y} width={r.w} height={1} fill={r.color} />
      ))}
    </svg>
  )
}

/** Same as PixelArt but as a <g> so it can be positioned inside a larger SVG scene. */
export function PixelGroup({ rows, palette, x = 0, y = 0 }: { rows: string[]; palette: Palette; x?: number; y?: number }) {
  const runs = useMemo(() => toRuns(rows, palette), [rows, palette])
  return (
    <g transform={`translate(${x} ${y})`}>
      {runs.map((r, i) => (
        <rect key={i} x={r.x} y={r.y} width={r.w} height={1} fill={r.color} />
      ))}
    </g>
  )
}
