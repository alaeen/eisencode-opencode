import { For, type ComponentProps } from "solid-js"

// eisencode brand marks.
//
// The art is the same 3x6 pixel font used by the CLI, the TUI wordmark and the
// site, so every surface draws identical glyphs. Do not replace these with
// eisencode's logo components: that mark is its own trademark.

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

type Rect = { x: number; y: number; w: number; h: number }

function wordRects(word: string, cell: number, x0: number, y0: number): Rect[] {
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
          rects.push({ x: x0 + (col + run) * cell, y: y0 + r * cell, w: (c - run) * cell, h: cell })
          run = -1
        }
      }
    })
    col += glyph[0].length
  }
  return rects
}

// Mark is the single-letter "E" tile used for favicons and app chrome.
export const Mark = (props: { class?: string }) => {
  const cell = 2
  const rects = wordRects("E", cell, 2, 2)
  return (
    <svg
      data-component="logo-mark"
      classList={{ [props.class ?? ""]: !!props.class }}
      viewBox="0 0 14 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <For each={rects}>{(r) => <rect x={r.x} y={r.y} width={r.w} height={r.h} fill="currentColor" />}</For>
    </svg>
  )
}

// Splash is the enlarged mark shown on boot / launch screens.
export const Splash = (props: Pick<ComponentProps<"svg">, "ref" | "class">) => {
  const cell = 10
  const rects = wordRects("EISEN", cell, 10, 10)
  return (
    <svg
      ref={props.ref}
      data-component="logo-splash"
      classList={{ [props.class ?? ""]: !!props.class }}
      viewBox="0 0 200 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <For each={rects}>
        {(r) => <rect x={r.x} y={r.y} width={r.w} height={r.h} fill="currentColor" opacity="0.55" />}
      </For>
    </svg>
  )
}

// Logo is the horizontal EISEN CODE lockup (EISEN muted, CODE bright).
export const Logo = (props: { class?: string }) => {
  const cell = 2
  const pad = 1
  const left = wordRects(LEFT, cell, pad, pad)
  const right = wordRects(RIGHT, cell, pad + (CELLS_LEFT + CELLS_GAP) * cell, pad)
  return (
    <svg
      data-component="logo-logo"
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${CELLS_TOTAL * cell + pad * 2} ${CELLS_HIGH * cell + pad * 2}`}
      fill="none"
      classList={{ [props.class ?? ""]: !!props.class }}
    >
      <For each={left}>{(r) => <rect x={r.x} y={r.y} width={r.w} height={r.h} fill="currentColor" opacity="0.55" />}</For>
      <For each={right}>{(r) => <rect x={r.x} y={r.y} width={r.w} height={r.h} fill="currentColor" />}</For>
    </svg>
  )
}
