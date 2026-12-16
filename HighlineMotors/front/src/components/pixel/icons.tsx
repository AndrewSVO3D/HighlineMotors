import type { SVGProps } from 'react'
import { PixelArt } from './pixel-art'

const INK = { x: 'currentColor' }

const GRIDS = {
  dashboard: ['xxx.xxx', 'xxx.xxx', 'xxx.xxx', '.......', 'xxx.xxx', 'xxx.xxx', 'xxx.xxx'],
  inventory: ['..xxx..', '.x...x.', 'xxxxxxx', 'x.xxx.x', 'xxxxxxx', 'xx...xx', 'xx...xx'],
  vehicle: ['xxxxxxx', 'x.....x', 'x.xxxxx', 'x.....x', 'x.xxxxx', 'x.....x', 'xxxxxxx'],
  customers: ['..xxx..', '..xxx..', '..xxx..', '.......', '.xxxxx.', 'xxxxxxx', 'xxxxxxx'],
  appointments: ['.x...x.', 'xxxxxxx', 'x.....x', 'x.x.x.x', 'x.....x', 'x.x.x.x', 'xxxxxxx'],
  chevron: ['x...', 'xx..', '.xx.', '..xx', '.xx.', 'xx..', 'x...'],
  sale: ['xxxxxx.', 'x....x.', 'x.xx.x.', 'x....xx', 'x.xx.x.', 'x....x.', 'xxxxxx.'],
} as const

export type PixelIconName = keyof typeof GRIDS

export function PixelIcon({ name, ...props }: { name: PixelIconName } & SVGProps<SVGSVGElement>) {
  return <PixelArt rows={[...GRIDS[name]]} palette={INK} {...props} />
}

/** Framed, colored icon tile used on the dashboard stat cards. */
export function IconTile({ name, className = '' }: { name: PixelIconName; className?: string }) {
  return (
    <span className={`inline-flex size-9 items-center justify-center border-2 border-ink ${className}`}>
      <PixelIcon name={name} className="size-4 text-ink" />
    </span>
  )
}
