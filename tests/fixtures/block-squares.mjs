// Reads a drawn block-squares.js figure back into units per tone: whole squares plus the part square.
export const drawn = (locator, tone) => locator.locator(".block-squares").first().evaluate((node, wanted) => {
  const [width, height] = node.style.aspectRatio.split("/").map(Number), units = (percent) => { const x = percent / 100 * width; return Math.floor(x / 12 + 1e-4) + Math.min(10, Math.max(0, x - Math.floor(x / 12 + 1e-4) * 12)) / 10; };
  if (node.clientWidth < 60) throw new Error(`The squares collapsed to ${node.clientWidth}px`);
  const layers = node.getAttribute("style").match(/linear-gradient\(90deg,var[^/]*?\) 0 /g) || [];
  if (layers.length !== (height + 2) / 12) throw new Error(`Expected one layer per row, got ${layers.length}`);
  return layers.flatMap((layer) => [...layer.matchAll(/var\(--square-([\w-]+)\) ([\d.]+)% ([\d.]+)%/g)]).filter((match) => match[1] === wanted).reduce((sum, match) => sum + units(Number(match[3])) - units(Number(match[2])), 0);
}, tone);
