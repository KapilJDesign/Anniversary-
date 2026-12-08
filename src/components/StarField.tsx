import { Sparkle } from './Sparkle'

/** Hand-placed twinkling stars (position in %, size in px, delay in s). */
const twinkles = [
  { x: 12, y: 9, s: 9, d: 0 },
  { x: 84, y: 6, s: 7, d: 1.2 },
  { x: 70, y: 22, s: 11, d: 2.1 },
  { x: 8, y: 34, s: 7, d: 0.7 },
  { x: 92, y: 46, s: 8, d: 3 },
  { x: 18, y: 63, s: 10, d: 1.8 },
  { x: 78, y: 74, s: 7, d: 0.4 },
  { x: 42, y: 90, s: 9, d: 2.6 },
]

/** The night sky behind the opening and closing chapters. Fixed, so it never scrolls. */
export function StarField({ visible }: { visible: boolean }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden transition-opacity duration-1000"
      style={{ opacity: visible ? 1 : 0 }}
    >
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(70% 45% at 50% 18%, rgb(125 45 73 / 0.42), transparent 70%), radial-gradient(60% 40% at 85% 95%, rgb(94 26 51 / 0.35), transparent 70%)',
        }}
      />
      <div className="stars-far absolute inset-0" />
      <div className="stars-near absolute inset-0" />
      {twinkles.map((t, i) => (
        <Sparkle
          key={i}
          className="absolute animate-twinkle text-starlight"
          style={{
            left: `${t.x}%`,
            top: `${t.y}%`,
            width: t.s,
            height: t.s,
            animationDelay: `${t.d}s`,
          }}
        />
      ))}
    </div>
  )
}
