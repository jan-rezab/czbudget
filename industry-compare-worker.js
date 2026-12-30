/* Reads one large country file off the main thread and returns single Eurostat series.
 * The EU file unpacks to tens of megabytes; parsing it in the page would freeze it. */
let ready;
const key = s => [s.frequency, s.measure, s.adjustment || 'unknown', s.measure === 'index' ? String(s.base_period || 'unknown') : 'none', s.is_total ? 'TOTAL' : s.industry_code].join('|');
async function load(file) {
  const response = await fetch(file);
  if (!response.ok) throw new Error(String(response.status));
  const series = new Map();
  for (const s of (await response.json()).series) {
    if (s.channel !== 'eurostat' || series.has(key(s))) continue;
    series.set(key(s), {points: s.points.filter(p => Number.isFinite(p.value)).map(p => [p.period, p.value, p.retrieved_at || s.retrieved_at, p.source_url || s.source_url])});
  }
  return series;
}
self.onmessage = async ({data}) => {
  try {
    ready ||= load(data.file);
    self.postMessage({id: data.id, series: (await ready).get(data.key) || null});
  } catch (error) {
    ready = undefined;
    self.postMessage({id: data.id, error: true});
  }
};
