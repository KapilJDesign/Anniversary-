/**
 * A tiny Mercator map for the pin map. The land outline comes from the `world-atlas` package,
 * is decoded here (no map library) and cached after the first load.
 */

export interface Point {
  x: number
  y: number
}

export interface ViewBox {
  x: number
  y: number
  w: number
  h: number
}

const MAX_LAT = 82

/** Longitude stays as x; latitude becomes Mercator y (negated so north is up in SVG). */
export function project(lat: number, lng: number): Point {
  const clamped = Math.max(-MAX_LAT, Math.min(MAX_LAT, lat))
  const rad = (clamped * Math.PI) / 180
  const y = Math.log(Math.tan(Math.PI / 4 + rad / 2)) * (180 / Math.PI)
  return { x: lng, y: -y }
}

/** Frames all points with breathing room, keeping the container's aspect ratio. */
export function fitView(points: Point[], aspect: number, minWidth = 26, padding = 0.5): ViewBox {
  if (points.length === 0) return { x: -180, y: -90, w: 360, h: 360 / aspect }
  const xs = points.map((p) => p.x)
  const ys = points.map((p) => p.y)
  const minX = Math.min(...xs)
  const maxX = Math.max(...xs)
  const minY = Math.min(...ys)
  const maxY = Math.max(...ys)
  let w = Math.max((maxX - minX) * (1 + padding * 2), minWidth)
  let h = Math.max((maxY - minY) * (1 + padding * 2), minWidth / aspect)
  if (w / h > aspect) h = w / aspect
  else w = h * aspect
  w = Math.min(w, 360)
  h = w / aspect
  return { x: (minX + maxX) / 2 - w / 2, y: (minY + maxY) / 2 - h / 2, w, h }
}

type Position = [number, number]

interface Topology {
  arcs: Position[][]
  transform: { scale: Position; translate: Position }
  objects: Record<string, TopoGeometry>
}

type TopoGeometry =
  | { type: 'GeometryCollection'; geometries: TopoGeometry[] }
  | { type: 'MultiPolygon'; arcs: number[][][] }
  | { type: 'Polygon'; arcs: number[][] }
  | { type: string }

function decodeArcs(topology: Topology): Position[][] {
  const { scale, translate } = topology.transform
  return topology.arcs.map((arc) => {
    let x = 0
    let y = 0
    return arc.map(([dx, dy]): Position => {
      x += dx
      y += dy
      return [x * scale[0] + translate[0], y * scale[1] + translate[1]]
    })
  })
}

function stitchRing(indices: number[], arcs: Position[][]): Position[] {
  const ring: Position[] = []
  for (const index of indices) {
    const arc = index >= 0 ? arcs[index] : arcs[~index].slice().reverse()
    for (let k = ring.length ? 1 : 0; k < arc.length; k++) ring.push(arc[k])
  }
  return ring
}

function collectRings(geometry: TopoGeometry, arcs: Position[][], out: Position[][]): void {
  if (geometry.type === 'GeometryCollection') {
    for (const child of (geometry as { geometries: TopoGeometry[] }).geometries) collectRings(child, arcs, out)
  } else if (geometry.type === 'MultiPolygon') {
    for (const polygon of (geometry as { arcs: number[][][] }).arcs) {
      for (const ring of polygon) out.push(stitchRing(ring, arcs))
    }
  } else if (geometry.type === 'Polygon') {
    for (const ring of (geometry as { arcs: number[][] }).arcs) out.push(stitchRing(ring, arcs))
  }
}

const round = (n: number) => Math.round(n * 100) / 100

/**
 * The outline is cut at the antimeridian, so a ring can jump from +180 to -180 and would draw a
 * line straight across the map. Splitting it there gives each side its own closed shape.
 */
function splitAtAntimeridian(ring: Position[]): Position[][] {
  const runs: Position[][] = []
  let run: Position[] = [ring[0]]
  for (let i = 1; i < ring.length; i++) {
    if (Math.abs(ring[i][0] - ring[i - 1][0]) > 180) {
      runs.push(run)
      run = []
    }
    run.push(ring[i])
  }
  runs.push(run)
  const closingWraps = Math.abs(ring[0][0] - ring[ring.length - 1][0]) > 180
  if (!closingWraps && runs.length > 1) {
    const first = runs.shift() as Position[]
    runs[runs.length - 1] = runs[runs.length - 1].concat(first)
  }
  return runs
}

function buildPath(topology: Topology): string {
  const arcs = decodeArcs(topology)
  const rings: Position[][] = []
  for (const object of Object.values(topology.objects)) collectRings(object, arcs, rings)
  let d = ''
  for (const ring of rings) {
    // Antarctica stretches the map for no benefit here.
    if (ring.every(([, lat]) => lat < -58)) continue
    for (const piece of splitAtAntimeridian(ring)) {
      if (piece.length < 3) continue
      const points = piece.map(([lng, lat]) => project(lat, lng))
      d += `M${points.map((p) => `${round(p.x)} ${round(p.y)}`).join('L')}Z`
    }
  }
  return d
}

let landPath: Promise<string> | null = null

export function loadLandPath(): Promise<string> {
  landPath ??= import('world-atlas/land-110m.json').then((module) =>
    buildPath(module.default as unknown as Topology),
  )
  return landPath
}
