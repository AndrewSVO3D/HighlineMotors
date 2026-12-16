import type { SVGProps } from 'react'
import type { BodyStyle } from '@/lib/types'
import { PixelArt, PixelGroup, type Palette } from './pixel-art'

const SEDAN = [
  '.............kkkkkkkkkkkkkk',
  '...........kkGGggggkkgggggggkk',
  '..........kGGgggggkkggggggggggk',
  '.........kGggggggkkgggggggggggkk',
  '...kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk',
  '..kllllllllllllllllllllllllllllllllkk',
  '.krbbbbbbbbbbbbbbsbbbbbbbbbbbbbbbbbbbyk',
  '.kbbbbbbbbbbbbbbbsbbbbbbbbbbbbbbbbbbbbk',
  '.ksssskkkkkksssssssssssssssskkkkkksssssk',
  '..kkk.khhhhk.kkkkkkkkkkkkkkkhhhhk.kkk',
  '......khhhhk...............khhhhk',
  '.......kkkk.................kkkk',
]

const SUV = [
  '..........kkkkkkkkkkkkkkkkkkk',
  '.........kGGgggggkkgggggkkggggk',
  '.........kGggggggkkgggggkkgggggk',
  '.........kggggggggkkgggggkkggggggkk',
  '..kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk',
  '..kllllllllllllllllllllllllllllllllllkk',
  '.krbbbbbbbbbbbbbbbsbbbbbbbbbbbbbbbbbbbyk',
  '.kbbbbbbbbbbbbbbbbsbbbbbbbbbbbbbbbbbbbbk',
  '.ksssskkkkkkssssssssssssssssskkkkkksssssk',
  '..kkk.khhhhk.kkkkkkkkkkkkkkkkhhhhk.kkk',
  '......khhhhk................khhhhk',
  '.......kkkk..................kkkk',
]

const TRUCK = [
  '......................kkkkkkkkkk',
  '.....................kGGggggkgggkk',
  '....................kGgggggggkggggkk',
  '....................kgggggggkgggggkk',
  '.kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk',
  '.kllllllllllllllllkllllllllllllllllllkk',
  '.krbbbbbbbbbbbbbbbkbbbbbbbbbbbbbbbbbbyk',
  '.kbbbbbbbbbbbbbbbbkbbbbbsbbbbbbbbbbbbbk',
  '.ksssskkkkkksssssssssssssssskkkkkksssssk',
  '..kkk.khhhhk.kkkkkkkkkkkkkkkhhhhk.kkk',
  '......khhhhk...............khhhhk',
  '.......kkkk.................kkkk',
]

const SHAPES: Record<BodyStyle, string[]> = { Sedan: SEDAN, SUV, Truck: TRUCK }

const PAINT: Record<string, [string, string, string]> = {
  silver: ['#c9ccd3', '#9aa0ab', '#e3e5ea'],
  white: ['#eceef1', '#c2c7cf', '#ffffff'],
  black: ['#3a4150', '#252b37', '#59627a'],
  blue: ['#5b80c2', '#3f5f99', '#86a6dc'],
  gray: ['#8b919c', '#6b717c', '#aab0ba'],
  red: ['#c8574f', '#953b35', '#e07d75'],
  green: ['#5f9a6b', '#46774f', '#86bf92'],
  gold: ['#e8c46b', '#c39f45', '#f5dc9a'],
}

function palette(color: string): Palette {
  // real paint names look like "Navarra Blue" or "Deep Black Pearl": use the first known color word in the name
  const key = color.toLowerCase().split(/\s+/).reverse().find((word) => word in PAINT) ?? (color.toLowerCase().includes('grey') ? 'gray' : 'silver')
  const [b, s, l] = PAINT[key]
  return {
    k: '#1b2233',
    b,
    s,
    l,
    g: '#8fa6bd',
    G: '#c8d6e3',
    h: '#b9bec6',
    y: '#f3d27a',
    r: '#d0574f',
  }
}

export function PixelCar({
  body = 'Sedan',
  color = 'Silver',
  label,
  ...props
}: { body?: BodyStyle; color?: string; label?: string } & SVGProps<SVGSVGElement>) {
  return <PixelArt rows={SHAPES[body]} palette={palette(color)} title={label} {...props} />
}

export function PixelCarGroup({ body = 'Sedan', color = 'Silver', x, y }: { body?: BodyStyle; color?: string; x: number; y: number }) {
  return <PixelGroup rows={SHAPES[body]} palette={palette(color)} x={x} y={y} />
}
