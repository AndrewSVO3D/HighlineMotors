import { PixelCarGroup } from './cars'
import { PixelGroup } from './pixel-art'

const MOON = ['..xxxx..', '.xxxxxx.', 'xxxxxxxx', 'xxxxxxxx', 'xxxxxxxx', 'xxxxxxxx', '.xxxxxx.', '..xxxx..']
const TREE = ['...lll...', '..llgll..', '.lgggggl.', 'lggggdggl', 'gggdggggg', '.ggggggd.', '..ggdgg..', '....t....', '....t....', '....t....', '...ttt...']
const STARS: [number, number][] = [
  [14, 10], [38, 22], [61, 8], [84, 18], [109, 6], [131, 24], [152, 12], [181, 30], [24, 34], [96, 32], [146, 36], [71, 40], [190, 8],
]
const SKYLINE: [number, number, number][] = [
  [0, 62, 10], [10, 56, 8], [18, 60, 12], [30, 52, 7], [37, 58, 11], [150, 54, 9], [159, 60, 12], [171, 50, 8], [179, 58, 10], [189, 54, 11],
]

/** Night-time pixel diorama of the dealership lot shown on the sign-in screen. */
export function LotScene({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 104" shapeRendering="crispEdges" className={className} role="img" aria-label="Pixel art of the Highline Motors lot at night">
      <rect width="200" height="104" fill="#141c2e" />
      {STARS.map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={x % 3 === 0 ? '#e8c46b' : '#9aa6bd'} />
      ))}
      <PixelGroup rows={MOON} palette={{ x: '#e8c46b' }} x={168} y={10} />

      {SKYLINE.map(([x, y, w]) => (
        <g key={x}>
          <rect x={x} y={y} width={w} height={80 - y} fill="#27324b" />
          <rect x={x + 2} y={y + 4} width="1" height="1" fill="#3e4b69" />
          <rect x={x + w - 3} y={y + 8} width="1" height="1" fill="#3e4b69" />
        </g>
      ))}

      {/* lot platform */}
      <rect x="18" y="80" width="166" height="14" fill="#3a4357" />
      <rect x="22" y="94" width="158" height="3" fill="#2a3244" />
      <rect x="26" y="97" width="150" height="2" fill="#1f2636" />
      <rect x="18" y="80" width="166" height="1" fill="#5a647b" />
      {[46, 74, 102, 130, 158].map((x) => (
        <rect key={x} x={x} y="91" width="8" height="1" fill="#e8c46b" />
      ))}

      {/* showroom */}
      <rect x="52" y="54" width="102" height="26" fill="#47536f" />
      <rect x="154" y="56" width="10" height="24" fill="#323c55" />
      <rect x="48" y="49" width="110" height="6" fill="#e8c46b" />
      <rect x="48" y="55" width="110" height="1" fill="#b9963f" />
      <rect x="158" y="51" width="8" height="4" fill="#c9a54f" />
      <rect x="92" y="45" width="22" height="4" fill="#8b97ad" />
      <rect x="94" y="46" width="18" height="2" fill="#5d6984" />
      {[56, 76, 96, 116, 136].map((x) => (
        <g key={x}>
          <rect x={x} y="58" width="16" height="19" fill="#e9d48d" />
          <rect x={x} y="58" width="16" height="2" fill="#f6e7b4" />
          <rect x={x + 3} y="70" width="9" height="3" fill="#c9a54f" />
        </g>
      ))}
      <rect x="52" y="77" width="102" height="3" fill="#2f3850" />

      <PixelGroup rows={TREE} palette={{ l: '#7fae6c', g: '#4f7a4a', d: '#3b5d3a', t: '#6b5038' }} x={30} y={66} />

      {/* lamp post */}
      <rect x="168" y="56" width="2" height="26" fill="#8b97ad" />
      <rect x="164" y="54" width="8" height="2" fill="#8b97ad" />
      <rect x="164" y="56" width="4" height="2" fill="#f3d27a" />

      <PixelCarGroup body="Sedan" color="Blue" x={42} y={80} />
      <PixelCarGroup body="Sedan" color="Red" x={84} y={80} />
      <PixelCarGroup body="Sedan" color="Gold" x={126} y={80} />
    </svg>
  )
}
