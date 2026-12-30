// The site's signature drawing: equal squares, each worth one unit, with a part square for the remainder.
// One element holds the whole figure. Every row of squares is one CSS gradient layer and a mask cuts
// the gaps. The numbers must always stand beside it as text, so it is hidden from assistive
// technology. Colours come from the page: --square-<tone> for each tone and --square-empty for the rest.
(() => {
  const SIZE = 10, GAP = 2, STEP = SIZE + GAP;
  const round = (value) => Math.round(value * 1000) / 1000;

  // parts: [[value, tone], …]. fill "rows" starts in the bottom row, "columns" in the left column.
  function draw(parts, { cols = 10, rows = 10, fill = "rows", className = "", hatched = false } = {}) {
    const total = cols * rows, width = cols * STEP - GAP, height = rows * STEP - GAP;
    let end = 0;
    const spans = parts.map(([value, tone]) => { const start = end; end = Math.min(total, start + Math.max(0, value || 0)); return [start, end, tone]; });
    spans.push([end, total, "empty"]);
    const layers = Array.from({ length:rows }, (_, row) => {
      const runs = [];
      for (let col = 0; col < cols; col++) {
        const index = fill === "rows" ? row * cols + col : col * rows + row;
        for (const [start, stop, tone] of spans) {
          const from = Math.max(start, index), to = Math.min(stop, index + 1);
          if (to - from < 1e-9) continue;
          const left = col * STEP + (from - index) * SIZE, right = col * STEP + (to - index) * SIZE, last = runs.at(-1);
          if (last?.tone === tone) last.right = right; else runs.push({ tone, left, right });
        }
      }
      const stops = runs.map(({ tone, left, right }) => `var(--square-${tone}) ${round(left / width * 100)}% ${round(right / width * 100)}%`);
      // Each band covers its squares and the gaps on both sides. Browsers round bands to whole pixels,
      // and bands that only touch would leave a line where the hatched ground shows through.
      const tall = SIZE + 2 * GAP, top = round(((rows - 1 - row) * STEP - GAP) / (height - tall) * 100);
      return `linear-gradient(90deg,${stops.join(",")}) 0 ${top}%/100% ${round(tall / height * 100)}% no-repeat`;
    });
    const lines = (angle, length) => `repeating-linear-gradient(${angle}deg,#000 0 ${round(SIZE / length * 100)}%,transparent ${round(SIZE / length * 100)}% ${round(STEP / length * 100)}%)`;
    const mask = `${lines(90, width)},${lines(0, height)}`;
    // hatched: a transparent tone lets the page's --square-ground pattern through.
    const style = `display:block;width:100%;padding:0;border:0;aspect-ratio:${width}/${height};background:${layers.join(",")}${hatched ? ",var(--square-ground)" : ""};-webkit-mask:${mask};-webkit-mask-composite:source-in;mask:${mask};mask-composite:intersect`;
    return `<span class="block-squares ${className}" aria-hidden="true" style="${style}"></span>`;
  }

  window.PSDSquares = { draw };
})();
