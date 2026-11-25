import { For, createUniqueId, type ComponentProps } from "solid-js"

// eisencode wordmark.
//
// Same 3x6 pixel font as the site, the CLI and the TUI. The muted half (EISEN)
// is dimmed, the bright half (CODE) is solid; both are drawn from the shared
// glyph table so they can never spell anything else.

const FONT: Record<string, string[]> = {
  E: ["111", "100", "100", "111", "100", "111"],
  I: ["1", "1", "1", "1", "1", "1"],
  S: ["111", "100", "100", "111", "001", "111"],
  N: ["1001", "1101", "1101", "1011", "1011", "1001"],
  C: ["1111", "1000", "1000", "1000", "1000", "1111"],
  O: ["1111", "1001", "1001", "1001", "1001", "1111"],
  D: ["1110", "1001", "1001", "1001", "1001", "1110"],
}

const LEFT = "EISEN"
const RIGHT = "CODE"
const CELLS_LEFT = 18
const CELLS_RIGHT = 18
const CELLS_GAP = 3
const CELLS_TOTAL = CELLS_LEFT + CELLS_GAP + CELLS_RIGHT
const CELLS_HIGH = 6
const CELL = 10
const PAD = 10
const WIDTH = CELLS_TOTAL * CELL + PAD * 2
const HEIGHT = CELLS_HIGH * CELL + PAD * 2

type Rect = { x: number; y: number; w: number; h: number }

function wordRects(word: string, x0: number): Rect[] {
  const rects: Rect[] = []
  let col = 0
  for (let i = 0; i < word.length; i++) {
    if (i) col += 1
    const glyph = FONT[word[i]]
    glyph.forEach((row, r) => {
      let run = -1
      for (let c = 0; c <= row.length; c++) {
        const on = c < row.length && row[c] === "1"
        if (on && run < 0) run = c
        if (!on && run >= 0) {
          rects.push({ x: x0 + (col + run) * CELL, y: PAD + r * CELL, w: (c - run) * CELL, h: CELL })
          run = -1
        }
      }
    })
    col += glyph[0].length
  }
  return rects
}

export function Wordmark(
  props: Pick<ComponentProps<"svg">, "class"> & { fade?: boolean; muted?: boolean; outline?: boolean },
) {
  const mask = createUniqueId()
  const maskGradient = createUniqueId()
  const left = wordRects(LEFT, PAD)
  const right = wordRects(RIGHT, PAD + (CELLS_LEFT + CELLS_GAP) * CELL)

  const paint = () =>
    props.outline
      ? { fill: "none", stroke: "currentColor", "stroke-width": 1 }
      : { fill: "currentColor" }

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      fill="none"
      classList={{
        [props.class ?? ""]: !!props.class,
        "overflow-visible [&_rect]:[vector-effect:non-scaling-stroke]": props.outline,
      }}
    >
      <g opacity={props.muted === false ? 1 : 0.6}>
        <g mask={props.fade === false ? undefined : `url(#${mask})`}>
          <g opacity={props.muted === false ? 1 : 0.7}>
            <For each={left}>{(r) => <rect x={r.x} y={r.y} width={r.w} height={r.h} {...paint()} />}</For>
          </g>
          <g>
            <For each={right}>{(r) => <rect x={r.x} y={r.y} width={r.w} height={r.h} {...paint()} />}</For>
          </g>
        </g>
      </g>
      <defs>
        <mask id={mask} style="mask-type:alpha" maskUnits="userSpaceOnUse" x="0" y="0" width={WIDTH} height={HEIGHT}>
          <rect width={WIDTH} height={HEIGHT} fill={`url(#${maskGradient})`} />
        </mask>
        <linearGradient id={maskGradient} x1={WIDTH / 2} y1={HEIGHT / 2} x2={WIDTH / 2} y2={HEIGHT} gradientUnits="userSpaceOnUse">
          <stop stop-color="white" stop-opacity="0.75" />
          <stop offset="1" stop-color="white" stop-opacity="0" />
        </linearGradient>
      </defs>
    </svg>
  )
}
