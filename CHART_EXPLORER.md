# Government finance chart explorer

`/chart-explorer.html` is a noindex review surface using the existing published
IMF benchmark (2005–2025). It adds no loader, data pointer, hosting provider or
production navigation entry.

- `lib/chart-explorer-model.js` owns country/period selection, actual-year
  boundaries and percentage-point calculations. Missing baseline values stay
  missing. Stock debt and annual flow measures have separate definitions.
- `chart-explorer.js` owns the compact controls, inline country readout and source
  context. It mounts controls once, keeps the timeline attached during pointer
  capture, and updates SVG coordinates in place for fractional timeline movement. Trend and
  ranking use `PSDPlot`; the shared `PSDChart` rail supplies
  the exact table, CSV, attributed PNG and citation.
- `lib/chart-renderer.js` adds opt-in end labels with collision handling,
  dash patterns, series emphasis, axis formatting and aligned bar values. Its
  reusable range navigator supports dragging either edge, panning the selected
  window, clicking outside to recenter, and keyboard control. The main plot can
  brush-select a year range in either direction; double-click resets it. Line
  geometry, axes and direct labels transition together in 280 ms. Interrupted
  transitions continue from the current projection. The full series remains clipped
  behind the viewport so dragging can reveal years continuously; exact integer
  years, tables and URL state commit on release. Single-year views show a point.
  Live dragging is applied immediately and
  reduced-motion preferences respected. These interactions are opt-in.
  Existing consumers retain their defaults.
- Country, metric, range, comparison year, view, axis scale and level/change mode survive
  in the shareable URL. Up to four countries keep the comparison readable.
- All/10/5/3-year presets, exact year selectors, undo and reset supplement the
  drag controls. Trend axes fit the visible values by default and disclose this
  explicitly; the zero-baseline toggle is shareable. Rankings always use zero.

The source drawer identifies the artifact, vintage, exact IMF source file,
indicator, institutional composition and the compact artifact's status limits.
The explorer shows IMF estimates and years the IMF does not call final, and names them under the chart. An extract without a status per value ends at each metric's latest actual year.
It does not recreate OWID's nineteenth-century data coverage or provide a map.
The preview UI is English; existing global navigation retains its language switch.

Focused checks:

```sh
node --test tests/unit/chart-explorer.spec.mjs tests/unit/chart-renderer.spec.mjs tests/unit/chart-registry.spec.mjs
npm run check:chart-assets
npm run check:chart-ownership
npm run check:chart-coverage
```

`tests/browser/chart-explorer.spec.mjs` covers browser state, live timeline dragging,
plot brushing, keyboard movement, reset/undo, reduced motion and exports in the
existing cloud browser lane. Follow the machine-wide resource guard rules for
local checks/previews. Structural release requires full exact-commit cloud
verification; local browser verification is not a production release receipt.

The compact direct labels align country names with exact values; long names wrap.
Hovering a country label or focusing its legend button emphasizes its series.
Image export finishes an in-flight transition before capturing the chart, keeping
its geometry consistent with the exact published values. Timeline projection
coordinates can be fractional; no fractional observations enter the accessor,
table, CSV, tooltip or source data.
