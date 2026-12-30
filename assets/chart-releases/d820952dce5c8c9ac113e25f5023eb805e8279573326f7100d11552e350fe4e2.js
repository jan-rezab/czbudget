/* Shared PSD plotting primitives. Adapters supply semantics; this file owns geometry
 * and interaction. No page-specific selectors, network data or accounting rules. */
(function (root) {
  'use strict';
  const palette = ['#a8b63f', '#c93237', '#8b8d83', '#171918'];
  const finite = value => typeof value === 'number' && Number.isFinite(value);
  const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  function domain(values, includeZero = true) {
    const valid = values.filter(finite);
    const low = Math.min(...(includeZero ? [0, ...valid] : valid.length ? valid : [0]));
    const high = Math.max(...(includeZero ? [0, ...valid] : valid.length ? valid : [0]));
    const rough = (high - low || 1) / 4;
    const power = 10 ** Math.floor(Math.log10(rough));
    const step = ([1, 2, 2.5, 5, 10].find(n => n >= rough / power) || 10) * power;
    let min = Math.floor(low / step) * step, max = Math.ceil(high / step) * step || step;
    if (min === max) { min -= step; max += step; }
    return { min, max, ticks: Array.from({ length: Math.round((max - min) / step) + 1 }, (_, i) => min + i * step) };
  }
  function labelPositions(items, min, max, gap = 27) {
    const labels = items.map(item => ({ ...item })).sort((a, b) => a.y - b.y);
    labels.forEach((label, index) => { label.labelY = Math.max(label.y, index ? labels[index - 1].labelY + gap : min); });
    if (labels.length) {
      labels[labels.length - 1].labelY = Math.min(max, labels[labels.length - 1].labelY);
      for (let i = labels.length - 2; i >= 0; i--) labels[i].labelY = Math.min(labels[i].labelY, labels[i + 1].labelY - gap);
    }
    return labels;
  }
  let chartID = 0;
  function rangeFromPixels(a, b, left, width, count, endpointAligned = false) {
    const at = value => Math.max(0, Math.min(count - 1, endpointAligned ? Math.round((value - left) / width * (count - 1)) : Math.floor((value - left) / width * count)));
    return [Math.min(at(a), at(b)), Math.max(at(a), at(b))];
  }
  function moveRange(start, end, delta, min, max) {
    const shift = Math.max(min - start, Math.min(max - end, delta));
    return [start + shift, end + shift];
  }
  // Fractional years are viewport positions, never interpolated observations.
  // One shared pixels-per-unit scale for bars that leave a common zero in both directions.
  // Every bar keeps room for its value beyond the tip and, when names sit opposite the
  // bar, for its name on the other side of zero. Nothing is truncated or overprinted.
  function divergingLayout(items, width, gap = 8) {
    const extent = scale => items.reduce(([a, b], item) => {
      const sides = [item.value < 0 ? 0 : (item.nameWidth || 0), item.value < 0 ? (item.nameWidth || 0) : 0];
      sides[item.value < 0 ? 0 : 1] = Math.abs(item.value) * scale + (item.valueWidth || 0);
      return [Math.max(a, sides[0] + gap), Math.max(b, sides[1] + gap)];
    }, [0, 0]);
    let low = 0, high = width / Math.max(Number.MIN_VALUE, ...items.map(item => Math.abs(item.value)));
    if (!Number.isFinite(high)) high = 0;
    for (let i = 0; i < 50; i++) {
      const middle = (low + high) / 2, [a, b] = extent(middle);
      if (a + b <= width) low = middle; else high = middle;
    }
    const [a, b] = extent(low);
    return { zero: a, scale: low };
  }
  // Whole units become blocks of equal width; the remainder is one narrower block.
  function unitBlocks(value, step, scale) {
    const size = Math.abs(value), unit = step * scale;
    if (!size) return [];
    if (!(step > 0) || unit < 2.5 || size / step > 400) return [{ offset: 0, width: Math.max(1, size * scale) }];
    const whole = Math.floor(size / step + 1e-9), rest = size / step - whole, space = Math.min(2, unit * .25);
    const blocks = Array.from({ length: whole }, (_, i) => ({ offset: i * unit, width: unit - space }));
    if (rest > 1e-6 || !whole) blocks.push({ offset: whole * unit, width: Math.max(1, rest * unit - space) });
    return blocks;
  }
  function timeX(year, projection) {
    const span = Math.max(1, projection.last - projection.first), center = (projection.first + projection.last) / 2;
    return projection.left + (.5 + (Number(year) - center) / span) * projection.plotWidth;
  }
  function valueY(value, projection) {
    return projection.top + (projection.axis.max - value) / (projection.axis.max - projection.axis.min) * projection.plotHeight;
  }
  function mixProjection(from, to, t) {
    const mix = (a, b) => a + (b - a) * t;
    return { ...to, ...Object.fromEntries(['left', 'plotWidth', 'top', 'plotHeight', 'first', 'last'].map(key => [key, mix(from[key], to[key])])), axis: { ...to.axis, min: mix(from.axis.min, to.axis.min), max: mix(from.axis.max, to.axis.max) } };
  }
  function model(spec) {
    if (!['line', 'column', 'stacked', 'bar', 'scatter', 'pyramid', 'donut', 'treemap'].includes(spec.type || 'line')) throw new Error('Unsupported shared chart type');
    const fields = spec.fields.map((field, i) => ({ ...field, color: field.color || palette[i % palette.length] }));
    const rows = spec.rows.map(row => ({ label: String(row.label ?? row.year ?? ''), values: fields.map(field => {
      const raw = field.value ? field.value(row) : row[field.key];
      return finite(raw) ? raw : null;
    }), raw: row }));
    // A percentage stack is undefined if any component is missing or negative.
    // Never silently turn missing data into zero or normalize a partial return.
    for (const row of rows) {
      const complete = row.values.every(value => finite(value) && value >= 0);
      const total = complete ? row.values.reduce((a, b) => a + b, 0) : null;
      row.stackValues = complete ? row.values.slice() : row.values.map(() => null);
      row.stackTotal = total;
      row.shares = total > 0 ? row.values.map(value => value / total * 100) : row.values.map(() => null);
    }
    if(spec.type==='donut'){if(fields.length!==1)throw new Error('Donuts require one nonnegative value per row');const complete=rows.every(row=>finite(row.values[0])&&row.values[0]>=0),total=complete?rows.reduce((sum,row)=>sum+row.values[0],0):null;for(const row of rows)row.shares=[total>0?row.values[0]/total*100:null];}
    const keys=fields.map((field,index)=>field.key || `series_${index + 1}`);
    const columns=spec.tableColumns || [{key:'label',label:spec.labelTitle || 'Period'},...fields.map((field,index)=>({key:keys[index],label:field.tableLabel || field.label || keys[index],numeric:true}))];
    const tableRows=spec.tableColumns?rows.map(row=>Object.fromEntries(columns.map(c=>[c.key,row.raw[c.key]??null]))):rows.map(row=>Object.fromEntries([['label',row.label],...keys.map((key,index)=>[key,row.values[index]])]));
    return { fields, rows, columns, tableRows, accessor:Object.freeze({columns,rows:()=>tableRows}), axis: spec.yDomain || (spec.type === 'stacked' ? (spec.stackMode === 'absolute' ? domain(rows.map(row => row.stackTotal)) : { min: 0, max: 100, ticks: [0, 25, 50, 75, 100] }) : domain(rows.flatMap(row => spec.baseKey ? row.values.flatMap(v => finite(row.raw[spec.baseKey]) && finite(v) ? [row.raw[spec.baseKey],row.raw[spec.baseKey]+v] : []) : row.values), spec.includeZero !== false)) };
  }
  // Whole words on up to as many lines as the name needs; nothing is cut off.
  function wrapWords(text, limit) {
    const lines = [];
    for (const word of text.split(' ')) {
      if (lines.length && `${lines.at(-1)} ${word}`.length <= limit) lines[lines.length - 1] += ` ${word}`;
      else lines.push(word);
    }
    return lines;
  }
  function render(host, spec) {
    if (!host) return;
    if (spec.type === 'circuit') return renderCircuit(host, spec);
    if (spec.type === 'treemap') return renderTreemap(host, spec);
    if (spec.type === 'funding-flow') return spec.stages ? renderStagedFlow(host, spec) : spec.proportional ? renderFlowBands(host, spec) : renderFundingFlow(host, spec);
    if (spec.type === 'donut') return renderDonut(host,spec);
    if (spec.type === 'choropleth') return renderChoropleth(host, spec);
    if (spec.type === 'scatter' || spec.type === 'pyramid') return renderSpecial(host, spec);
    const previous = host.__psdGeometry;
    const focusedPoint = host.contains(document.activeElement) ? document.activeElement.dataset?.point : undefined;
    host.__psdChartCleanup?.();
    const abort = new AbortController();
    host.__psdChartCleanup = () => abort.abort();
    const on = (node, event, callback) => node.addEventListener(event, callback, { signal: abort.signal });
    if (!document.querySelector('link[data-shared-charts]')) {
      const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = '/shared-charts.css';
      css.dataset.sharedCharts = ''; document.head.append(css);
    }
    const data = model(spec), { fields, rows, axis } = data;
    host.__psdChartAccessor = data.accessor;
    host.classList.add('psd-shared-plot'); host.dataset.chartComponent = spec.type || 'line';
    const width = Math.max(300, Math.min(1120, host.clientWidth - 8));
    const diverging = spec.type === 'bar' && spec.diverging ? { size: root.matchMedia?.('(max-width:600px)').matches ? 12 : 14 } : null; // shared-charts.css text sizes
    if (diverging) {
      const context2d = document.createElement('canvas').getContext?.('2d');
      const measure = text => { if (!context2d) return String(text).length * diverging.size * .58; context2d.font = `${diverging.size}px Arial, Helvetica, sans-serif`; return context2d.measureText(text).width; };
      const text = (row, f) => String(spec.valueLabelFormat ? spec.valueLabelFormat(row.values[f], row.raw) : fields[f].format ? fields[f].format(row.values[f], row.raw) : row.values[f]);
      const widest = Math.max(0, ...rows.map(row => measure(row.label)));
      // Two measures on one line, or names too long for the narrow side, put the name above its bar.
      diverging.above = fields.length > 1 || widest > width * .42;
      diverging.rowHeight = diverging.above ? 52 : 32;
      diverging.text = text; diverging.measure = measure;
      Object.assign(diverging, divergingLayout(rows.flatMap(row => row.values.flatMap((value, f) => value === null ? [] : [{ value, nameWidth: diverging.above ? 0 : measure(row.label) + 10, valueWidth: measure(text(row, f)) + 8 }])), width - 4));
      diverging.zero += 2;
    }
    const height = diverging ? rows.length * diverging.rowHeight + 38 : spec.compact && width < 600 ? Math.min(spec.height || 250, 250) : spec.height || (spec.type === 'bar' ? Math.max(260, rows.length * 48 + 90) : width < 600 ? 300 : 430);
    const directLabels = spec.endLabels && (!spec.type || spec.type === 'line') && width >= 680;
    const timeSeries = spec.contextRows && (!spec.type || spec.type === 'line');
    const context = timeSeries ? model({ ...spec, rows: spec.contextRows }) : data;
    const left = spec.type === 'bar' ? (spec.wrapLabels ? (width < 600 ? 122 : 220) : width < 600 ? 100 : 170) : spec.valueAxis === false ? 8 : (spec.compact ? (width < 600 ? 42 : 48) : width < 600 ? 58 : 82), right = directLabels ? (spec.compact ? 185 : 155) : spec.type === 'bar' && spec.valueLabels ? 75 : 22, top = spec.type === 'bar' && spec.valueAxis === false ? 8 : spec.compact ? 24 : 38, bottom = spec.type === 'bar' && spec.valueAxis === false ? 8 : spec.compact ? 30 : 52;
    const plotWidth = width - left - right, plotHeight = Math.max(0, height - top - bottom);
    const x = i => timeSeries ? (rows.length === 1 ? left + plotWidth / 2 : left + i * plotWidth / (rows.length - 1)) : left + (i + .5) * plotWidth / Math.max(rows.length, 1);
    const y = value => top + (axis.max - value) / (axis.max - axis.min) * plotHeight;
    const format = (value, field, row) => value === null ? '—' : String(field.format ? field.format(value, row.raw) : spec.format ? spec.format(value, row.raw) : value);
    const number = new Intl.NumberFormat(spec.locale || 'en-GB', { maximumFractionDigits: 1, notation: 'compact' });
    const axisFormat = value => escape(spec.axisFormat ? spec.axisFormat(value) : number.format(value));
    const displayTicks = spec.valueAxis === false ? [0] : timeSeries && spec.animate && previous ? [...new Set([...axis.ticks, ...previous.projection.axis.ticks])].sort((a, b) => a - b) : axis.ticks;
    const grid = displayTicks.map(value => `<g data-y-tick="${value}"><line x1="${left}" x2="${width - right}" y1="${y(value)}" y2="${y(value)}"/><text x="${left - 10}" y="${y(value) + 4}" text-anchor="end">${spec.valueAxis === false ? '' : axisFormat(value)}${spec.type === 'stacked' && spec.stackMode !== 'absolute' ? '%' : ''}</text></g>`).join('');
    const tickEvery = Math.max(1, Math.ceil(rows.length / Math.max(2, Math.floor(plotWidth / 85))));
    const yearRows = timeSeries ? context.rows : rows;
    const years = yearRows.map((row, i) => timeSeries || i % tickEvery === 0 && (i < rows.length - Math.ceil(tickEvery / 2) || i === rows.length - 1) || i === rows.length - 1 ? `<text data-x-tick="${escape(row.label)}" x="${x(i)}" y="${height - (spec.compact ? 8 : 20)}" text-anchor="middle">${escape(row.label)}</text>` : '').join('');
    const clipID = `psd-plot-clip-${++chartID}`;
    const geometry = { type: spec.type || 'line', series: {}, projection: { left, plotWidth, top, plotHeight, axis, first: Number(rows[0]?.label), last: Number(rows.at(-1)?.label), count: rows.length } };
    let marks = '', endLabels = '';
    if (!spec.type || spec.type === 'line') {
      marks = fields.map((field, f) => {
        let drawing = false;
        const points = [];
        const d = context.rows.map((row, i) => {
          if (row.values[f] === null) { drawing = false; return ''; }
          const command = drawing ? 'L' : 'M'; drawing = true;
          const px = timeSeries ? timeX(row.label, geometry.projection) : x(i);
          points.push({ label: row.label, x: px, y: y(row.values[f]), value: row.values[f], command });
          return `${command}${px},${y(row.values[f])}`;
        }).join(' ');
        geometry.series[field.key || f] = points;
        const opacity = spec.activeField && spec.activeField !== field.key ? .18 : 1;
        return `<g data-mark-series="${escape(field.key || f)}" opacity="${opacity}" clip-path="url(#${clipID})"><path data-series="${escape(field.key || f)}" class="psd-plot-line" stroke="${escape(field.color)}" stroke-dasharray="${escape(field.dash || '')}" d="${d}"/>` + (rows.map((row, i) => row.values[f] === null || (spec.showPoints === false && i !== rows.length - 1 && (rows[i - 1]?.values[f] != null || rows[i + 1]?.values[f] != null)) ? '' : `<circle data-series-point="${escape(field.key || f)}" data-label="${escape(row.label)}" fill="${escape(field.color)}" cx="${x(i)}" cy="${y(row.values[f])}" r="3.5"/>`).join('')) + '</g>';
      }).join('');
    } else if (spec.type !== 'bar') {
      const step = plotWidth / Math.max(rows.length, 1), barWidth = Math.min(42, step * .7);
      marks = rows.map((row, i) => {
        let offset = 0;
        return fields.map((field, f) => {
          const value = spec.type === 'stacked' ? (spec.stackMode === 'absolute' ? row.stackValues[f] : row.shares[f]) : row.values[f];
          if (value === null) return '';
          if(spec.baseKey && !finite(row.raw[spec.baseKey])) return '';
          const a = spec.type === 'stacked' ? offset : spec.baseKey ? row.raw[spec.baseKey] : 0, b = a + value; offset = b;
          const w = spec.type === 'stacked' ? barWidth : barWidth / fields.length;
          const bx = x(i) - barWidth / 2 + (spec.type === 'stacked' ? 0 : f * w);
          if(spec.type==='column' && finite(spec.unitStep) && spec.unitStep>0 && value>=0 && Number.isInteger(value/spec.unitStep) && value/spec.unitStep<=100){
            return Array.from({length:value/spec.unitStep},(_,j)=>`<rect class="psd-plot-unit-block" x="${bx}" y="${y((j+1)*spec.unitStep)+2}" width="${w}" height="${Math.max(1,y(j*spec.unitStep)-y((j+1)*spec.unitStep)-4)}" fill="${escape(spec.rowColor?.(row.raw,field) || field.color)}"/>`).join('');
          }
          return `<rect x="${bx}" y="${Math.min(y(a), y(b))}" width="${w}" height="${Math.abs(y(a) - y(b))}" fill="${escape(spec.rowColor?.(row.raw,field) || field.color)}"/>${spec.baseKey && i < rows.length-1 && (rows[i+1].raw[spec.baseKey] === b || rows[i+1].raw[spec.baseKey] === 0 && Math.abs(rows[i+1].values[f]-b) < Math.max(1,Math.abs(b))*1e-12) ? `<line class="psd-floating-connector" x1="${bx+w}" x2="${x(i+1)-barWidth/2}" y1="${y(b)}" y2="${y(b)}"/>` : ''}`;
        }).join('') + (spec.columnLabel && finite(row.values[0]) && spec.columnLabel(row.raw) ? `<text class="psd-plot-column-value" x="${x(i)}" y="${row.values[0] < 0 ? y(row.values[0]) + 15 : y(row.values[0]) - 6}" text-anchor="middle">${escape(spec.columnLabel(row.raw))}</text>` : '');
      }).join('');
    }
    if (directLabels && rows.length) {
      const labels = labelPositions(fields.flatMap((field, f) => {
        // Only label the selected range endpoint: no silent carry-forward of stale values.
        const last = rows.at(-1);
        return last.values[f] === null ? [] : [{ field, value: last.values[f], y: y(last.values[f]) }];
      }), top + 12, height - bottom - 10, spec.compact ? 25 : 38);
      endLabels += labels.map(({ field, value, y: pointY, labelY }) => {
        const name = String(field.label), wrap = spec.compact && name.length > 18;
        const split = wrap ? Math.max(1, name.lastIndexOf(' ', 18)) : 0;
        const first = wrap ? name.slice(0, split) : name;
        const rest = name.slice(split + 1), second = rest.length > 20 ? rest.slice(0, 19) + '…' : rest;
        const lx = width - right + 19;
        return `<g data-end-series="${escape(field.key)}" data-label-wrap="${wrap}" opacity="${spec.activeField && spec.activeField !== field.key ? .18 : 1}" aria-label="${escape(name)}"><title>${escape(name)}</title><path d="M${x(rows.length - 1)},${pointY} L${width - right + 6},${labelY} L${width - right + 13},${labelY}" fill="none" stroke="${escape(field.color)}"/><text class="psd-plot-end-label" x="${lx}" y="${labelY + (spec.compact && !wrap ? 4 : -3)}">${escape(first)}${wrap ? `<tspan x="${lx}" dy="13">${escape(second)}</tspan>` : ''}<tspan class="psd-plot-end-value" x="${spec.compact ? width - 3 : lx}" ${spec.compact ? `y="${labelY + 4}" text-anchor="end"` : 'dy="15"'}>${escape(format(value, field, rows.at(-1)))}</tspan></text></g>`;
      }).join('');
    }
    const describe = row => `${row.label}. ${fields.map((field, f) => `${field.label}: ${format(row.values[f], field, row)}${spec.type === 'stacked' && row.shares[f] !== null ? ` (${number.format(row.shares[f])}%)` : ''}`).join('. ')}`;
    let hits = rows.map((row, i) => `<rect class="psd-plot-hit" data-point="${i}" x="${timeSeries ? (i ? (x(i - 1) + x(i)) / 2 : left) : left + i * plotWidth / rows.length}" y="${top}" width="${timeSeries ? (i === rows.length - 1 ? width - right : (x(i) + x(i + 1)) / 2) - (i ? (x(i - 1) + x(i)) / 2 : left) : plotWidth / rows.length}" height="${plotHeight}" tabindex="${i ? -1 : 0}" role="button" aria-label="${escape(describe(row))}"/>`).join('');
    let axes = `<g class="psd-plot-grid">${grid}${years}<text x="${left}" y="20">${escape(spec.unit || '')}</text></g>`;
    if (spec.type === 'bar') {
      const rowHeight = plotHeight / Math.max(1, rows.length);
      const bx = value => left + (value - axis.min) / (axis.max - axis.min) * plotWidth;
      const maxLabel = Math.floor((left - 16) / (spec.wrapLabels ? 6.2 : 8));
      const name = (row, i) => {
        const px = left - 12, py = top + i * rowHeight + 22;
        if (!spec.wrapLabels || row.label.length <= maxLabel) return `<text x="${px}" y="${py}" text-anchor="end">${escape(row.label.length > maxLabel ? row.label.slice(0, maxLabel - 1) + '…' : row.label)}</text>`;
        const lines = wrapWords(row.label, maxLabel), lineTop = py - (lines.length - 1) * 7;
        return `<text x="${px}" y="${lineTop}" text-anchor="end">${lines.map((line, n) => `<tspan x="${px}"${n ? ' dy="14"' : ''}>${escape(line)}</tspan>`).join('')}</text>`;
      };
      marks = rows.map((row, i) => name(row, i) + fields.map((field, f) => {
        if (row.values[f] === null || spec.baseKey && !finite(row.raw[spec.baseKey])) return '';
        const from = spec.baseKey ? row.raw[spec.baseKey] : 0, to = from + row.values[f], end = Math.max(bx(from), bx(to));
        const barTop = top + i * rowHeight + f * 28 / fields.length;
        const link = spec.baseKey && i < rows.length - 1 && finite(rows[i + 1].values[f]) ? `<line class="psd-floating-connector" x1="${bx(to)}" x2="${bx(to)}" y1="${barTop + 26 / fields.length}" y2="${top + (i + 1) * rowHeight}"/>` : '';
        const value = spec.valueLabels ? `<text class="psd-plot-bar-value" x="${spec.baseKey ? end + 8 : width - 5}" y="${barTop + 18}" text-anchor="${spec.baseKey ? 'start' : 'end'}">${escape(spec.valueLabelFormat ? spec.valueLabelFormat(row.values[f], row.raw) : format(row.values[f], field, row))}</text>` : '';
        return `<rect x="${Math.min(bx(from), bx(to))}" y="${barTop}" width="${Math.abs(bx(to) - bx(from))}" height="${26 / fields.length}" fill="${escape(spec.rowColor?.(row.raw, field) || (row.values[f] < 0 ? '#c93237' : field.color))}"/>${link}${value}`;
      }).join('')).join('');
      axes = `<g class="psd-plot-grid">${(spec.valueAxis===false?[0]:axis.ticks.filter((_,i)=>i%Math.ceil(axis.ticks.length/(width<500?3:5))===0)).map(value=>`<line x1="${bx(value)}" x2="${bx(value)}" y1="${top}" y2="${height-bottom}"/>${spec.valueAxis===false?'':`<text x="${bx(value)}" y="${height-20}" text-anchor="middle">${axisFormat(value)}</text>`}`).join('')}<text x="${left}" y="20">${escape(spec.unit || '')}</text></g>`;
      hits = rows.map((row, i) => `<rect class="psd-plot-hit" data-point="${i}" x="0" y="${top + i * rowHeight}" width="${width}" height="${rowHeight}" tabindex="${i ? -1 : 0}" role="button" aria-label="${escape(describe(row))}"/>`).join('');
    }
    if (diverging) {
      const { zero, scale, rowHeight, above } = diverging, first = 30, barHeight = 22;
      marks = rows.map((row, i) => {
        const y0 = first + i * rowHeight + (above ? 22 : 5), base = y0 + barHeight / 2 + 5;
        const lead = row.values.find(value => value !== null) ?? 0;
        // An above-bar name sits beside zero, over its own bar, unless that side is too narrow.
        const side = lead < 0 ? zero : width - zero, fits = diverging.measure(row.label) + 6 <= side;
        const name = above ? `<text class="psd-plot-bar-name" x="${fits ? (lead < 0 ? zero - 2 : zero + 2) : 2}" y="${y0 - 7}" text-anchor="${fits && lead < 0 ? 'end' : 'start'}">${escape(row.label)}</text>` : `<text class="psd-plot-bar-name" x="${lead < 0 ? zero + 10 : zero - 10}" y="${base}" text-anchor="${lead < 0 ? 'start' : 'end'}">${escape(row.label)}</text>`;
        return name + fields.map((field, f) => {
          const value = row.values[f]; if (value === null) return '';
          const fill = escape(spec.rowColor?.(row.raw, field) || field.color), end = zero + value * scale;
          return unitBlocks(value, spec.unitStep, scale).map(block => `<rect class="psd-plot-bar-block" x="${value < 0 ? zero - 1 - block.offset - block.width : zero + 1 + block.offset}" y="${y0}" width="${block.width}" height="${barHeight}" fill="${fill}"/>`).join('') + `<text class="psd-plot-bar-value" x="${value < 0 ? end - 6 : end + 6}" y="${base}" text-anchor="${value < 0 ? 'end' : 'start'}">${escape(diverging.text(row, f))}</text>`;
        }).join('');
      }).join('');
      axes = `<g class="psd-plot-grid"><line x1="${zero}" x2="${zero}" y1="${first - 4}" y2="${height - 4}"/><text x="2" y="16">${escape(spec.unit || '')}</text></g>`;
      hits = rows.map((row, i) => `<rect class="psd-plot-hit" data-point="${i}" x="0" y="${first + i * rowHeight}" width="${width}" height="${rowHeight}" tabindex="${i ? -1 : 0}" role="button" aria-label="${escape(describe(row))}"/>`).join('');
    }
    const empty = !rows.some(row => row.values.some(finite));
    const references = spec.type === 'bar' ? '' : (spec.referenceLines || []).filter(line => finite(line.value)).map(line => `<line class="psd-plot-reference" x1="${left}" x2="${width - right}" y1="${y(line.value)}" y2="${y(line.value)}"/><text class="psd-plot-reference-label" x="${left + 4}" y="${y(line.value) - 5}">${escape(line.label || String(line.value))}</text>`).join('');
    const selectedIndex = rows.findIndex(row => row.label === String(spec.selectedLabel));
    const marker = spec.type === 'bar' || selectedIndex < 0 ? '' : `<line class="psd-plot-selected" x1="${x(selectedIndex)}" x2="${x(selectedIndex)}" y1="${top}" y2="${height - bottom}"/><text class="psd-plot-selected-label" x="${x(selectedIndex)}" y="${top - 8}" text-anchor="middle">${escape(rows[selectedIndex].label)}</text>`;
    // Series names and inspected values stay under the plot. A floating key covers the marks.
    const reserveInspection = spec.inspectionPlacement === 'below';
    const legend = fields.length > 1 && !directLabels ? `<div class="psd-plot-legend" role="list">${fields.map(field => `<span role="listitem"><i${field.dash ? ' class="is-dashed"' : ''} style="--series:${escape(field.color)}"></i>${escape(field.label || '')}</span>`).join('')}</div>` : '';
    host.innerHTML = `${empty ? `<p class="psd-chart-empty">${escape(spec.emptyLabel || 'No reported values')}</p>` : ''}<svg viewBox="0 0 ${width} ${height}" role="group" aria-label="${escape(spec.title || fields.map(f => f.label).join(', '))}"><defs><clipPath id="${clipID}"><rect x="${left - 4}" y="${top - 4}" width="${plotWidth + 8}" height="${plotHeight + 8}"/></clipPath></defs>${axes}${references}${marker}${marks}${endLabels}${diverging ? '' : `<line class="psd-plot-playhead" y1="${top}" y2="${height-bottom}" stroke="currentColor" stroke-opacity=".5" hidden/>`}<rect class="psd-plot-brush" y="${top}" height="${plotHeight}" hidden/><line class="psd-plot-guide" y1="${top}" y2="${height - bottom}" hidden/>${hits}</svg>${legend}<div class="psd-plot-inspection${reserveInspection ? ' is-reserved' : ''}" style="--inspection-rows:${Math.ceil(fields.length / 2)};--inspection-fields:${fields.length}"><div class="psd-plot-tooltip" role="status" aria-live="polite" hidden></div></div>`;
    function emphasize(key = spec.activeField, persist = false) {
      if (persist) spec.activeField = key;
      for (const group of host.querySelectorAll('[data-mark-series],[data-end-series]')) {
        const own = group.dataset.markSeries || group.dataset.endSeries;
        group.style.opacity = key && own !== key ? '.14' : '1';
        const line = group.querySelector('.psd-plot-line');
        if (line) line.style.strokeWidth = key === own ? '3' : '';
      }
    }
    on(host, 'pointerover', event => { const label = event.target.closest('[data-end-series]'); if (label) emphasize(label.dataset.endSeries); });
    on(host, 'pointerout', event => { if (event.target.closest('[data-end-series]') && !event.relatedTarget?.closest?.('[data-end-series]')) emphasize(); });
    const tooltip = host.querySelector('.psd-plot-tooltip'), guide = host.querySelector('.psd-plot-guide');
    let pinned = false, dragging = null;
    const brush = host.querySelector('.psd-plot-brush');
    const zoomable = spec.type !== 'bar' && typeof spec.onRangeSelect === 'function';
    host.toggleAttribute('data-zoomable', zoomable);
    function hide() { tooltip.hidden = true; guide.setAttribute('hidden', ''); spec.onInspect?.(null); }
    function localX(clientX) { const box = host.querySelector('svg').getBoundingClientRect(); return (clientX - box.left) / box.width * width; }
    function cancelDrag() {
      if (dragging && host.hasPointerCapture?.(dragging.id)) host.releasePointerCapture(dragging.id);
      dragging = null; brush.setAttribute('hidden', ''); host.removeAttribute('data-brushing');
    }
    if (zoomable) {
      on(host, 'pointerdown', e => {
        if (e.button !== 0 || !e.isPrimary) return;
        const hit = e.target.closest('[data-point]'); if (!hit) return;
        dragging = { id: e.pointerId, start: localX(e.clientX), x: e.clientX, y: e.clientY, hit, moved: false };
        host.setPointerCapture(e.pointerId);
      });
      on(host, 'pointermove', e => {
        if (!dragging || e.pointerId !== dragging.id) return;
        const dx = e.clientX - dragging.x, dy = e.clientY - dragging.y;
        if (!dragging.moved && Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 8) { cancelDrag(); return; }
        if (Math.abs(dx) < 6 && !dragging.moved) return;
        dragging.moved = true; pinned = false; hide();
        host.setAttribute('data-brushing', '');
        const a = Math.max(left, Math.min(width - right, dragging.start)), b = Math.max(left, Math.min(width - right, localX(e.clientX)));
        brush.setAttribute('x', Math.min(a, b)); brush.setAttribute('width', Math.max(1, Math.abs(a - b))); brush.removeAttribute('hidden');
      });
      on(host, 'pointerup', e => {
        if (!dragging || e.pointerId !== dragging.id) return;
        const drag = dragging, range = rangeFromPixels(drag.start, localX(e.clientX), left, plotWidth, rows.length, !!timeSeries);
        host.__psdIgnoreClickUntil = performance.now() + 350;
        cancelDrag();
        if (drag.moved && range[0] !== range[1]) spec.onRangeSelect({ start: rows[range[0]].label, end: rows[range[1]].label });
        else if (!drag.moved) activate(drag.hit);
      });
      on(host, 'pointercancel', cancelDrag);
      on(host, 'lostpointercapture', () => { if (dragging) cancelDrag(); });
      on(host, 'dblclick', e => { e.preventDefault(); spec.onResetRange?.(); });
    }
    function show(hit) {
      const i = Number(hit.dataset.point), row = rows[i]; if (!row) return;
      tooltip.innerHTML = `<strong>${escape(row.label)}</strong>${fields.map((field, f) => `<span><i style="background:${escape(field.color)}"></i><span>${escape(field.label)}</span><b>${escape(format(row.values[f], field, row))}${spec.type === 'stacked' && row.shares[f] !== null ? `<small>${escape(number.format(row.shares[f]))}%</small>` : ''}</b></span>`).join('')}`;
      tooltip.hidden = false;
      spec.onInspect?.(row.raw);
      if (spec.type !== 'bar') { guide.setAttribute('x1', x(i)); guide.setAttribute('x2', x(i)); guide.removeAttribute('hidden'); }
    }
    on(host, 'pointermove', e => { const hit = e.target.closest('[data-point]'); if (hit && !pinned && !dragging?.moved) show(hit); });
    on(host, 'focusin', e => { const hit = e.target.closest('[data-point]'); if (hit) show(hit); });
    function activate(hit) {
      pinned = !pinned;
      if (pinned) show(hit); else hide();
      if (typeof spec.onSelect === 'function') spec.onSelect(spec.rows[Number(hit.dataset.point)]);
    }
    on(host, 'click', e => { if (performance.now() < (host.__psdIgnoreClickUntil || 0)) return; const hit = e.target.closest('[data-point]'); if (hit) activate(hit); });
    on(host, 'pointerleave', () => { if (!pinned && !host.contains(document.activeElement)) hide(); });
    on(host, 'focusout', e => { if (!host.contains(e.relatedTarget)) { pinned = false; hide(); } });
    on(document, 'pointerdown', e => { if (!host.contains(e.target)) { pinned = false; hide(); } });
    on(host, 'keydown', e => {
      if (e.key === 'Escape') { cancelDrag(); pinned = false; hide(); return; }
      const current = e.target.closest('[data-point]'); if (!current) return;
      // SVG marks are not HTMLElements and do not expose HTMLElement.click().
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); activate(current); return; }
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
      e.preventDefault(); const index = Number(current.dataset.point);
      const next = e.key === 'Home' ? 0 : e.key === 'End' ? rows.length - 1 : Math.max(0, Math.min(rows.length - 1, index + (e.key === 'ArrowLeft' ? -1 : 1)));
      current.tabIndex = -1; const target = host.querySelector(`[data-point="${next}"]`); target.tabIndex = 0; target.focus();
    });
    const resize = new ResizeObserver(() => {
      const nextWidth = Math.max(300, Math.min(1120, host.clientWidth - 8));
      if (Math.abs(nextWidth - width) > 1) render(host, spec);
    });
    resize.observe(host);
    let animationFrame = 0;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const animate = spec.animate && previous && !document.hidden && !reduced;
    const paths = [...host.querySelectorAll('[data-series]')], dots = [...host.querySelectorAll('[data-series-point]')];
    const yTicks = [...host.querySelectorAll('[data-y-tick]')], xTicks = [...host.querySelectorAll('[data-x-tick]')];
    const labelNodes = [...host.querySelectorAll('[data-end-series]')];
    const selectedLine = host.querySelector('.psd-plot-selected'), selectedText = host.querySelector('.psd-plot-selected-label');
    const oldValues = Object.fromEntries(Object.entries(previous?.series || {}).map(([key, points]) => [key, new Map(points.map(point => [point.label, point.value]))]));
    function drawGeometry(projection, progress = 1, preview = false) {
      const current = { ...geometry, projection, series: {} };
      for (const [key, points] of Object.entries(geometry.series)) {
        current.series[key] = points.map(point => {
          const before = oldValues[key]?.get(point.label) ?? point.value;
          const value = before + (point.value - before) * progress;
          return { ...point, value, x: timeSeries ? timeX(point.label, projection) : point.x, y: valueY(value, projection) };
        });
      }
      for (const path of paths) {
        path.setAttribute('d', current.series[path.dataset.series].map(point => `${point.command}${point.x.toFixed(3)},${point.y.toFixed(3)}`).join(' '));
        path.style.visibility = timeSeries && Math.abs(projection.last - projection.first) < .001 ? 'hidden' : '';
      }
      for (const dot of dots) {
        const point = current.series[dot.dataset.seriesPoint]?.find(point => point.label === dot.dataset.label);
        if (point) { dot.setAttribute('cx', point.x); dot.setAttribute('cy', point.y); }
      }
      for (const tick of yTicks) {
        const py = valueY(Number(tick.dataset.yTick), projection);
        tick.querySelector('line').setAttribute('y1', py); tick.querySelector('line').setAttribute('y2', py);
        tick.querySelector('text').setAttribute('y', py + 4);
        const value = Number(tick.dataset.yTick), target = axis.ticks.includes(value) ? 1 : 0;
        const origin = previous?.projection.axis.ticks.includes(value) ? 1 : 0;
        tick.style.opacity = py < top - 1 || py > height - bottom + 1 ? '0' : String(origin + (target - origin) * progress);
      }
      if (timeSeries) for (const tick of xTicks) {
        const px = timeX(tick.dataset.xTick, projection); tick.setAttribute('x', px);
        const year = Number(tick.dataset.xTick), every = Math.max(1, Math.ceil((projection.last - projection.first + 1) / Math.max(2, Math.floor(plotWidth / 85))));
        const show = year === Math.round(projection.first) || year === Math.round(projection.last) || year % every === 0;
        const nearEnd = year !== Math.round(projection.last) && Math.abs(year - projection.last) < every * .65;
        const nearStart = year !== Math.round(projection.first) && Math.abs(year - projection.first) < every * .65;
        tick.style.opacity = px < left || px > width - right || !show || nearEnd || nearStart ? '0' : '1';
      }
      const endYear = timeSeries ? projection.last : Number(rows.at(-1)?.label);
      const labels = labelPositions(fields.flatMap(field => {
        const points = current.series[field.key];
        let point = points?.find(item => Number(item.label) === endYear);
        if (!point && timeSeries) {
          const a = points?.find(item => Number(item.label) === Math.floor(endYear));
          const b = points?.find(item => Number(item.label) === Math.ceil(endYear));
          // Interpolate the leader's position along the drawn segment only. Gaps stay gaps.
          if (a && b && b.command !== 'M') { const t = endYear - Math.floor(endYear); point = { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }; }
        }
        return point ? [{ field, point, y: point.y }] : [];
      }), top + 9, height - bottom - 10, spec.compact ? 25 : 38);
      for (const node of labelNodes) {
        const label = labels.find(item => item.field.key === node.dataset.endSeries);
        node.style.visibility = label ? '' : 'hidden'; if (!label) continue;
        const { point, labelY } = label;
        const anchorX = Math.max(left, Math.min(width - right, point.x));
        node.querySelector('path').setAttribute('d', `M${anchorX},${point.y} L${width - right + 6},${labelY} L${width - right + 13},${labelY}`);
        node.querySelector('text').setAttribute('y', labelY + (spec.compact && node.dataset.labelWrap !== 'true' ? 4 : -3));
        if (spec.compact) node.querySelector('.psd-plot-end-value').setAttribute('y', labelY + 4);
        // Keep exact published values in the DOM; never print interpolated animation values.
        node.querySelector('.psd-plot-end-value').style.visibility = preview ? 'hidden' : '';
        node.querySelector('.psd-plot-end-value').style.opacity = String(progress);
      }
      if (selectedLine && selectedText && timeSeries) {
        const px = timeX(spec.selectedLabel, projection);
        selectedLine.setAttribute('x1', px); selectedLine.setAttribute('x2', px); selectedText.setAttribute('x', px);
        selectedLine.style.visibility = selectedText.style.visibility = preview || px < left || px > width - right ? 'hidden' : '';
      }
      host.__psdGeometry = current;
    }
    host.__psdGeometry = geometry;
    if (animate && previous.type !== geometry.type) host.querySelector('svg').animate([{ opacity: .35 }, { opacity: 1 }], { duration: 180 });
    if (animate && Object.keys(geometry.series).length && previous.type === geometry.type) {
      const startAt = performance.now(), duration = typeof spec.animate === 'number' ? spec.animate : 280;
      function frame(now) {
        const progress = Math.min(1, (now - startAt) / duration), eased = 1 - (1 - progress) ** 3;
        drawGeometry(mixProjection(previous.projection, geometry.projection, eased), eased);
        host.dataset.motionProgress = progress.toFixed(3);
        if (progress < 1) animationFrame = requestAnimationFrame(frame);
      }
      frame(startAt);
    } else { drawGeometry(geometry.projection); host.dataset.motionProgress = '1'; }

    host.__psdChartCleanup = () => { abort.abort(); resize.disconnect(); cancelAnimationFrame(animationFrame); cancelDrag(); };
    // Responsive redraw must not drop keyboard focus between a focus/Enter
    // pair, or when an already-focused chart changes width on orientation.
    if (focusedPoint !== undefined) host.querySelectorAll('[data-point]')[Number(focusedPoint)]?.focus();
    const setPlayhead=position=>{spec.playhead=position;const line=host.querySelector('.psd-plot-playhead');if(!line)return;if(!finite(position)){line.setAttribute('hidden','');return;}line.removeAttribute('hidden');const px=x(Math.max(0,Math.min(rows.length-1,position)));line.setAttribute('x1',px);line.setAttribute('x2',px);};
    host.__psdSetPlayhead=setPlayhead;
    setPlayhead(spec.playhead);
    return { data, accessor:data.accessor, emphasize, setPlayhead:position=>host.__psdSetPlayhead?.(position), destroy: () => host.__psdChartCleanup?.(),
      finish() { cancelAnimationFrame(animationFrame); drawGeometry(geometry.projection); host.dataset.motionProgress = '1.000'; },
      viewport(start, end) {
        if (!timeSeries) return;
        cancelAnimationFrame(animationFrame);
        host.dataset.previewStart = start; host.dataset.previewEnd = end;
        hide();
        drawGeometry({ ...geometry.projection, first: start, last: end }, 1, true);
      },
      select(label) {
        spec.selectedLabel = label;
        const index = rows.findIndex(row => row.label === String(label));
        const line = host.querySelector('.psd-plot-selected'), text = host.querySelector('.psd-plot-selected-label');
        if (index >= 0 && line && text) { line.setAttribute('x1', x(index)); line.setAttribute('x2', x(index)); text.setAttribute('x', x(index)); text.textContent = label; }
      }
    };
  }
  function renderRange(host, spec) {
    host.__psdRangeCleanup?.();
    const abort = new AbortController();
    const on = (node, name, handler) => node.addEventListener(name, handler, { signal: abort.signal });
    const data = model({ ...spec, includeZero: false });
    const min = Number(data.rows[0]?.label), max = Number(data.rows.at(-1)?.label);
    if (!Number.isFinite(min) || !Number.isFinite(max) || max <= min) return;
    let start = spec.start ?? min, end = spec.end ?? max, drag = null;
    const width = 1000, height = 50, y = value => 43 - (value - data.axis.min) / (data.axis.max - data.axis.min) * 34;
    const x = year => (Number(year) - min) / (max - min) * width;
    const lines = data.fields.map((field, f) => {
      let drawing = false;
      const path = data.rows.map(row => {
        if (row.values[f] === null) { drawing = false; return ''; }
        const command = drawing ? 'L' : 'M'; drawing = true;
        return `${command}${x(row.label)},${y(row.values[f])}`;
      }).join(' ');
      return `<path d="${path}" fill="none" stroke="${escape(field.color)}" stroke-dasharray="${escape(field.dash || '')}" vector-effect="non-scaling-stroke"/>`;
    }).join('');
    host.classList.add('psd-range');
    host.innerHTML = `<div class="psd-range-track"><svg viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" aria-hidden="true">${lines}</svg><div class="psd-range-shade psd-range-before"></div><div class="psd-range-shade psd-range-after"></div><div class="psd-range-window" data-drag="window" role="slider" tabindex="0" aria-label="Move selected year range"></div><button type="button" class="psd-range-handle" data-drag="start" role="slider" aria-label="Start year"></button><button type="button" class="psd-range-handle" data-drag="end" role="slider" aria-label="End year"></button></div><div class="psd-range-extents"><span>${min}</span><span>${max}</span></div>`;
    const track = host.querySelector('.psd-range-track'), selection = host.querySelector('.psd-range-window');
    const handles = { start: host.querySelector('[data-drag=start]'), end: host.querySelector('[data-drag=end]') };
    function draw() {
      const a = (start - min) / (max - min) * 100, b = (end - min) / (max - min) * 100;
      selection.style.left = start === end ? `calc(${a}% - 14px)` : `${a}%`; selection.style.width = start === end ? '28px' : `${b - a}%`;
      host.querySelector('.psd-range-before').style.width = `${a}%`;
      host.querySelector('.psd-range-after').style.width = `${100 - b}%`;
      for (const [key, value] of [['start', start], ['end', end]]) {
        const handle = handles[key], percent = (value - min) / (max - min) * 100;
        handle.style.left = start === end ? `calc(${percent}% + ${key === 'start' ? -14 : 14}px)` : `${percent}%`;
        handle.setAttribute('aria-valuemin', key === 'start' ? min : Math.round(start));
        handle.setAttribute('aria-valuemax', key === 'start' ? Math.round(end) : max);
        handle.setAttribute('aria-valuenow', Math.round(value)); handle.setAttribute('aria-valuetext', String(Math.round(value)));
      }
      selection.setAttribute('aria-valuemin', min); selection.setAttribute('aria-valuemax', Math.round(max - (end - start)));
      selection.setAttribute('aria-valuenow', Math.round(start)); selection.setAttribute('aria-valuetext', `${Math.round(start)} to ${Math.round(end)}`);
      host.dataset.start = start; host.dataset.end = end;
    }
    function set(a, b, emit = false) {
      start = Math.max(min, Math.min(max, a)); end = Math.max(start, Math.min(max, b));
      draw(); if (emit) spec.onChange?.({ start: Math.round(start), end: Math.round(end) }, { start, end });
    }
    function finish(cancel = false) {
      if (!drag) return;
      const previous = drag; drag = null;
      if (host.hasPointerCapture?.(previous.id)) host.releasePointerCapture(previous.id);
      host.removeAttribute('data-dragging'); host.removeAttribute('data-drag-mode');
      if (cancel) { set(previous.original.start, previous.original.end, true); spec.onCancel?.(); }
      else { set(Math.round(start), Math.round(end)); spec.onCommit?.({ start, end }, previous.original); }
    }
    on(host, 'pointerdown', event => {
      if (event.button !== 0 || !event.isPrimary || !event.target.closest('.psd-range-track')) return;
      const mode = event.target.closest('[data-drag]')?.dataset.drag || 'jump';
      drag = { id: event.pointerId, x: event.clientX, y: event.clientY, start, end, original: { start, end }, mode, moved: false };
      host.setPointerCapture(event.pointerId); host.setAttribute('data-dragging', ''); host.dataset.dragMode = mode;
      if (mode === 'jump') {
        const box = track.getBoundingClientRect(), year = min + (event.clientX - box.left) / box.width * (max - min);
        set(...moveRange(start, end, Math.round(year - (start + end) / 2), min, max), true);
        drag.start = start; drag.end = end;
      }
    });
    on(host, 'pointermove', event => {
      if (!drag || event.pointerId !== drag.id) return;
      const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
      if (!drag.moved && Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 8) { finish(true); return; }
      if (Math.abs(dx) > 3) drag.moved = true;
      if (!drag.moved) return;
      const delta = dx / track.getBoundingClientRect().width * (max - min);
      if (drag.mode === 'start') set(Math.min(drag.end, drag.start + delta), drag.end, true);
      else if (drag.mode === 'end') set(drag.start, Math.max(drag.start, drag.end + delta), true);
      else set(...moveRange(drag.start, drag.end, delta, min, max), true);
    });
    on(host, 'pointerup', () => finish());
    on(host, 'pointercancel', () => finish(true));
    on(host, 'lostpointercapture', () => { if (drag) finish(true); });
    on(host, 'keydown', event => {
      if (event.key === 'Escape') { finish(true); return; }
      const mode = event.target.dataset.drag;
      if (!mode || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      const old = { start, end }, step = event.shiftKey ? 5 : 1;
      const delta = event.key === 'ArrowLeft' ? -step : step;
      if (mode === 'start') set(event.key === 'Home' ? min : event.key === 'End' ? end : Math.min(end, start + delta), end, true);
      else if (mode === 'end') set(start, event.key === 'Home' ? start : event.key === 'End' ? max : Math.max(start, end + delta), true);
      else set(...moveRange(start, end, event.key === 'Home' ? min - start : event.key === 'End' ? max - end : delta, min, max), true);
      spec.onCommit?.({ start, end }, old);
    });
    draw(); host.__psdRangeCleanup = () => { abort.abort(); if (drag && host.hasPointerCapture?.(drag.id)) host.releasePointerCapture(drag.id); drag = null; host.removeAttribute('data-dragging'); host.removeAttribute('data-drag-mode'); };
    return { set, destroy: host.__psdRangeCleanup };
  }
  // Reusable geographic flow renderer. The adapter owns periods, units and narrative.
  // D3 is supplied by the consumer; no dataset or country identity is hardcoded here.
  function globe(element, spec) {
    const d3=root.d3, svg=d3.select(element), frame=element.parentElement;
    let w=0,h=0,projection,geo,land,grid,lines=[],backs=[],labels=[],leaders=[],dots=[],particles=[],state=null;
    const curve=(c,t)=>{const u=1-t;return [u*u*c[0][0]+2*u*t*c[1][0]+t*t*c[2][0],u*u*c[0][1]+2*u*t*c[1][1]+t*t*c[2][1]];};
    function resize(){
      const nextW=frame.clientWidth,nextH=frame.clientHeight;if(w===nextW&&h===nextH)return;
      w=nextW;h=nextH;svg.attr('viewBox',`0 0 ${w} ${h}`);svg.selectAll('g,defs,ellipse').remove();
      projection=d3.geoOrthographic().scale(Math.min(w,h)*.43).translate([w*.5,h*.48]).clipAngle(90).precision(.8);geo=d3.geoPath(projection);
      const defs=svg.append('defs'),shade=defs.append('radialGradient').attr('id',element.id+'-shade').attr('cx','30%').attr('cy','25%').attr('r','75%');
      shade.append('stop').attr('offset','40%').attr('stop-color','var(--oa-ink)').attr('stop-opacity',0);shade.append('stop').attr('offset','100%').attr('stop-color','var(--oa-ink)').attr('stop-opacity',.24);
      const shadow=defs.append('radialGradient').attr('id',element.id+'-shadow');shadow.append('stop').attr('stop-color','var(--oa-ink)').attr('stop-opacity',.2);shadow.append('stop').attr('offset','100%').attr('stop-color','var(--oa-ink)').attr('stop-opacity',0);
      svg.append('ellipse').attr('cx',w*.5).attr('cy',h*.48+projection.scale()+12).attr('rx',projection.scale()*.8).attr('ry',13).attr('fill',`url(#${element.id}-shadow)`);
      const map=svg.append('g');map.append('circle').attr('cx',w*.5).attr('cy',h*.48).attr('r',projection.scale()).attr('fill','var(--oa-ocean)').attr('stroke','var(--oa-line)');
      grid=map.append('path').datum(d3.geoGraticule().step([15,15])()).attr('class','oa-graticule');
      land=map.append('g').selectAll('path').data(spec.features).join('path').attr('class',f=>'oa-country'+(spec.groupFor(f)?' oa-country-'+spec.groupFor(f):''));
      map.append('circle').attr('cx',w*.5).attr('cy',h*.48).attr('r',projection.scale()).attr('fill',`url(#${element.id}-shade)`).attr('pointer-events','none');
      lines=[];backs=[];labels=[];leaders=[];dots=[];particles=[];
      spec.routes.forEach((r,i)=>{backs.push(map.append('path').attr('class','oa-flow-underlay'));lines.push(map.append('path').attr('class','oa-flow').attr('stroke',r.color));const hit=map.append('path').attr('class','oa-route-hit').attr('data-route',i);hit.on('click',()=>spec.onSelect?.(r.key));for(let j=0;j<7;j++)particles.push({route:i,offset:j/7,node:map.append('circle').attr('r',1.6).attr('fill','var(--oa-paper)').attr('pointer-events','none')});});
      [spec.origin,...spec.routes.map(r=>r.coord)].forEach((_,i)=>{dots.push(map.append('circle').attr('class','oa-node').attr('r',i?3:4));leaders.push(svg.append('g').append('path').attr('class','oa-leader'));const group=svg.append('g');group.append('text').attr('class','oa-map-label').text(i?spec.routes[i-1].name.toUpperCase():(spec.originLabel||'ORIGIN'));if(i)group.append('text').attr('class','oa-map-value').attr('y',22);labels.push(group);});
      if(state)update(state);
    }
    function update(next){
      state=next;if(!projection)return;projection.rotate([next.pose.lon,next.pose.lat]);land.attr('d',geo);grid.attr('d',geo);
      const points=[projection(spec.origin),...spec.routes.map(r=>projection(r.coord))];
      const curves=spec.routes.map((r,i)=>{const a=points[0],b=points[i+1],dx=b[0]-a[0],dy=b[1]-a[1],bend=i===1?-.19:.18,c=[a,[(a[0]+b[0])/2-dy*bend,(a[1]+b[1])/2+dx*bend],b];const path=`M${a} Q${c[1]} ${b}`,v=next.values[r.key],width=28*(v||0)/spec.maximum,opacity=next.selected&&next.selected!==r.key?.2:.86;
        lines[i].attr('d',path).attr('stroke-width',width).attr('opacity',opacity).attr('visibility',v==null||v===0?'hidden':'visible');backs[i].attr('d',path).attr('stroke-width',width+2).attr('visibility',v==null||v===0?'hidden':'visible');svg.select(`[data-route="${i}"]`).attr('d',path);return c;});
      points.forEach((p,i)=>{dots[i].attr('cx',p[0]).attr('cy',p[1]);const anchor=i===2?'start':i?'end':'middle',lw=i===1?116:96;let x=p[0]+(i===2?16:i?-17:0),y=p[1]+(i===0?-34:i===2?-14:34);x=anchor==='start'?Math.min(w-lw-5,x):anchor==='end'?Math.max(lw+5,x):Math.max(lw/2+5,Math.min(w-lw/2-5,x));y=Math.max(22,Math.min(h-(i?46:26),y));labels[i].attr('transform',`translate(${x},${y})`).attr('text-anchor',anchor);if(i)labels[i].select('.oa-map-value').text(next.labels[i-1]);leaders[i].attr('d',`M${p} L${x},${y+(i===0?15:-5)}`);});
      particles.forEach(p=>{const t=(next.motionTime/4800+p.offset)%1,q=curve(curves[p.route],t),v=next.values[spec.routes[p.route].key];p.node.attr('cx',q[0]).attr('cy',q[1]).attr('opacity',next.animate&&v>0?Math.min(1,t*9,(1-t)*9)*.8:0);});
    }
    resize();return {resize,update,destroy:()=>svg.selectAll('g,defs,ellipse').remove()};
  }

  // One geographic flow map for every report. The drawing persists between periods:
  // a route keeps its line and only its width moves, so a year never redraws the map.
  // The adapter owns periods, units and words. Values are independent reported edges;
  // nothing here infers transit or conserves amounts between them.
  const SVG_NS='http://www.w3.org/2000/svg', FLOW_MOVE=1000, FLOW_WIDTH=22;
  const stillMotion=()=>root.matchMedia?.('(prefers-reduced-motion: reduce)').matches===true;
  const easeMove=t=>t<.5?2*t*t:1-(2-2*t)**2/2;
  // The published world geometry is a Mercator drawing; these constants read it back to
  // degrees (within 0.55 map units on 14 countries checked against Natural Earth).
  const MAP_PROJECTION={x:475.02,perDegree:2.8063,y:463.02,radius:160};
  function mapDegrees(x,y){const m=MAP_PROJECTION;return [(x-m.x)/m.perDegree,(2*Math.atan(Math.exp((m.y-y)/m.radius))-Math.PI/2)*180/Math.PI];}
  function mapRings(path){
    const tokens=String(path).match(/[a-zA-Z]|-?(?:\d+\.?\d*|\.\d+)/g)||[],rings=[];let ring=null,x=0,y=0,startX=0,startY=0,op='M',i=0;
    while(i<tokens.length){
      if(/[a-zA-Z]/.test(tokens[i])){op=tokens[i++];if(/m/i.test(op))ring=null;if(/z/i.test(op)){x=startX;y=startY;ring=null;}continue;}
      const relative=op===op.toLowerCase(),kind=op.toLowerCase();
      if(kind==='h')x=(relative?x:0)+Number(tokens[i++]);else if(kind==='v')y=(relative?y:0)+Number(tokens[i++]);
      else{x=(relative?x:0)+Number(tokens[i++]);y=(relative?y:0)+Number(tokens[i++]);}
      if(!ring){ring=[];rings.push(ring);startX=x;startY=y;}
      ring.push([x,y]);
    }
    return rings;
  }
  // The centre of the largest land area, so Alaska does not pull the United States into Canada.
  function mapAnchor(path){
    let best=null;
    for(const ring of mapRings(path)){
      let area=0,cx=0,cy=0;ring.forEach(([ax,ay],i)=>{const [bx,by]=ring[(i+1)%ring.length],cross=ax*by-bx*ay;area+=cross;cx+=(ax+bx)*cross;cy+=(ay+by)*cross;});
      if(!best||Math.abs(area)>best.area)best=area?{area:Math.abs(area),x:cx/(3*area),y:cy/(3*area)}:{area:0,x:ring[0][0],y:ring[0][1]};
    }
    return best;
  }
  const flowWidth=(value,max)=>finite(value)&&value>0?Math.max(1.2,Math.min(FLOW_WIDTH*1.35,FLOW_WIDTH*value/(max||1))):0;
  // The narrow end is the seller and the wide end the buyer, so direction reads without motion.
  function flowRibbon(line,width){
    const left=[],right=[];
    for(const p of line){const half=Math.max(.35,width*(.3+.7*p.t)/2);left.push(`${(p.x+p.nx*half).toFixed(1)},${(p.y+p.ny*half).toFixed(1)}`);right.push(`${(p.x-p.nx*half).toFixed(1)},${(p.y-p.ny*half).toFixed(1)}`);}
    return `M${left.join('L')}L${right.reverse().join('L')}Z`;
  }
  function flowMap(host,spec){
    const make=(name,attributes={},parent)=>{const node=document.createElementNS(SVG_NS,name);for(const key in attributes)node.setAttribute(key,attributes[key]);parent?.append(node);return node;};
    const world=spec.view!=='globe',crop=spec.crop||[0,70,1010,530],places=new Map(spec.geometry.locations.map(place=>[place.id,place]));
    const anchors=new Map(),routes=new Map(),spots=new Map(),abort=new AbortController();
    let svg,layers,detail,W=0,H=0,scale=1,offsetX=0,offsetY=0,rings=null,frame=null,raf=0,sparkRaf=0,playing=false,settle=null;
    const [centreLon,centreLat]=(spec.centre||[0,0]).map(v=>v*Math.PI/180),radius=()=>Math.min(W,H)*.475;
    const vector=(lon,lat)=>{const l=lon*Math.PI/180-centreLon,p=lat*Math.PI/180,x=Math.cos(p)*Math.sin(l),q=Math.cos(p)*Math.cos(l);return [x,Math.sin(p)*Math.cos(centreLat)-q*Math.sin(centreLat),Math.sin(p)*Math.sin(centreLat)+q*Math.cos(centreLat)];};
    const flat=p=>({x:p.x*scale+offsetX,y:p.y*scale+offsetY});
    const round=v=>({x:W/2+v[0]*radius(),y:H/2-v[1]*radius()});
    function anchorOf(id){
      if(!anchors.has(id)){const place=places.get(id),p=place&&mapAnchor(place.path);anchors.set(id,p?{...p,v:world?null:vector(...mapDegrees(p.x,p.y))}:null);}
      return anchors.get(id);
    }
    // Where a place sits on screen; null when it is unknown or behind the globe.
    function pointOf(id){const p=anchorOf(id);return !p?null:world?flat(p):p.v[2]>0?round(p.v):null;}
    function centreline(from,to,paired){
      const a=anchorOf(from),b=anchorOf(to),steps=32;if(!a||!b)return [];
      let points=[];
      if(world){
        const p=flat(a),q=flat(b),distance=Math.hypot(q.x-p.x,q.y-p.y),bend=Math.min(95*scale,Math.max(22*scale,distance*.18));
        // Two countries that sell to each other get one curve on each side.
        const [dx,dy]=paired?[(q.y-p.y)/(distance||1)*bend,-(q.x-p.x)/(distance||1)*bend]:[0,-bend],mx=(p.x+q.x)/2+dx,my=(p.y+q.y)/2+dy;
        for(let i=0;i<=steps;i++){const t=i/steps,u=1-t;points.push({t,x:u*u*p.x+2*u*t*mx+t*t*q.x,y:u*u*p.y+2*u*t*my+t*t*q.y});}
      }else{
        const [u,v]=[a.v,b.v],angle=Math.acos(Math.max(-1,Math.min(1,u[0]*v[0]+u[1]*v[1]+u[2]*v[2])))||1e-6,side=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],length=Math.hypot(...side)||1;
        const runs=[[]];
        for(let i=0;i<=steps;i++){
          const t=i/steps,lift=Math.sin(Math.PI*t),k=Math.sin((1-t)*angle)/Math.sin(angle),m=Math.sin(t*angle)/Math.sin(angle),bow=lift*Math.min(.14,angle*.2),p=[0,1,2].map(j=>k*u[j]+m*v[j]+side[j]/length*bow),size=Math.hypot(...p),height=1+lift*Math.min(.07,angle*.13);
          const q=p.map(c=>c/size*height);if(q[2]>0||Math.hypot(q[0],q[1])>1)runs.at(-1).push({t,...round(q)});else if(runs.at(-1).length)runs.push([]);
        }
        points=runs.sort((a,b)=>b.length-a.length)[0];
      }
      return points.map((p,i)=>{const before=points[Math.max(0,i-1)],after=points[Math.min(points.length-1,i+1)],dx=after.x-before.x,dy=after.y-before.y,size=Math.hypot(dx,dy)||1;return {...p,nx:-dy/size,ny:dx/size};});
    }
    const along=(line,t)=>{const f=t*(line.length-1),i=Math.min(line.length-2,Math.floor(f)),k=f-i;return {x:line[i].x+(line[i+1].x-line[i].x)*k,y:line[i].y+(line[i+1].y-line[i].y)*k};};
    function mount(){
      host.replaceChildren();host.classList.add('psd-flow-map');host.dataset.view=world?'world':'globe';
      svg=make('svg',{role:'group'});layers={};
      for(const name of ['sea','land','routes','sparks','nodes','labels'])layers[name]=make('g',{class:'psd-flow-'+name},svg);
      detail=document.createElement('p');detail.className='psd-route-detail';detail.setAttribute('aria-live','polite');
      host.append(svg,detail);routes.clear();spots.clear();W=H=0;
      layers.land.classList.toggle('is-open',Boolean(spec.onPlace));
      for(const place of spec.geometry.locations)make('path',{'data-place':place.id,...(world?{d:place.path}:{})},layers.land);
    }
    function outlines(){
      // Points closer than half a pixel on the globe add bytes, not detail.
      rings=new Map(spec.geometry.locations.map(place=>[place.id,mapRings(place.path).map(ring=>{let last=null;return ring.filter((p,i)=>{if(last&&i<ring.length-1&&Math.hypot(p[0]-last[0],p[1]-last[1])<.4)return false;last=p;return true;}).map(p=>vector(...mapDegrees(...p)));})]));
    }
    function drawLand(){
      layers.sea.replaceChildren();
      if(world){layers.land.setAttribute('transform',`translate(${offsetX} ${offsetY}) scale(${scale})`);return;}
      const r=radius();make('ellipse',{cx:W/2,cy:H/2+r+6,rx:r*.7,ry:7,class:'psd-flow-shadow'},layers.sea);make('circle',{cx:W/2,cy:H/2,r},layers.sea);
      let grid='';const trace=points=>{let open=false;for(const v of points){if(v[2]<=0){open=false;continue;}const p=round(v);grid+=`${open?'L':'M'}${p.x.toFixed(1)},${p.y.toFixed(1)}`;open=true;}};
      for(let lon=-180;lon<180;lon+=15)trace(Array.from({length:49},(_,i)=>vector(lon,-84+i*3.5)));
      for(let lat=-75;lat<=75;lat+=15)trace(Array.from({length:91},(_,i)=>vector(-180+i*4,lat)));
      make('path',{d:grid,class:'psd-flow-grid'},layers.sea);
      if(!rings)outlines();
      for(const path of layers.land.children){
        let d='';
        for(const ring of rings.get(path.dataset.place)){
          if(!ring.some(v=>v[2]>0))continue;
          // Points beyond the horizon are pushed to the rim, which closes the outline there.
          d+='M'+ring.map(v=>{const p=v[2]>0?v:(size=>[v[0]/size,v[1]/size])(Math.hypot(v[0],v[1])||1),q=round(p);return `${q.x.toFixed(1)},${q.y.toFixed(1)}`;}).join('L')+'Z';
        }
        path.setAttribute('d',d);
      }
    }
    function resize(){
      const w=host.clientWidth,h=host.clientHeight;if(!w||!h||w===W&&h===H)return false;
      W=w;H=h;svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
      scale=Math.min(W/crop[2],H/crop[3]);offsetX=(W-crop[2]*scale)/2-crop[0]*scale;offsetY=(H-crop[3]*scale)/2-crop[1]*scale;
      drawLand();for(const route of routes.values())route.line=null;return true;
    }
    function paintRoute(route,width){
      route.width=width;
      const shown=route.line.length>1&&width>.05;route.ribbon.setAttribute('d',shown?flowRibbon(route.line,width):'');
    }
    function placeRoutes(){
      const pairs=new Set(frame.edges.map(edge=>edge.from+'>'+edge.to));
      for(const route of routes.values()){
        const paired=pairs.has(route.to+'>'+route.from);if(route.line&&route.paired===paired)continue;
        route.paired=paired;route.line=centreline(route.fromPlace,route.toPlace,paired);
        route.hit.setAttribute('d',route.line.length>1?'M'+route.line.map(p=>`${p.x.toFixed(1)},${p.y.toFixed(1)}`).join('L'):'');
      }
    }
    // A name keeps its side of the point, and a number its place on the line, for as long
    // as there is room. Only a real collision moves one, and then it slides.
    function placeLabels(){
      const taken=[],clear=box=>box.x>=2&&box.y>=2&&box.x+box.w<=W-2&&box.y+box.h<=H-2&&!taken.some(o=>box.x<o.x+o.w&&o.x<box.x+box.w&&box.y<o.y+o.h&&o.y<box.y+box.h);
      const choose=(key,boxes)=>{const kept=spots.get(key),order=[...boxes.keys()];if(kept!==undefined&&kept<boxes.length)order.unshift(kept);const found=order.find(i=>clear(boxes[i]));if(found===undefined){spots.delete(key);return null;}spots.set(key,found);taken.push(boxes[found]);return boxes[found];};
      const iso=new Map(frame.nodes.map(node=>[node.id,(node.iso2||'').toLowerCase()])),dots=new Map(),seen=new Set();
      for(const node of frame.nodes){const p=pointOf(iso.get(node.id));if(p){dots.set(node.id,p);if(!node.quiet)taken.push({x:p.x-4,y:p.y-4,w:8,h:8});}}
      const slot=(layer,key,build)=>{seen.add(layer+key);let g=[...layers[layer].children].find(n=>n.dataset.key===key);const fresh=!g;if(fresh){g=make('g',{'data-key':key},layers[layer]);g.style.opacity=0;build(g);}return [g,fresh];};
      const move=(g,fresh,x,y)=>{if(fresh)g.style.transition='none';g.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;if(fresh){void g.getBoundingClientRect();g.style.transition='';}g.style.opacity=1;};
      for(const [id,p] of dots){const node=frame.nodes.find(n=>n.id===id),[g,fresh]=slot('nodes',id,n=>make('circle',{r:3},n));g.classList.toggle('is-quiet',Boolean(node.quiet));move(g,fresh,p.x,p.y);}
      for(const edge of frame.edges)if(finite(edge.rank)){
        const route=routes.get(edge.from+'>'+edge.to);if(!route||route.line.length<2)continue;
        const at=[.5,.42,.58,.34,.66,.26,.74,.18,.82].map(t=>along(route.line,t)),box=choose('rank:'+route.key,at.map(p=>({x:p.x-11,y:p.y-11,w:22,h:22})));if(!box)continue;
        const [g,fresh]=slot('labels','rank:'+route.key,n=>{n.setAttribute('class','psd-flow-rank');make('circle',{r:10},n);make('text',{y:4,'text-anchor':'middle'},n);});
        g.lastChild.textContent=edge.rank;g.firstChild.style.fill=edge.color||palette[0];move(g,fresh,box.x+11,box.y+11);
      }
      for(const node of frame.nodes){
        if(node.quiet||!dots.has(node.id))continue;const p=dots.get(node.id);
        const [g,fresh]=slot('labels','name:'+node.id,n=>make('text',{},n)),text=g.firstChild;
        if(text.textContent!==node.label){text.textContent=node.label;g.dataset.width=text.getComputedTextLength()||node.label.length*8;}
        const w=Number(g.dataset.width)+4,h=18,box=choose('name:'+node.id,[[8,-h/2],[-w-8,-h/2],[-w/2,8],[-w/2,-h-8],[8,5],[8,-h-5],[-w-8,5],[-w-8,-h-5],[-w/2,22],[-w/2,-h-22],[16,20],[-w-16,20]].map(([dx,dy])=>({x:p.x+dx,y:p.y+dy,w,h})));
        if(!box){seen.delete('labelsname:'+node.id);continue;}
        move(g,fresh,box.x+2,box.y+13.5);
      }
      for(const layer of ['nodes','labels'])for(const g of [...layers[layer].children])if(!seen.has(layer+g.dataset.key)){spots.delete(g.dataset.key);if(stillMotion())g.remove();else{g.dataset.key='';g.style.opacity=0;setTimeout(()=>g.remove(),400);}}
    }
    function sparks(){
      cancelAnimationFrame(sparkRaf);layers.sparks.replaceChildren();if(!playing||stillMotion())return;
      const dots=[...routes.values()].filter(route=>!route.leaving&&route.edge.leading!==false).flatMap(route=>[0,1/3,2/3].map(offset=>({route,offset,node:make('circle',{r:1.7},layers.sparks)})));
      const step=now=>{for(const dot of dots){const line=dot.route.line,t=(now/2600+dot.offset)%1;if(!line||line.length<2||dot.route.width<2.5){dot.node.setAttribute('opacity',0);continue;}const p=along(line,t);dot.node.setAttribute('cx',p.x);dot.node.setAttribute('cy',p.y);dot.node.setAttribute('opacity',Math.min(1,t*8,(1-t)*8)*.9);}sparkRaf=requestAnimationFrame(step);};
      sparkRaf=requestAnimationFrame(step);
    }
    function update(next,{duration=FLOW_MOVE}={}){
      cancelAnimationFrame(raf);settle?.();settle=null;frame=next;
      if(!svg||!host.contains(svg))mount();
      resize();
      svg.setAttribute('aria-label',frame.title);detail.textContent=frame.note||'';
      const first=routes.size===0,iso=new Map(frame.nodes.map(node=>[node.id,(node.iso2||'').toLowerCase()])),wanted=new Set();
      frame.edges.forEach((edge,i)=>{
        const key=edge.from+'>'+edge.to;if(!anchorOf(iso.get(edge.from))||!anchorOf(iso.get(edge.to)))return;wanted.add(key);
        let route=routes.get(key);
        if(!route){const g=make('g',{role:'button'},layers.routes);route={key,from:edge.from,to:edge.to,fromPlace:iso.get(edge.from),toPlace:iso.get(edge.to),g,ribbon:make('path',{class:'psd-route-line'},g),hit:make('path',{class:'psd-route-hit'},g),width:0};routes.set(key,route);}
        route.edge=edge;route.leaving=false;route.order=i;route.target=finite(edge.value)?flowWidth(edge.value,frame.maxValue):1.2;
        route.g.dataset.edge=i;route.g.setAttribute('tabindex',i===0?0:-1);route.g.setAttribute('aria-label',edge.label);route.g.removeAttribute('aria-hidden');
        route.g.classList.toggle('is-quiet',edge.leading===false);route.g.classList.toggle('is-missing',!finite(edge.value));route.ribbon.style.fill=edge.color||palette[0];
      });
      for(const route of routes.values())if(!wanted.has(route.key)){route.leaving=true;route.target=0;route.g.removeAttribute('data-edge');route.g.removeAttribute('tabindex');route.g.setAttribute('aria-hidden','true');}
      // Wide lines under narrow ones, coloured over grey. A focused line is never moved.
      const order=[...routes.values()].sort((a,b)=>(a.edge.leading===false?0:1)-(b.edge.leading===false?0:1)||b.target-a.target).map(route=>route.g);
      if(!layers.routes.contains(document.activeElement)&&order.some((g,i)=>layers.routes.children[i]!==g))layers.routes.append(...order);
      const involved=new Set(iso.values());for(const path of layers.land.children){path.classList.toggle('is-involved',involved.has(path.dataset.place));path.classList.toggle('is-selected',Boolean(frame.selected)&&iso.get(frame.selected)===path.dataset.place);}
      if(!W)return;
      placeRoutes();placeLabels();
      const moves=[...routes.values()].map(route=>({route,from:route.width,to:route.target}));
      const finish=()=>{for(const {route,to} of moves){paintRoute(route,to);if(route.leaving){route.g.remove();routes.delete(route.key);}}host.dataset.motion='still';settle=null;};
      if(first||!duration||stillMotion()){finish();sparks();return;}
      // A new period that arrives mid-move starts from the widths on screen, not from the target.
      settle=()=>{for(const {route} of moves)if(route.leaving&&route.width<.5){route.g.remove();routes.delete(route.key);}};
      host.dataset.motion='moving';sparks();let start=null;
      const step=now=>{start??=now;const t=Math.min(1,(now-start)/duration);if(t===1){finish();return;}const e=easeMove(t);for(const {route,from,to} of moves)if(from!==to)paintRoute(route,from+(to-from)*e);raf=requestAnimationFrame(step);};
      raf=requestAnimationFrame(step);
    }
    const observer=new ResizeObserver(()=>{if(frame&&svg&&host.contains(svg)&&(W!==host.clientWidth||H!==host.clientHeight))update(frame,{duration:0});});observer.observe(host);
    const show=event=>{const mark=event.target.closest?.('[data-edge]');detail.textContent=mark?frame.edges[Number(mark.dataset.edge)].label:frame?.note||'';};
    for(const event of ['pointerover','focusin'])host.addEventListener(event,show,{signal:abort.signal});
    host.addEventListener('click',event=>{const place=event.target.closest?.('[data-place].is-involved');if(place&&spec.onPlace){const node=frame.nodes.find(n=>(n.iso2||'').toLowerCase()===place.dataset.place);if(node)spec.onPlace(node.id);return;}show(event);},{signal:abort.signal});
    host.addEventListener('keydown',event=>{
      if(event.key==='Escape'){detail.textContent=frame.note||'';return;}
      const mark=event.target.closest('[data-edge]');if(!mark)return;
      if(event.key==='Enter'||event.key===' '){event.preventDefault();show(event);return;}
      if(['ArrowLeft','ArrowRight','Home','End'].includes(event.key)){
        event.preventDefault();const marks=[...host.querySelectorAll('[data-edge]')].sort((a,b)=>a.dataset.edge-b.dataset.edge),i=marks.indexOf(mark),next=event.key==='Home'?0:event.key==='End'?marks.length-1:(i+(event.key==='ArrowLeft'?-1:1)+marks.length)%marks.length;mark.setAttribute('tabindex',-1);marks[next].setAttribute('tabindex',0);marks[next].focus();
      }
    },{signal:abort.signal});
    return {update,setPlaying(value){if(playing===value)return;playing=value;host.dataset.playing=String(value);if(frame&&svg)sparks();},destroy(){abort.abort();observer.disconnect();cancelAnimationFrame(raf);cancelAnimationFrame(sparkRaf);}};
  }

  // Playback controls for a map stage. The page keeps its own markup and data loading;
  // this owns the look of the timeline, the tick labels and keeping the map in view.
  function mapPlayer(stage,spec){
    const part=name=>stage.querySelector(`[data-player="${name}"]`),play=part('play'),time=part('time'),ticks=part('ticks'),track=part('track');
    let shown='',scrollingUntil=0;
    const clear=()=>(parseFloat(getComputedStyle(stage).scrollMarginTop)||0)-12;
    const bringIntoView=()=>{scrollingUntil=Date.now()+900;stage.scrollIntoView({block:'start',behavior:stillMotion()?'instant':'smooth'});};
    play.addEventListener('click',()=>{spec.onToggle();const box=stage.getBoundingClientRect();if(play.getAttribute('aria-pressed')==='true'&&(box.top<clear()||box.bottom>innerHeight+1))bringIntoView();});
    part('previous').addEventListener('click',()=>spec.onStep(-1));part('next').addEventListener('click',()=>spec.onStep(1));
    time.addEventListener('input',()=>spec.onSelect(Number(time.value)));
    ticks.addEventListener('click',event=>{const tick=event.target.closest('button');if(tick&&!tick.disabled)spec.onSelect(Number(tick.dataset.index));});
    // The two ends always, and between them evenly spaced labels that do not touch.
    let labelled=[],drawnAt=0;
    function drawTicks(){
      const width=ticks.clientWidth,periods=labelled,last=periods.length-1,size=text=>text.length*7.4+8;drawnAt=width;
      const left=i=>i===0?0:i===last?width-size(periods[i].text):8+i/last*(width-16)-size(periods[i].text)/2,right=i=>left(i)+size(periods[i].text);
      const between=periods.map((period,i)=>i).filter(i=>i&&i<last&&periods[i].text),every=periods.every(period=>period.text);
      let shown=[];
      for(let step=1;step<=Math.max(1,last);step+=1){
        shown=[0,...between.filter((i,n)=>every?i%step===0:n%step===step-1)].filter((i,n)=>n<=last&&(i===0||right(i)<=left(last)));
        if(shown.every((i,n)=>!n||left(i)>=right(shown[n-1])))break;
      }
      if(last>0)shown.push(last);
      ticks.innerHTML=periods.length?shown.map(i=>`<button type="button" tabindex="-1" data-index="${i}" style="--at:${last?i/last:0}">${escape(periods[i].text)}</button>`).join(''):'';
    }
    let current={index:-1,off:true};
    const markTicks=()=>{for(const tick of ticks.children){tick.setAttribute('aria-pressed',String(Number(tick.dataset.index)===current.index));tick.disabled=current.off;}};
    if(typeof ResizeObserver==='function')new ResizeObserver(()=>{if(ticks.clientWidth!==drawnAt){drawTicks();markTicks();}}).observe(ticks);
    return {
      update({periods,index,playing,ready}){
        const last=periods.length-1,key=JSON.stringify(periods);if(key!==shown){shown=key;const monthly=periods.some(period=>period.short);labelled=periods.map((period,i)=>({label:period.label,text:!monthly||i===0||i===last?period.label:period.short}));drawTicks();}
        play.textContent=playing?spec.words.pause:spec.words.play;play.setAttribute('aria-pressed',String(playing));play.disabled=!playing&&(!ready||last<1);
        part('previous').disabled=!ready||index<=0;part('next').disabled=!ready||index<0||index>=last;
        time.max=Math.max(0,last);time.value=Math.max(0,index);time.disabled=last<1||!ready&&!playing;time.setAttribute('aria-valuetext',periods[index]?.label||'');
        track.style.setProperty('--progress',last>0?Math.max(0,index)/last:0);stage.dataset.playing=String(playing);
        stage.dataset.long=String((periods[index]?.label.length||0)>5);current={index,off:!ready&&!playing};markTicks();
      },
      // Text above the map may change length from one period to the next. The map stays put.
      hold(change){
        const scroller=document.documentElement,before=stage.getBoundingClientRect().top;scroller.style.overflowAnchor='none';change();
        const moved=stage.getBoundingClientRect().top-before;if(moved&&before<innerHeight){if(Date.now()<scrollingUntil)bringIntoView();else scrollBy({top:moved,behavior:'instant'});}
        requestAnimationFrame(()=>requestAnimationFrame(()=>{scroller.style.overflowAnchor='';}));
      }
    };
  }

  // A ranked list beside a map: a row keeps its element and slides to its new place.
  function rankList(host,rows){
    const before=new Map([...host.children].map(row=>[row.dataset.key,row])),tops=new Map([...before].map(([key,row])=>[key,row.offsetTop]));
    for(const row of rows){
      let item=before.get(row.key);
      if(!item){item=document.createElement('li');item.dataset.key=row.key;item.innerHTML='<span class="psd-rank-number"></span><span class="psd-rank-name"></span><strong></strong><i><b></b></i>';item.querySelector('b').style.width='0';}
      const [number,name,value]=item.children;number.textContent=row.rank;name.textContent=row.label;value.textContent=row.value;number.style.background=row.color;host.append(item);
      const bar=item.querySelector('b');bar.style.background=row.color;void bar.offsetWidth;bar.style.width=`${Math.max(0,Math.min(100,row.share*100)).toFixed(1)}%`;before.delete(row.key);
    }
    for(const row of before.values())row.remove();
    if(stillMotion())return;
    for(const item of host.children){const from=tops.get(item.dataset.key),shift=from===undefined?null:from-item.offsetTop;if(shift===null&&tops.size)item.animate([{opacity:0},{opacity:1}],{duration:500});else if(shift)item.animate([{transform:`translateY(${shift}px)`},{transform:'none'}],{duration:FLOW_MOVE*.7,easing:'cubic-bezier(.4,0,.2,1)'});}
  }

  // Choropleth: one value per area against adapter-supplied thresholds. A missing
  // value keeps its own swatch; it is never binned as zero. Context paths (outline,
  // regions, areas outside the dataset) are drawn but carry no value.
  function choroplethBin(value, bins) {
    if (!finite(value)) return 'x';
    let i = 0; while (i < bins.length && value >= bins[i]) i++;
    return i;
  }
  function renderChoropleth(host, spec) {
    host.__psdChartCleanup?.();
    const abort = new AbortController(), on = (node, event, fn) => node.addEventListener(event, fn, { signal: abort.signal });
    let current = spec, pinned = -1, active = -1;
    host.classList.add('psd-shared-plot', 'psd-choropleth');
    host.dataset.chartComponent = 'choropleth';
    const context = spec.context || {};
    const patternId = `psd-choro-${++chartID}`;
    host.innerHTML = `<div class="psd-choro-frame"><svg viewBox="${escape(spec.viewBox)}" role="group" tabindex="0" aria-label="${escape(spec.title)}"><defs><pattern id="${patternId}-0" class="psd-choro-pattern-0" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="5"/></pattern><pattern id="${patternId}-1" class="psd-choro-pattern-1" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 0L4 4M4 0L0 4"/></pattern></defs><g class="psd-choro-areas">${spec.areas.map((area, i) => `<path d="${escape(area.path)}" data-area="${i}"/>`).join('')}${(context.empty || []).map(area => `<path class="is-empty" d="${escape(area.path)}" data-empty-label="${escape(area.label)}"/>`).join('')}</g><g class="psd-choro-marks"></g><g class="psd-choro-regions">${(context.regions || []).map(path => `<path d="${escape(path)}"/>`).join('')}</g>${context.outline ? `<path class="psd-choro-outline" d="${escape(context.outline)}"/>` : ''}<path class="psd-choro-hover"/><path class="psd-choro-pin"/></svg><div class="psd-choro-tip" role="status" aria-live="polite" hidden></div></div><div class="psd-choro-legend"><div class="psd-choro-ramp"></div><span class="psd-choro-missing"><i></i><span></span></span><span class="psd-choro-mark-legend"></span></div>`;
    const frame = host.querySelector('.psd-choro-frame'), svg = frame.querySelector('svg'), tip = frame.querySelector('.psd-choro-tip');
    const paths = [...svg.querySelectorAll('[data-area]')], hover = svg.querySelector('.psd-choro-hover'), pin = svg.querySelector('.psd-choro-pin');
    const paint = () => {
      host.dataset.ramp = current.ramp || 'diverging';
      svg.setAttribute('aria-label', current.title);
      current.areas.forEach((area, i) => paths[i].setAttribute('class', `b${choroplethBin(area.value, current.bins)}`));
      const legendFormat = current.legendFormat || (value => number.format(value));
      host.querySelector('.psd-choro-ramp').innerHTML = Array.from({ length: current.bins.length + 1 }, (_, i) => `<span class="b${i}">${i ? `<b>${escape(legendFormat(current.bins[i - 1]))}</b>` : ''}</span>`).join('');
      host.querySelector('.psd-choro-missing span').textContent = current.labels?.missing || '';
      // Marks overlay a pattern on flagged areas (at most two kinds); the fill keeps the value.
      const marks = (current.marks || []).slice(0, 2), markIndex = new Map(marks.map((mark, i) => [mark.key, i]));
      svg.querySelector('.psd-choro-marks').innerHTML = current.areas.map(area => markIndex.has(area.mark) ? `<path d="${escape(area.path)}" fill="url(#${patternId}-${markIndex.get(area.mark)})"/>` : '').join('');
      host.querySelector('.psd-choro-mark-legend').innerHTML = marks.map((mark, i) => `<span><i class="psd-choro-mark-swatch m${i}"></i>${escape(mark.label)}</span>`).join('');
      host.__psdChartAccessor = accessor();
    };
    const accessor = () => Object.freeze({ columns: current.tableColumns || [], rows: () => (typeof current.tableRows === 'function' ? current.tableRows() : current.tableRows) || [] });
    const order = () => current.order ? current.order.map(id => current.areas.findIndex(area => area.id === id)).filter(i => i >= 0) : current.areas.map((_, i) => i);
    function place(i, event) {
      const box = frame.getBoundingClientRect();
      let x, y;
      if (event && event.clientX != null) { x = event.clientX - box.left; y = event.clientY - box.top; }
      else { const b = paths[i].getBBox(), m = svg.getScreenCTM(); x = (b.x + b.width / 2) * m.a + m.e - box.left; y = (b.y + b.height / 2) * m.d + m.f - box.top; }
      const w = tip.offsetWidth, h = tip.offsetHeight;
      let left = x + 14, top = y + 14;
      if (left + w > box.width) left = Math.max(0, x - w - 14);
      if (top + h > box.height) top = Math.max(0, y - h - 14);
      tip.style.left = `${left}px`; tip.style.top = `${top}px`;
    }
    function tipHTML(i, pinnedView) {
      const t = current.tooltip(current.areas[i]) || {};
      const lines = (t.lines || []).map(line => `<span class="${line.total ? 'is-total' : ''}">${escape(line.label)}</span><span class="${line.total ? 'is-total' : ''}">${escape(line.value)}</span>`).join('');
      return `<strong>${escape(t.title)}</strong>${t.meta ? `<span class="psd-choro-meta">${escape(t.meta)}</span>` : ''}<span class="psd-choro-value">${escape(t.value)}</span>${t.valueLabel ? `<span class="psd-choro-meta">${escape(t.valueLabel)}</span>` : ''}${lines ? `<span class="psd-choro-lines">${t.linesTitle ? `<span class="psd-choro-meta">${escape(t.linesTitle)}</span>` : ''}${lines}</span>` : ''}${t.note ? `<span class="psd-choro-note">${escape(t.note)}</span>` : ''}${pinnedView && t.link ? `<a href="${escape(t.link.href)}">${escape(t.link.label)}</a>` : ''}`;
    }
    function show(i, event, pinnedView = i === pinned) {
      active = i;
      tip.innerHTML = tipHTML(i, pinnedView); tip.hidden = false; tip.classList.toggle('is-pinned', pinnedView);
      hover.setAttribute('d', current.areas[i].path);
      place(i, event);
      current.onInspect?.(current.areas[i]);
    }
    function showEmpty(node, event) {
      tip.innerHTML = `<strong>${escape(node.dataset.emptyLabel)}</strong><span class="psd-choro-meta">${escape(current.labels?.missing || '')}</span>`;
      tip.hidden = false; tip.classList.remove('is-pinned'); hover.setAttribute('d', node.getAttribute('d')); active = -1;
      const box = frame.getBoundingClientRect(); tip.style.left = `${Math.min(event.clientX - box.left + 14, box.width - tip.offsetWidth)}px`; tip.style.top = `${event.clientY - box.top + 14}px`;
    }
    function clear() {
      if (pinned >= 0) { show(pinned); return; }
      tip.hidden = true; hover.setAttribute('d', ''); active = -1; current.onInspect?.(null);
    }
    function select(i, event) {
      pinned = i; pin.setAttribute('d', i >= 0 ? current.areas[i].path : '');
      if (i >= 0) show(i, event, true); else { tip.hidden = true; hover.setAttribute('d', ''); active = -1; }
      current.onSelect?.(i >= 0 ? current.areas[i] : null);
    }
    on(svg, 'pointermove', event => {
      if (pinned >= 0 || event.pointerType === 'touch') return;
      const node = event.target.closest('path');
      if (node?.dataset.area) show(Number(node.dataset.area), event);
      else if (node?.dataset.emptyLabel) showEmpty(node, event);
    });
    on(svg, 'pointerleave', () => { if (pinned < 0) clear(); });
    on(svg, 'click', event => {
      const node = event.target.closest('[data-area]');
      if (!node) { if (pinned >= 0) select(-1); return; }
      const i = Number(node.dataset.area);
      select(pinned === i ? -1 : i, event);
    });
    on(svg, 'focus', () => { if (active < 0) { const first = pinned >= 0 ? pinned : order()[0]; if (first !== undefined) show(first); } });
    on(svg, 'blur', event => { if (!host.contains(event.relatedTarget) && pinned < 0) clear(); });
    on(host, 'keydown', event => {
      if (event.key === 'Escape') { select(-1); return; }
      if (event.target !== svg) return;
      const sequence = order(), at = sequence.indexOf(active);
      if (['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
        event.preventDefault();
        const back = ['ArrowLeft', 'ArrowUp'].includes(event.key);
        const next = event.key === 'Home' || (at < 0 && !back) ? 0 : event.key === 'End' || at < 0 ? sequence.length - 1 : (at + (back ? -1 : 1) + sequence.length) % sequence.length;
        if (pinned >= 0) { pinned = -1; pin.setAttribute('d', ''); }
        show(sequence[next]);
      } else if ((event.key === 'Enter' || event.key === ' ') && active >= 0) { event.preventDefault(); select(active); }
    });
    paint();
    host.__psdChartCleanup = () => abort.abort();
    const indexOf = id => current.areas.findIndex(area => area.id === id);
    return {
      destroy: host.__psdChartCleanup,
      get accessor() { return host.__psdChartAccessor; },
      // Same areas in the same order with new values, thresholds or copy.
      update(next) { current = { ...current, ...next }; if (current.areas.length !== paths.length) throw new Error('Choropleth update must keep its areas'); paint(); if (pinned >= 0) show(pinned); else if (active >= 0 && !tip.hidden) show(active); },
      select(id) { select(indexOf(id)); },
      inspect(id) { const i = indexOf(id); if (i < 0) { clear(); return; } if (pinned < 0) show(i); },
      clear: () => select(-1),
    };
  }

  // Institutional funding routes. Adapters supply every amount, boundary and
  // allocation; geometry and motion never manufacture a source/recipient split.
  function flowBandLayout(sources,recipients) {
    const all=[...sources,...recipients], max=Math.max(0,...all.map(n=>finite(n.amount)&&n.amount>=0?n.amount:0));
    const scale=max?70/max:0,height=Math.max(sources.length,recipients.length,1)*108+60;
    const lane=(nodes,side)=>{const total=nodes.reduce((a,n)=>a+(finite(n.amount)&&n.amount>=0?n.amount*scale:0),0);let offset=(height-total-Math.max(0,nodes.length-1)*4)/2;
      return nodes.map((node,index)=>{const thickness=finite(node.amount)&&node.amount>=0?node.amount*scale:null;const result={...node,side,y:60+index*108,center:offset+(thickness||0)/2,thickness};offset+=(thickness||0)+4;return result;});};
    return {height,scale,sources:lane(sources,'source'),recipients:lane(recipients,'recipient')};
  }
  function renderFlowBands(host,spec) {
    const focused=host.contains(document.activeElement)?document.activeElement.dataset?.flowNode:null;
    host.__psdChartCleanup?.();const abort=new AbortController(),on=(n,e,f)=>n.addEventListener(e,f,{signal:abort.signal});
    const layout=flowBandLayout(spec.sources,spec.recipients),nodes=[...layout.sources,...layout.recipients],colors=spec.colors||['#899c44','#699aa5','#be8b60','#9785b5','#88988a'];
    const format=v=>finite(v)?new Intl.NumberFormat(spec.locale||'en-GB',{maximumFractionDigits:1}).format(v):'—';
    const describe=n=>[n.label,format(n.amount),n.unit,n.meta].filter(Boolean).join(' · ');
    const wrap=(label,x,y)=>{const words=String(label).split(' '),lines=[''];for(const word of words){if((lines.at(-1)+' '+word).length>31)lines.push(word);else lines[lines.length-1]+=(lines.at(-1)?' ':'')+word;}return lines.map((line,i)=>`<tspan x="${x}" y="${y+i*16}">${escape(line)}</tspan>`).join('');};
    host.classList.add('psd-shared-plot');host.dataset.chartComponent='funding-flow';host.dataset.flowScale='proportional';
    const accessor=Object.freeze({columns:spec.tableColumns||[],rows:()=>spec.rows||[]});host.__psdChartAccessor=accessor;
    const bands=nodes.map((n,i)=>{if(n.thickness===null||n.thickness<=0)return '';const left=n.side==='source',x1=left?292:639,x2=left?561:908,y1=left?n.y:n.center,y2=left?n.center:n.y,h=n.thickness/2,m=(x1+x2)/2;return `<path class="psd-flow-ribbon" data-band-node="${escape(n.nodeId)}" data-band-value="${n.amount}" data-band-width="${n.thickness}" fill="${colors[(left?i:i-layout.sources.length)%colors.length]}" d="M${x1},${y1-h} C${m},${y1-h} ${m},${y2-h} ${x2},${y2-h} L${x2},${y2+h} C${m},${y2+h} ${m},${y1+h} ${x1},${y1+h}Z"/>`;}).join('');
    const marks=nodes.map((n,i)=>{const x=n.side==='source'?12:930,sideIndex=n.side==='source'?i:i-layout.sources.length,color=colors[sideIndex%colors.length];return `<g class="psd-flow-band-label" tabindex="${i?-1:0}" role="button" aria-label="${escape(describe(n))}" aria-pressed="${Boolean(n.selected)}" data-flow-kind="${n.side}" data-flow-key="${escape(n.id)}" data-flow-node="${escape(n.nodeId)}"><rect x="${x-8}" y="${n.y-48}" width="274" height="96" rx="5"/><rect class="psd-flow-swatch" x="${x}" y="${n.y-36}" width="3" height="65" fill="${color}"/><text class="psd-flow-name">${wrap(n.label,x+14,n.y-24)}</text><text class="psd-flow-value" x="${x+14}" y="${n.y+25}">${escape(format(n.amount))}<tspan class="psd-flow-unit"> ${escape(n.unit||'')}</tspan></text></g>`;}).join('');
    host.innerHTML=`<div class="psd-funding-heads"><span>${escape(spec.labels.source)}</span><span>${escape(spec.labels.route)}</span><span>${escape(spec.labels.recipient)}</span></div><div class="psd-flow-band-viewport" tabindex="0" role="region" aria-label="${escape(spec.title)}"><svg viewBox="0 0 1200 ${layout.height}" role="group" aria-label="${escape(spec.title)}">${bands}<line class="psd-flow-boundary" x1="600" x2="600" y1="32" y2="${layout.height-20}"/><text class="psd-flow-center" x="600" y="20" text-anchor="middle">${escape(spec.routeNodes[0]?.label||'')}</text>${marks}</svg></div><div class="psd-funding-inspection" role="status" aria-live="polite"></div>`;
    const inspection=host.querySelector('.psd-funding-inspection');
    const highlight=hit=>{const node=nodes.find(n=>n.nodeId===hit.dataset.flowNode);inspection.style.visibility='visible';inspection.textContent=describe(node);host.querySelectorAll('[data-band-node]').forEach(p=>p.classList.toggle('is-dim',p.dataset.bandNode!==node.nodeId));};
    // Keep the description's space when focus moves to the export rail. Removing
    // it during pointerdown can move the Table button away before pointerup.
    const clear=()=>{host.querySelectorAll('[data-band-node]').forEach(p=>p.classList.remove('is-dim'));inspection.style.visibility='hidden';};
    on(host,'pointerover',e=>{const h=e.target.closest('[data-flow-node]');if(h)highlight(h);});on(host,'pointerleave',()=>{if(!host.contains(document.activeElement))clear();});on(host,'focusin',e=>{const h=e.target.closest('[data-flow-node]');if(h)highlight(h);});on(host,'focusout',e=>{if(!host.contains(e.relatedTarget))clear();});
    const activate=h=>spec.onSelect?.(h.dataset.flowKind,h.dataset.flowKey);
    on(host,'click',e=>{const h=e.target.closest('[data-flow-node]');if(h)activate(h);});
    on(host,'keydown',e=>{if(e.key==='Escape'){clear();spec.onClear?.();return;}const h=e.target.closest('[data-flow-node]');if(!h)return;if(['Enter',' '].includes(e.key)){e.preventDefault();activate(h);return;}if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(e.key))return;e.preventDefault();const all=[...host.querySelectorAll('[data-flow-node]')],i=all.indexOf(h),next=e.key==='Home'?0:e.key==='End'?all.length-1:(i+(['ArrowLeft','ArrowUp'].includes(e.key)?-1:1)+all.length)%all.length;h.tabIndex=-1;all[next].tabIndex=0;all[next].focus();});
    host.dataset.flowMotion='paused';host.__psdChartCleanup=()=>abort.abort();if(focused)host.querySelector(`[data-flow-node="${focused}"]`)?.focus();
    return {accessor,destroy:host.__psdChartCleanup,setPlaying(){host.dataset.flowMotion='paused';}};
  }

  // Flow through ordered stages on one absolute scale. Adapters supply each node
  // and link; fromValue only covers a documented net/gross difference at the origin.
  function stagedFlowLayout(stages,links,options={}) {
    const top=options.top??34,gap=options.gap??14,plot=options.plot??300,amount=v=>finite(v)&&v>=0?v:null;
    const columns=stages.map(stage=>stage.nodes.map(node=>({...node,amount:amount(node.amount)})));
    const scale=Math.min(...columns.map(nodes=>{const total=nodes.reduce((sum,n)=>sum+(n.amount||0),0);return total?plot/total:Infinity;}));
    const unit=Number.isFinite(scale)?scale:0,placed=new Map();
    const spans=columns.map(nodes=>nodes.reduce((sum,n)=>sum+(n.amount||0)*unit,0)+Math.max(0,nodes.length-1)*gap);
    const height=Math.max(0,...spans);
    columns.forEach((nodes,stage)=>{let y=top+(height-spans[stage])/2;for(const node of nodes){const thickness=node.amount===null?null:node.amount*unit;placed.set(node.id,{...node,stage,y,thickness,out:y,in:y});y+=(thickness||0)+gap;}});
    const bands=links.map(link=>{const from=placed.get(link.from),to=placed.get(link.to),value=amount(link.value),start=amount(link.fromValue??link.value);if(!from||!to||value===null||start===null)return null;
      const band={...link,from,to,y1:from.out,h1:start*unit,y2:to.in,h2:value*unit};from.out+=band.h1;to.in+=band.h2;return band;}).filter(Boolean);
    return {height:top+height+10,scale:unit,nodes:[...placed.values()],bands};
  }
  function renderStagedFlow(host,spec) {
    host.__psdChartCleanup?.();const abort=new AbortController(),on=(n,e,f)=>n.addEventListener(e,f,{signal:abort.signal});
    const layout=stagedFlowLayout(spec.stages,spec.links,spec.layout),bar=12,last=spec.stages.length-1,x=stage=>190+stage*(740-190)/Math.max(1,last);
    const format=v=>finite(v)?new Intl.NumberFormat(spec.locale||'en-GB',{minimumFractionDigits:1,maximumFractionDigits:1}).format(v):'—';
    const describe=n=>[n.label,[format(n.amount),spec.unit].filter(Boolean).join(' '),n.meta].filter(Boolean).join(' · ');
    const color=n=>n.color||palette[3],lines=label=>{const out=[''];for(const word of String(label).split(' ')){if(out.at(-1)&&(out.at(-1)+' '+word).length>20)out.push(word);else out[out.length-1]+=(out.at(-1)?' ':'')+word;}return out;};
    const accessor=Object.freeze({columns:spec.tableColumns||[],rows:()=>spec.rows||[]});host.__psdChartAccessor=accessor;
    host.classList.add('psd-shared-plot');host.dataset.chartComponent='funding-flow';host.dataset.flowScale='staged';
    const bands=layout.bands.map(b=>{const x1=x(b.from.stage)+bar,x2=x(b.to.stage),m=(x1+x2)/2;return `<path class="psd-stage-ribbon" data-from="${escape(b.from.id)}" data-to="${escape(b.to.id)}" fill="${b.color||color(b.from)}" d="M${x1},${b.y1} C${m},${b.y1} ${m},${b.y2} ${x2},${b.y2} L${x2},${b.y2+b.h2} C${m},${b.y2+b.h2} ${m},${b.y1+b.h1} ${x1},${b.y1+b.h1}Z"/>`;}).join('');
    const marks=layout.nodes.map((n,i)=>{const thick=n.thickness||0,first=n.stage===0,tx=first?x(0)-10:x(n.stage)+bar+10,anchor=first?'end':'start',center=n.y+thick/2,roomy=thick>=54;
      const text=roomy?(()=>{const name=lines(n.label),start=center-(name.length*16+24)/2+12;return `${name.map((line,j)=>`<text x="${tx}" y="${start+j*16}" text-anchor="${anchor}">${escape(line)}</text>`).join('')}<text class="psd-stage-value" x="${tx}" y="${start+name.length*16+8}" text-anchor="${anchor}">${escape(format(n.amount))}</text>`;})():first||n.stage<last?`<text x="${tx}" y="${center-2}" text-anchor="${anchor}">${escape(n.label)}</text><text class="psd-stage-small" x="${tx}" y="${center+15}" text-anchor="${anchor}">${escape(format(n.amount))}</text>`:`<text x="${tx}" y="${center+5}" text-anchor="${anchor}">${escape(n.label)} <tspan class="psd-stage-small">${escape(format(n.amount))}</tspan></text>`;
      const left=first?0:x(n.stage)-4,width=first?x(0)+bar+4:n.stage===last?1000-left:210;
      return `<g class="psd-stage-node" role="button" tabindex="${i?-1:0}" aria-pressed="false" aria-label="${escape(describe(n))}" data-stage-node="${escape(n.id)}"><rect class="psd-stage-hit" x="${left}" y="${n.y-6}" width="${width}" height="${Math.max(24,thick+12)}"/><rect x="${x(n.stage)}" y="${n.y}" width="${bar}" height="${Math.max(1,thick)}" fill="${color(n)}"/>${text}</g>`;}).join('');
    const headed=(stage,i)=>i||!spec.unit?stage.label:`${stage.label} (${spec.unit})`;
    const heads=spec.stages.map((stage,i)=>`<text class="psd-stage-head" x="${i?x(i):x(0)+bar}" y="16" text-anchor="${i?'start':'end'}">${escape(headed(stage,i))}</text>`).join('');
    // Narrow screens list each stage as one proportional strip with readable rows.
    const strips=spec.stages.map((stage,i)=>{const nodes=layout.nodes.filter(n=>n.stage===i),total=nodes.reduce((sum,n)=>sum+(n.amount||0),0);
      return `<section><h3>${escape(headed(stage,i))}</h3><div class="psd-stage-strip" aria-hidden="true">${nodes.map(n=>`<i style="width:${total?(n.amount||0)/total*100:0}%;background:${n.stripColor||color(n)}"></i>`).join('')}</div><ul>${nodes.map(n=>`<li><i style="background:${n.stripColor||color(n)}" aria-hidden="true"></i><span>${escape(n.label)}</span><strong>${escape(format(n.amount))}</strong></li>`).join('')}</ul></section>`;}).join('');
    host.innerHTML=`<div class="psd-stage-wide"><svg viewBox="0 0 1000 ${Math.ceil(layout.height)}" role="group" aria-label="${escape(spec.title)}">${heads}${bands}${marks}</svg><div class="psd-funding-inspection" role="status" aria-live="polite"></div></div><div class="psd-stage-narrow" role="group" aria-label="${escape(spec.title)}">${strips}</div>`;
    const status=host.querySelector('.psd-funding-inspection'),hits=[...host.querySelectorAll('[data-stage-node]')],byID=new Map(layout.nodes.map(n=>[n.id,n]));let pinned=null;
    const show=id=>{host.querySelectorAll('.psd-stage-ribbon').forEach(path=>path.classList.toggle('is-dim',Boolean(id)&&path.dataset.from!==id&&path.dataset.to!==id));status.textContent=id?describe(byID.get(id)):spec.hint||'';};
    const pin=id=>{pinned=id;hits.forEach(hit=>hit.setAttribute('aria-pressed',String(hit.dataset.stageNode===id)));show(id);};
    const at=event=>event.target.closest?.('[data-stage-node]');
    on(host,'pointerover',event=>{const hit=at(event);if(hit)show(hit.dataset.stageNode);else show(pinned);});on(host,'pointerleave',()=>show(pinned));
    on(host,'focusin',event=>{const hit=at(event);if(hit)show(hit.dataset.stageNode);});on(host,'focusout',event=>{if(!host.contains(event.relatedTarget))show(pinned);});
    on(host,'click',event=>{const hit=at(event);if(hit)pin(pinned===hit.dataset.stageNode?null:hit.dataset.stageNode);});
    on(host,'keydown',event=>{if(event.key==='Escape'){pin(null);return;}const hit=at(event);if(!hit)return;if(['Enter',' '].includes(event.key)){event.preventDefault();pin(pinned===hit.dataset.stageNode?null:hit.dataset.stageNode);return;}
      if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(event.key))return;event.preventDefault();const i=hits.indexOf(hit),next=event.key==='Home'?0:event.key==='End'?hits.length-1:(i+(['ArrowLeft','ArrowUp'].includes(event.key)?-1:1)+hits.length)%hits.length;hit.tabIndex=-1;hits[next].tabIndex=0;hits[next].focus();});
    show(null);host.__psdChartCleanup=()=>abort.abort();
    return {accessor,layout,destroy:host.__psdChartCleanup};
  }

  function renderFundingFlow(host, spec) {
    const focused=host.contains(document.activeElement)?document.activeElement.dataset?.flowNode:null;
    host.__psdChartCleanup?.();
    const abort=new AbortController(), on=(target,event,fn)=>target.addEventListener(event,fn,{signal:abort.signal});
    const columns=spec.tableColumns||[], accessor=Object.freeze({columns,rows:()=>spec.rows||[]});
    host.__psdChartAccessor=accessor;host.classList.add('psd-shared-plot');host.dataset.chartComponent='funding-flow';
    const nodes=[...spec.sources,...spec.routeNodes,...spec.recipients];
    const format=value=>value==null?'—':new Intl.NumberFormat(spec.locale||'en-GB',{maximumFractionDigits:6}).format(Number(value));
    const card=(node,kind)=>`<${kind==='route'?'div':'button type="button"'} class="psd-funding-node psd-funding-${kind}${node.muted?' is-muted':''}" data-flow-node="${escape(node.nodeId)}" ${kind==='route'?'':`data-flow-kind="${kind}" data-flow-key="${escape(node.id)}" aria-pressed="${Boolean(node.selected)}"`}><strong>${escape(node.label)}</strong>${kind==='route'?'':`<span class="psd-funding-amount">${escape(format(node.amount))} <small>${escape(node.unit||'')}</small></span>`}<span class="psd-funding-meta">${escape(node.meta||'')}</span>${finite(node.share)?`<span class="psd-funding-share">${escape(format(node.share))}% <small>${escape(spec.labels.share)}</small></span><span class="psd-funding-track" aria-hidden="true"><i style="width:${Math.max(0,Math.min(100,node.share))}%"></i></span>`:''}</${kind==='route'?'div':'button'}>`;
    host.innerHTML=`<div class="psd-funding-heads"><span>01 / ${escape(spec.labels.source)}</span><span>02 / ${escape(spec.labels.route)}</span><span>03 / ${escape(spec.labels.recipient)}</span></div><div class="psd-funding-map"><svg class="psd-funding-paths" aria-hidden="true"></svg><div class="psd-funding-lane" data-flow-lane="source">${spec.sources.map(n=>card(n,'source')).join('')}</div><div class="psd-funding-lane psd-funding-routing">${spec.routeNodes.map(n=>card(n,'route')).join('')}</div><div class="psd-funding-lane" data-flow-lane="recipient">${spec.recipients.map(n=>card(n,'recipient')).join('')}</div></div><div class="psd-funding-inspection" role="status" aria-live="polite"></div>`;
    const map=host.querySelector('.psd-funding-map'), svg=host.querySelector('svg'), inspection=host.querySelector('.psd-funding-inspection');
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');let visible=true,playing=spec.playing!==false;
    function syncMotion(){const run=playing&&!reduced.matches&&!document.hidden&&visible;host.dataset.flowMotion=run?'playing':'paused';if(run)svg.unpauseAnimations?.();else svg.pauseAnimations?.();}
    function draw(){
      const box=map.getBoundingClientRect();if(!box.width||!box.height)return;
      svg.setAttribute('viewBox',`0 0 ${box.width} ${box.height}`);
      const rects=new Map(nodes.map(n=>[n.nodeId,host.querySelector(`[data-flow-node="${n.nodeId}"]`).getBoundingClientRect()]));
      const marker='psd-funding-arrow-'+(++chartID);
      svg.innerHTML=`<defs><marker id="${marker}" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0 L8 4 L0 8" fill="context-stroke"/></marker></defs>`+spec.edges.map((edge,i)=>{
        const a=rects.get(edge.from),b=rects.get(edge.to);if(!a||!b)return '';
        const vertical=Math.abs(a.left-b.left)<2;
        const x1=(vertical?a.left+a.width*.5:a.right)-box.left,y1=(vertical?a.bottom:a.top+a.height*.5)-box.top;
        const x2=(vertical?b.left+b.width*.5:b.left-4)-box.left,y2=(vertical?b.top-4:b.top+b.height*.5)-box.top;
        const bend=Math.max(18,(x2-x1)*.48),d=vertical?`M${x1},${y1} L${x2},${y2}`:`M${x1},${y1} C${x1+bend},${y1} ${x2-bend},${y2} ${x2},${y2}`;
        const active=edge.active!==false;
        return `<g class="psd-funding-edge ${active?'is-active':'is-quiet'} is-${escape(edge.kind||'tax')}"><path d="${d}" marker-end="url(#${marker})"/>${active?[0,1,2].map(j=>`<circle class="psd-funding-particle" r="${j===0?3:2}" aria-hidden="true"><animateMotion path="${d}" dur="4.8s" begin="${-j*1.6-i*.13}s" repeatCount="indefinite"/></circle>`).join(''):''}</g>`;
      }).join('');syncMotion();
    }
    const describe=mark=>{const n=nodes.find(n=>n.nodeId===mark.dataset.flowNode);if(n)inspection.textContent=[n.label,n.amount==null?'—':format(n.amount)+' '+(n.unit||''),n.meta,finite(n.share)?format(n.share)+'%':''].filter(Boolean).join(' · ');};
    on(host,'pointerover',e=>{const mark=e.target.closest('[data-flow-kind]');if(mark)describe(mark);});
    on(host,'focusin',e=>{const mark=e.target.closest('[data-flow-kind]');if(mark)describe(mark);});
    on(host,'pointerleave',()=>{if(!host.contains(document.activeElement))inspection.textContent='';});
    on(host,'click',e=>{const mark=e.target.closest('[data-flow-kind]');if(mark)spec.onSelect?.(mark.dataset.flowKind,mark.dataset.flowKey);});
    on(host,'keydown',e=>{
      if(e.key==='Escape'){inspection.textContent='';spec.onClear?.();return;}
      const mark=e.target.closest('[data-flow-kind]');if(!mark||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(e.key))return;
      e.preventDefault();const all=[...host.querySelectorAll('[data-flow-kind]')],same=all.filter(n=>n.dataset.flowKind===mark.dataset.flowKind),index=same.indexOf(mark);
      let next;if(e.key==='Home')next=same[0];else if(e.key==='End')next=same.at(-1);else if(e.key==='ArrowLeft'||e.key==='ArrowRight')next=all.find(n=>n.dataset.flowKind!==mark.dataset.flowKind);else next=same[(index+(e.key==='ArrowUp'?-1:1)+same.length)%same.length];next?.focus();
    });
    const resize=new ResizeObserver(draw);resize.observe(map);on(document,'visibilitychange',syncMotion);on(reduced,'change',syncMotion);
    const intersection=typeof IntersectionObserver!=='undefined'?new IntersectionObserver(entries=>{visible=entries[0]?.isIntersecting!==false;syncMotion();}):null;intersection?.observe(host);
    draw();if(focused)host.querySelector(`[data-flow-node="${focused}"]`)?.focus();
    host.__psdChartCleanup=()=>{abort.abort();resize.disconnect();intersection?.disconnect();svg.pauseAnimations?.();};
    return {accessor,destroy:host.__psdChartCleanup,setPlaying(value){playing=Boolean(value);syncMotion();}};
  }

  // Nonnegative part-to-whole compositions. Adapters define the denominator.
  function renderDonut(host,spec){
    const focused=host.contains(document.activeElement)?document.activeElement.dataset?.point:undefined;
    host.__psdChartCleanup?.();const abort=new AbortController(),on=(node,event,fn)=>node.addEventListener(event,fn,{signal:abort.signal});
    const data=model(spec),{rows,fields}=data,width=Math.max(300,Math.min(1120,host.clientWidth-8)),height=spec.height||310;
    host.classList.add('psd-shared-plot');host.dataset.chartComponent='donut';host.__psdChartAccessor=data.accessor;
    const cx=width/2,cy=height/2,outer=Math.min(height*.42,width*.4),inner=outer*.66,number=new Intl.NumberFormat(spec.locale||'en-GB',{maximumFractionDigits:1});
    const valid=rows.length&&rows.every(r=>r.shares[0]!==null),describe=row=>`${row.label}: ${fields[0].format?fields[0].format(row.values[0],row.raw):row.values[0]} (${spec.shareFormat?spec.shareFormat(row.shares[0],row.raw):number.format(row.shares[0])+'%'})`;
    let angle=-Math.PI/2,marks='',point=0;
    if(valid)for(const row of rows){if(row.values[0]<=0)continue;const end=angle+row.shares[0]/100*Math.PI*2,finish=Math.min(end,angle+Math.PI*2-.000001),xy=(a,r)=>[cx+Math.cos(a)*r,cy+Math.sin(a)*r],a=xy(angle,outer),b=xy(finish,outer),c=xy(finish,inner),d=xy(angle,inner),large=finish-angle>Math.PI?1:0;
      marks+=`<path class="psd-donut-slice" data-point="${point}" data-row="${rows.indexOf(row)}" d="M${a} A${outer},${outer} 0 ${large} 1 ${b} L${c} A${inner},${inner} 0 ${large} 0 ${d} Z" fill="${escape(spec.rowColor?.(row.raw)||palette[point%palette.length])}" tabindex="${point?-1:0}" role="button" aria-label="${escape(describe(row))}"/>`;angle=end;point++;}
    host.innerHTML=`${valid?'':`<p class="psd-chart-empty">${escape(spec.emptyLabel||'No complete positive composition')}</p>`}<svg viewBox="0 0 ${width} ${height}" role="group" aria-label="${escape(spec.title||'')}">${marks}<text class="psd-donut-total" x="${cx}" y="${cy}" text-anchor="middle">${escape(spec.centerLabel||'')}</text><text x="${cx}" y="${cy+23}" text-anchor="middle">${escape(spec.centerSubLabel||'')}</text></svg><div class="psd-plot-inspection" style="--inspection-rows:1;--inspection-fields:1"><div class="psd-plot-tooltip" role="status" aria-live="polite" hidden></div></div>`;
    const tip=host.querySelector('.psd-plot-tooltip');let pinned=false;
    const show=hit=>{tip.textContent=describe(rows[Number(hit.dataset.row)]);tip.hidden=false;},hide=()=>{tip.hidden=true;};
    on(host,'pointermove',e=>{const hit=e.target.closest('[data-point]');if(hit&&!pinned)show(hit);});on(host,'pointerleave',()=>{if(!pinned&&!host.contains(document.activeElement))hide();});
    on(host,'focusin',e=>{const hit=e.target.closest('[data-point]');if(hit)show(hit);});on(host,'focusout',e=>{if(!host.contains(e.relatedTarget)){pinned=false;hide();}});
    const activate=hit=>{pinned=!pinned;if(pinned)show(hit);else hide();spec.onSelect?.(rows[Number(hit.dataset.row)].raw);};
    on(host,'click',e=>{const hit=e.target.closest('[data-point]');if(hit)activate(hit);});on(document,'pointerdown',e=>{if(!host.contains(e.target)){pinned=false;hide();}});
    on(host,'keydown',e=>{if(e.key==='Escape'){pinned=false;hide();return;}const hit=e.target.closest('[data-point]');if(!hit)return;if(['Enter',' '].includes(e.key)){e.preventDefault();activate(hit);return;}if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(e.key))return;e.preventDefault();const all=[...host.querySelectorAll('[data-point]')],i=all.indexOf(hit),next=e.key==='Home'?0:e.key==='End'?all.length-1:Math.max(0,Math.min(all.length-1,i+(['ArrowLeft','ArrowUp'].includes(e.key)?-1:1)));hit.tabIndex=-1;all[next].tabIndex=0;all[next].focus();});
    const resize=new ResizeObserver(()=>{if(Math.abs(Math.max(300,Math.min(1120,host.clientWidth-8))-width)>1)render(host,spec);});resize.observe(host);host.__psdChartCleanup=()=>{abort.abort();resize.disconnect();};if(focused!==undefined){const selected=host.querySelector(`[data-point="${focused}"]`);if(selected){host.querySelector('[data-point="0"]')?.setAttribute('tabindex','-1');selected.tabIndex=0;selected.focus();}}return {data,accessor:data.accessor,destroy:host.__psdChartCleanup};
  }

  // Direct labels take the clearest of four sides. Required labels always appear;
  // optional ones only where nothing is covered. A label keeps its previous side
  // unless another is clearly better, so names do not jump while years play.
  function placeLabels(labels, bubbles, box, previous) {
    const placed = [];
    const overlap = (a, b) => Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) * Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0));
    const obstacles = bubbles.map(b => ({ x0: b.x - b.r, x1: b.x + b.r, y0: b.y - b.r, y1: b.y + b.r, x: b.x, y: b.y, weight: b.weight || 1 }));
    const order = label => label.optional ? 2 : label.minor ? 1 : 0;
    // Among required names the row drawn last goes first; optional names keep row order.
    [...labels].map((label, i) => ({ label, rank: order(label) * 1e6 + (order(label) ? i : -i) })).sort((a, b) => a.rank - b.rank).map(item => item.label).forEach(label => {
      const size = label.minor || label.optional ? 12 : 14, w = String(label.text).length * size * .57 + 4, gap = label.r + 5;
      const sides = {
        right: { tx: label.x + gap, ty: label.y + 4, anchor: 'start', x0: label.x + gap, x1: label.x + gap + w },
        left: { tx: label.x - gap, ty: label.y + 4, anchor: 'end', x0: label.x - gap - w, x1: label.x - gap },
        below: { tx: label.x, ty: label.y + gap + size * .8, anchor: 'middle', x0: label.x - w / 2, x1: label.x + w / 2 },
        above: { tx: label.x, ty: label.y - gap, anchor: 'middle', x0: label.x - w / 2, x1: label.x + w / 2 }
      };
      // A centred label slides inwards at the edge instead of leaving the plot.
      for (const side of [sides.below, sides.above]) {
        const shift = Math.max(0, box.left - side.x0) - Math.max(0, side.x1 - box.right);
        side.tx += shift; side.x0 += shift; side.x1 += shift;
      }
      let best = null;
      for (const side of label.minor ? ['below', 'left', 'above', 'right'] : ['right', 'left', 'above', 'below']) {
        const c = { ...sides[side], y0: sides[side].ty - size, y1: sides[side].ty + 3 };
        const outside = Math.max(0, box.left - c.x0) + Math.max(0, c.x1 - box.right) + Math.max(0, box.top - c.y0) + Math.max(0, c.y1 - box.bottom);
        const covered = obstacles.reduce((sum, o) => o.x === label.x && o.y === label.y ? sum : sum + overlap(c, o) * o.weight, 0) + placed.reduce((sum, p) => sum + overlap(c, p.rect) * 4, 0);
        const cost = covered + outside * 60, score = cost - (previous?.get(label.key) === side ? 120 : 0);
        if (!best || score < best.score) best = { side, score, cost, rect: c };
      }
      if (label.optional && best.cost > 0) return;
      placed.push({ ...label, side: best.side, tx: best.rect.tx, ty: best.rect.ty, anchor: best.rect.anchor, rect: best.rect });
    });
    return placed;
  }

  // Names on a scatter. `callout` rows are listed beside the band with a line to each dot, because
  // their dots sit too close to label in place. `name` rows are written next to their dot, in the
  // first free spot; a name with no free spot is left to the tooltip and the table.
  function scatterNames(dots, box) {
    const size=t=>String(t).length*6.4+3, wide=d=>size(d.raw.callout)*(d.raw.selected?1.2:1), boxes=dots.map(d=>({x1:d.x-d.r-1,x2:d.x+d.r+1,y1:d.y-d.r-1,y2:d.y+d.r+1,dot:d}));
    const free=(b,own)=>b.x1>=box.left&&b.x2<=box.right&&b.y1>=box.top-6&&b.y2<=box.bottom&&!boxes.some(o=>!(own&&o.dot===own)&&b.x1<o.x2&&b.x2>o.x1&&b.y1<o.y2&&b.y2>o.y1);
    const text=(kind,x,y,anchor,value)=>`<text class="psd-plot-name ${kind}" x="${x}" y="${y}" text-anchor="${anchor}">${escape(value)}</text>`;
    let out='';
    const place=(d,value,kind)=>{
      const w=size(value)*(kind==='is-selected'?1.2:1), gap=d.r+5, center=Math.min(box.right-w/2,Math.max(box.left+w/2,d.x));
      for(const [x,y,anchor] of [[d.x+gap,d.y+4,'start'],[d.x-gap,d.y+4,'end'],[center,d.y+gap+10,'middle'],[center,d.y-gap,'middle']]){
        const x1=anchor==='start'?x:anchor==='end'?x-w:x-w/2, b={x1,x2:x1+w,y1:y-11,y2:y+3};
        if(!free(b,d))continue;
        boxes.push(b);out+=text(kind,x,y,anchor,value);return true;
      }
      return false;
    };
    // The selected name goes first. In a crowd it joins the list, so it is never dropped.
    const crowded=dots.filter(d=>d.raw.name&&d.raw.selected).filter(d=>!place(d,d.raw.name,'is-selected'));
    // One or two names read best next to their dots; more of them share one list.
    const listed=dots.filter(d=>d.raw.callout), beside=listed.length<3?listed.filter(d=>place(d,d.raw.callout,'is-callout')):[];
    const callouts=[...listed.filter(d=>!beside.includes(d)),...crowded.map(d=>({...d,raw:{...d.raw,callout:d.raw.name}}))].sort((a,b)=>a.y-b.y);
    if(callouts.length){
      const step=17, widest=Math.max(...callouts.map(d=>wide(d)));
      const edge=box.band||{a:Math.min(...callouts.map(d=>d.x)),b:Math.max(...callouts.map(d=>d.x))};
      // A long name on a narrow chart slides over the band rather than off the edge.
      const anchorAt=(side,out)=>side<0?Math.max(edge.a-out,box.left+widest):Math.min(edge.b+out,box.right-widest);
      const middle=callouts.reduce((sum,d)=>sum+d.y,0)/callouts.length, reach=(callouts.length-1)*step;
      const clash=(side,start,out)=>callouts.reduce((n,d,i)=>{const at=anchorAt(side,out),w=wide(d),b={x1:(side<0?at-w:at)-5,x2:(side<0?at:at+w)+5,y1:start+i*step-9,y2:start+i*step+7};return n+(b.x1<box.left||b.x2>box.right?50:0)+boxes.filter(o=>b.x1<o.x2&&b.x2>o.x1&&b.y1<o.y2&&b.y2>o.y1).reduce((sum,o)=>sum+(o.dot?1:4),0);},0);
      // Take the side and height that cover the fewest dots, staying close to the dots named.
      let best=null;
      for(const side of [-1,1]) for(const out of [26,48,72,100,130,165]) for(let shift=0;shift<=140;shift+=7) for(const way of shift?[-1,1]:[1]){
        const start=Math.max(box.top+8,Math.min(box.bottom-8-reach,middle-reach/2+shift*way)), cost=clash(side,start,out)*40+shift+(out-26)/4+(side>0?4:0)+((side<0?anchorAt(side,out)>edge.a-6:anchorAt(side,out)<edge.b+6)?90:0);
        if(!best||cost<best.cost)best={cost,side,start,out};
      }
      callouts.forEach((d,i)=>{
        const at=anchorAt(best.side,best.out), y=best.start+i*step, w=wide(d);
        // The line leaves the end facing the dot, or the edge above or below when the name lies across it.
        const near=best.side<0?at+4:at-4, across=best.side<0?d.x<near:d.x>near;
        const from=across?{x:Math.min(Math.max(d.x,best.side<0?at-w:at),best.side<0?at:at+w),y:d.y<y?y-9:y+7}:{x:near,y};
        out+=`<line class="psd-plot-leader" x1="${from.x}" y1="${from.y}" x2="${d.x}" y2="${d.y}"/>`+text(d.raw.selected?'is-callout is-selected':'is-callout',at,y+4,best.side<0?'end':'start',d.raw.callout);
        boxes.push({x1:best.side<0?at-w:at,x2:best.side<0?at:at+w,y1:y-9,y2:y+7});
      });
    }
    if(box.band&&box.bandLabel){
      const w=size(box.bandLabel), spots=[box.bottom-8,box.bottom-4,box.bottom-26,box.top+12].flatMap(y=>[[box.band.b+6,y,'start'],[box.band.a-6,y,'end']]);
      const spot=spots.find(([x,y,anchor])=>free({x1:anchor==='start'?x:x-w,x2:anchor==='start'?x+w:x,y1:y-11,y2:y+3}));
      if(spot){const [x,y,anchor]=spot;out+=text('is-band',x,y,anchor,box.bandLabel);boxes.push({x1:anchor==='start'?x:x-w,x2:anchor==='start'?x+w:x,y1:y-11,y2:y+3});}
    }
    dots.filter(d=>d.raw.name&&!d.raw.selected).forEach(d=>place(d,d.raw.name,''));
    return out;
  }

  // Spatial charts share the same normalized values, interaction and export contract.
  function renderSpecial(host, spec) {
    const previousBubbles=host.__psdBubbles || new Map(),nextBubbles=new Map(),nextSides=new Map();
    const focused = host.contains(document.activeElement) ? document.activeElement.dataset?.point : undefined;
    host.__psdChartCleanup?.();
    const abort = new AbortController(), on = (node, event, fn) => node.addEventListener(event, fn, { signal: abort.signal });
    const data = model(spec), rows = data.rows, fields = data.fields;
    host.__psdChartAccessor = data.accessor;
    host.classList.add('psd-shared-plot'); host.dataset.chartComponent = spec.type;
    const width = Math.max(300, Math.min(1120, host.clientWidth - 8));
    const height = spec.height || (spec.type === 'pyramid' ? 600 : width < 600 ? 340 : 480);
    const left = width < 600 ? 58 : 82, right = 26, top = 35, bottom = 60, pw = width-left-right, ph=height-top-bottom;
    const number = new Intl.NumberFormat(spec.locale || 'en-GB', {maximumFractionDigits:1,notation:'compact'});
    const format = (v,f,row) => v === null ? '—' : String(f.format ? f.format(v,row.raw) : spec.format ? spec.format(v,row.raw) : number.format(v));
    const describe = row => `${row.label}. ${fields.map((f,i)=>`${f.label}: ${format(row.values[i],f,row)}`).join('. ')}`;
    let axes='', marks='', hits='';
    if (spec.type === 'scatter') {
      const xd = spec.xDomain || domain(rows.map(r=>r.values[0]),false), yd = spec.yDomain || domain(rows.map(r=>r.values[1]),false);
      const log = spec.xScale === 'log';
      const tx = v => log ? Math.log10(v) : v;
      const minX = log ? Math.max(xd.min, spec.minPositiveX || 1) : xd.min;
      const x = v => left + (tx(v)-tx(minX))/(tx(xd.max)-tx(minX))*pw;
      const y = v => top+(yd.max-v)/(yd.max-yd.min)*ph;
      const sizeMax = spec.sizeMax || Math.max(1,...rows.map(r=>finite(r.values[2])?r.values[2]:0));
      const valid = row => finite(row.values[0]) && finite(row.values[1]) && (!log || row.values[0]>0) && row.values[0]>=minX && row.values[0]<=xd.max && row.values[1]>=yd.min && row.values[1]<=yd.max;
      const xticks = spec.xTicks ? spec.xTicks.filter(v=>v>=minX&&v<=xd.max) : log ? [1,2,5].flatMap(n=>Array.from({length:8},(_,i)=>n*10**i)).filter(v=>v>=minX&&v<=xd.max) : xd.ticks;
      axes = `<g class="psd-plot-grid">${yd.ticks.map(v=>`<line x1="${left}" x2="${width-right}" y1="${y(v)}" y2="${y(v)}"/><text x="${left-10}" y="${y(v)+4}" text-anchor="end">${escape(number.format(v))}</text>`).join('')}${xticks.map(v=>`<text x="${x(v)}" y="${height-35}" text-anchor="middle">${escape(spec.xTickFormat ? spec.xTickFormat(v) : number.format(v))}</text>`).join('')}<text x="${left}" y="20">${escape(spec.yLabel || fields[1].label)}</text><text x="${left+pw/2}" y="${height-8}" text-anchor="middle">${escape(spec.xLabel || fields[0].label)}</text></g>`;
      const direct=[], placedBubbles=[], covered=[];
      const bubbleRadius=(typeof spec.bubbleRadius==='function'?spec.bubbleRadius(width):spec.bubbleRadius) || 32;
      // Trails carry only supplied observations. A missing year breaks a path.
      marks = (spec.trails || []).map(trail=> {
        let previous=null;
        const d=trail.points.map(p=> {
          if(!finite(p.x)||!finite(p.y)||(log&&p.x<=0)){previous=null;return '';}
          const move=previous===null || (finite(p.year)&&finite(previous.year)&&p.year-previous.year>1);
          previous=p;return `${move?'M':'L'}${x(p.x)},${y(p.y)}`;
        }).join(' ');
        const style=[finite(trail.width)?`stroke-width:${trail.width}`:'',finite(trail.opacity)?`opacity:${trail.opacity}`:''].filter(Boolean).join(';');
        const path=`<path class="psd-plot-trail" d="${d}" stroke="${escape(trail.color || '#8b8d83')}"${style?` style="${style}"`:''}/>`;
        const start=trail.points[0];
        if(!finite(trail.startRadius)||!start||!finite(start.x)||!finite(start.y)||(log&&start.x<=0))return path;
        covered.push({x:x(start.x),y:y(start.y),r:trail.startRadius});
        if(trail.startLabel)trail.points.forEach(p=>{if(finite(p.x)&&finite(p.y)&&(!log||p.x>0))covered.push({x:x(p.x),y:y(p.y),r:2});});
        // An optional hollow marker shows where the supplied observations begin.
        if(trail.startLabel)direct.push({key:`start:${trail.id}`,text:trail.startLabel,x:x(start.x),y:y(start.y),r:trail.startRadius,color:trail.color,minor:true});
        return `${path}<circle class="psd-plot-start" cx="${x(start.x)}" cy="${y(start.y)}" r="${trail.startRadius}" stroke="${escape(trail.color || '#8b8d83')}"${finite(trail.opacity)?` style="opacity:${trail.opacity}"`:''}/>`;
      }).join('');
      // An optional shaded x range with its own name, for "about the same as the selected one".
      const band = spec.xBand && finite(spec.xBand.from) && finite(spec.xBand.to) ? {a:x(Math.max(minX,spec.xBand.from)),b:x(Math.min(xd.max,spec.xBand.to))} : null;
      if(band) axes = `<rect class="psd-plot-band" x="${band.a}" y="${top}" width="${Math.max(1,band.b-band.a)}" height="${ph}"/>` + axes;
      const named=[];let front='';
      rows.forEach((row,i)=> {
        if(!valid(row)) return;
        const radius=spec.dotRadius ? spec.dotRadius(row.raw) : fields.length>2 && finite(row.values[2]) && row.values[2]>0 ? Math.max(spec.minBubbleRadius || 0,Math.sqrt(row.values[2]/sizeMax)*bubbleRadius) : 6;
        const color=spec.rowColor?.(row.raw) || palette[i%palette.length];
        nextBubbles.set(String(row.raw.code || row.label),{x:x(row.values[0]),y:y(row.values[1]),r:radius});
        const dot=`<circle data-bubble-id="${escape(row.raw.code || row.label)}" class="psd-plot-bubble" cx="${x(row.values[0])}" cy="${y(row.values[1])}" r="${radius}" fill="${escape(color)}"${finite(row.raw.opacity)?` style="opacity:${row.raw.opacity}"`:''}/>`;
        if(row.raw.front) front+=dot; else marks+=dot;
        named.push({x:x(row.values[0]),y:y(row.values[1]),r:radius,raw:row.raw});
        placedBubbles.push({x:x(row.values[0]),y:y(row.values[1]),r:radius,weight:row.raw.directLabel&&!row.raw.labelOptional?6:1});
        if(row.raw.directLabel) direct.push({key:String(row.raw.code || row.label),text:row.raw.directLabel,x:x(row.values[0]),y:y(row.values[1]),r:radius,optional:Boolean(row.raw.labelOptional),color:row.raw.labelColor,follow:true});
        else if(row.raw.selected && row.raw.name===undefined) marks+=`<text data-bubble-follow="${escape(row.raw.code || row.label)}" class="psd-plot-direct" x="${x(row.values[0])+radius+4}" y="${y(row.values[1])+4}">${escape(row.raw.code || row.label)}</text>`;
        hits+=`<circle data-bubble-follow="${escape(row.raw.code || row.label)}" class="psd-plot-hit" data-point="${i}" cx="${x(row.values[0])}" cy="${y(row.values[1])}" r="${Math.max(10,radius)}" tabindex="${hits?-1:0}" role="button" aria-label="${escape(describe(row))}"/>`;
      });
      marks+=placeLabels(direct,[...placedBubbles,...covered],{left,right:width-right+20,top:4,bottom:height-bottom},host.__psdLabelSides).map(label=>{
        nextSides.set(label.key,label.side);
        return `<text ${label.follow?`data-bubble-follow="${escape(label.key)}" `:''}class="psd-plot-direct is-placed${label.minor||label.optional?' is-minor':''}" x="${label.tx}" y="${label.ty}" text-anchor="${label.anchor}"${label.color?` style="fill:${escape(label.color)}"`:''}>${escape(label.text)}</text>`;
      }).join('');
      marks += scatterNames(named,{left,right:width-right,top,bottom:top+ph,band,bandLabel:spec.xBand?.label}) + front;
    } else {
      const max=spec.maxValue || Math.max(1,...rows.flatMap(r=>r.values).filter(finite));
      const center=left+pw/2, half=pw/2, step=ph/Math.max(1,rows.length);
      axes=`<g class="psd-plot-grid"><line x1="${center}" x2="${center}" y1="${top}" y2="${height-bottom}"/><text x="${left}" y="20">${escape(fields[0].label)}</text><text x="${width-right}" y="20" text-anchor="end">${escape(fields[1].label)}</text>${[-1,-.5,0,.5,1].map(v=>`<text x="${center+v*half}" y="${height-25}" text-anchor="middle">${escape(number.format(Math.abs(v)*max))}</text>`).join('')}<text x="${center}" y="${height-5}" text-anchor="middle">${escape(spec.unit || '')}</text></g>`;
      rows.forEach((row,i)=> {
        const by=top+i*step;
        row.values.slice(0,2).forEach((v,f)=> {
          if(!finite(v)||v<0)return;
          const w=v/max*half;
          marks+=`<rect x="${f?center:center-w}" y="${by+2}" width="${w}" height="${Math.max(1,step-5)}" fill="${escape(fields[f].color)}"/>`;
        });
        marks+=`<text x="${left-8}" y="${by+step/2+4}" text-anchor="end">${escape(row.label)}</text>`;
        hits+=`<rect class="psd-plot-hit" data-point="${i}" x="0" y="${by}" width="${width}" height="${step}" tabindex="${i?-1:0}" role="button" aria-label="${escape(describe(row))}"/>`;
      });
    }
    host.__psdBubbles=nextBubbles;host.__psdLabelSides=nextSides;
    const watermark=spec.type==='scatter'&&spec.yearLabel!==undefined?`<text class="psd-plot-year" x="${left+pw/2}" y="${top+ph*.6}" text-anchor="middle" aria-hidden="true">${escape(spec.yearLabel)}</text>`:'';
    host.innerHTML=`<svg viewBox="0 0 ${width} ${height}" role="group" aria-label="${escape(spec.title || '')}">${watermark}${axes}${marks}${hits}</svg><div class="psd-plot-inspection"><div class="psd-plot-tooltip" role="status" aria-live="polite" hidden></div></div>`;
    const animations=[];
    if(spec.animate&&!document.hidden&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
      host.querySelectorAll('[data-bubble-id], [data-bubble-follow]').forEach(mark=>{
        const id=mark.dataset.bubbleId || mark.dataset.bubbleFollow,a=previousBubbles.get(id),b=nextBubbles.get(id);if(!a||!b)return;
        // Position tween only: tooltip/table always report the selected year's real observation.
        animations.push(mark.animate([{transform:`translate(${a.x-b.x}px,${a.y-b.y}px)`},{transform:'translate(0,0)'}],{duration:typeof spec.animate==='number'?spec.animate:700,easing:spec.animationEasing || 'ease-in-out'}));
      });
    }
    const tooltip=host.querySelector('.psd-plot-tooltip');let pinned=false;
    const hide=()=>{tooltip.hidden=true;};
    function show(hit){const row=rows[Number(hit.dataset.point)];tooltip.textContent=describe(row);tooltip.hidden=false;}
    on(host,'pointermove',e=>{const hit=e.target.closest('[data-point]');if(hit&&!pinned)show(hit);});
    on(host,'pointerleave',()=>{if(!pinned&&!host.contains(document.activeElement))hide();});
    on(host,'focusin',e=>{const hit=e.target.closest('[data-point]');if(hit)show(hit);});
    on(host,'focusout',e=>{if(!host.contains(e.relatedTarget)){pinned=false;hide();}});
    const activate=hit=>{pinned=!pinned;if(pinned)show(hit);else hide();spec.onSelect?.(rows[Number(hit.dataset.point)].raw);};
    on(host,'click',e=>{const hit=e.target.closest('[data-point]');if(hit)activate(hit);});
    on(document,'pointerdown',e=>{if(!host.contains(e.target)){pinned=false;hide();}});
    on(host,'keydown',e=>{
      if(e.key==='Escape'){pinned=false;hide();return;}
      const hit=e.target.closest('[data-point]');if(!hit)return;
      if(['Enter',' '].includes(e.key)){e.preventDefault();activate(hit);return;}
      const keys=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'];if(!keys.includes(e.key))return;
      e.preventDefault();const all=[...host.querySelectorAll('[data-point]')],i=all.indexOf(hit);
      const next=e.key==='Home'?0:e.key==='End'?all.length-1:Math.max(0,Math.min(all.length-1,i+(['ArrowLeft','ArrowUp'].includes(e.key)?-1:1)));
      hit.setAttribute('tabindex','-1');all[next].setAttribute('tabindex','0');all[next].focus();
    });
    const resize=new ResizeObserver(()=>{if(Math.abs(Math.max(300,Math.min(1120,host.clientWidth-8))-width)>1)render(host,spec);});resize.observe(host);
    host.__psdChartCleanup=()=>{
      // Preserve the visible position when a slider or selection interrupts a glide.
      host.querySelectorAll('[data-bubble-id]').forEach(mark=>{
        const point=nextBubbles.get(mark.dataset.bubbleId),transform=getComputedStyle(mark).transform;
        if(point && transform && transform!=='none'){
          const matrix=new DOMMatrixReadOnly(transform);point.x+=matrix.m41;point.y+=matrix.m42;
        }
      });
      animations.forEach(a=>a.cancel());abort.abort();resize.disconnect();
    };
    if(focused!==undefined)host.querySelector(`[data-point="${focused}"]`)?.focus();
    return {data,accessor:data.accessor,destroy:host.__psdChartCleanup};
  }

  // Positive values occupy their exact share of the rectangle. Signed, zero and
  // missing observations retain their original rows outside the area encoding.
  function treemapLayout(rows, options = {}) {
    const width = finite(options.width) && options.width >= 0 ? options.width : 1;
    const height = finite(options.height) && options.height >= 0 ? options.height : 1;
    const valueFor = options.value || (row => row.value);
    const positive = [], unsized = [];
    (rows || []).forEach((row, index) => {
      const value = valueFor(row);
      if (!finite(value) || value <= 0) unsized.push({ index, row, value: finite(value) ? value : null, reason: !finite(value) ? 'missing' : value < 0 ? 'negative' : 'zero' });
      else positive.push({ index, row, value });
    });
    positive.sort((a, b) => b.value - a.value || a.index - b.index);
    const scale = positive[0]?.value || 1;
    const weighted = positive.map(row => ({ ...row, weight: row.value / scale }));
    const weightTotal = weighted.reduce((sum, row) => sum + row.weight, 0);
    const tiles = [];
    function partition(items, x, y, w, h, weight) {
      if (!items.length) return;
      if (items.length === 1) { const item = items[0]; tiles.push({ index: item.index, row: item.row, value: item.value, share: item.weight / weightTotal, x, y, width: w, height: h }); return; }
      let split = 1, leftWeight = items[0].weight, sum = leftWeight;
      for (let i = 1; i < items.length - 1; i++) {
        sum += items[i].weight;
        if (Math.abs(sum - weight / 2) < Math.abs(leftWeight - weight / 2)) { split = i + 1; leftWeight = sum; }
      }
      const ratio = leftWeight / weight;
      const rightWeight = items.slice(split).reduce((sum, item) => sum + item.weight, 0);
      if (w >= h) {
        const cut = w * ratio;
        partition(items.slice(0, split), x, y, cut, h, leftWeight);
        partition(items.slice(split), x + cut, y, w - cut, h, rightWeight);
      } else {
        const cut = h * ratio;
        partition(items.slice(0, split), x, y, w, cut, leftWeight);
        partition(items.slice(split), x, y + cut, w, h - cut, rightWeight);
      }
    }
    partition(weighted, 0, 0, width, height, weightTotal);
    return { tiles, unsized, total: positive.reduce((sum, row) => sum + row.value, 0), width, height };
  }

  function renderTreemap(host, spec) {
    if (!Array.isArray(spec.fields) || spec.fields.length !== 1) throw new Error('A treemap requires exactly one area field');
    const focused = host.contains(document.activeElement) ? document.activeElement.dataset?.point : undefined;
    host.__psdChartCleanup?.();
    const abort = new AbortController(), on = (target, name, callback) => target.addEventListener(name, callback, { signal: abort.signal });
    if (!document.querySelector('link[data-shared-charts]')) {
      const link = document.createElement('link'); link.rel = 'stylesheet'; link.href = '/shared-charts.css'; link.dataset.sharedCharts = ''; document.head.append(link);
    }
    const data = model(spec), field = data.fields[0], cs = String(spec.locale || '').startsWith('cs');
    const t = (en, cz) => cs ? cz : en;
    const width = Math.max(200, host.clientWidth - 8);
    const height = finite(spec.height) && spec.height > 0 ? spec.height : width < 600 ? 440 : Math.max(380, Math.min(560, width * .52));
    const layout = treemapLayout(data.rows, { width, height, value: row => row.values[0] });
    const defaultFormat = new Intl.NumberFormat(spec.locale || 'en-GB', { notation: 'compact', maximumFractionDigits: 1 });
    const format = (value, row) => value === null ? (spec.missingLabel || t('Not reported', 'Neuvedeno')) : String(spec.format ? spec.format(value, row.raw) : field.format ? field.format(value, row.raw) : spec.valueFormat ? spec.valueFormat(value, row.raw) : defaultFormat.format(value));
    const tileFormat = (value, row) => spec.valueFormat && value !== null ? String(spec.valueFormat(value, row.raw)) : format(value, row);
    const treemapPalette = ['#a8b63f', '#171918', '#8b8d83', '#d2ccc1', '#f1ede3', '#242724'];
    const percent = value => new Intl.NumberFormat(spec.locale || 'en-GB', { style: 'percent', maximumFractionDigits: 1 }).format(value);
    const reasonText = reason => ({ missing: t('Missing value — cannot size a rectangle', 'Chybějící hodnota — nelze určit velikost obdélníku'), negative: t('Negative value — cannot size a rectangle', 'Záporná hodnota — nelze určit velikost obdélníku'), zero: t('Zero value — no rectangle area', 'Nulová hodnota — nulová plocha obdélníku') })[reason];
    const safeColor = (value, fallback) => /^(?:#[\da-f]{3,8}|[a-z]+|rgba?\([\d\s.,%]+\)|hsla?\([\d\s.,%deg]+\))$/i.test(String(value || '')) ? value : fallback;
    const ink = color => {
      const match = /^#([\da-f]{3}|[\da-f]{6})$/i.exec(color);
      if (!match) return '#171918';
      const hex = match[1].length === 3 ? [...match[1]].map(char => char + char).join('') : match[1];
      const channels = [0, 2, 4].map(offset => parseInt(hex.slice(offset, offset + 2), 16) / 255).map(value => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4);
      return .2126 * channels[0] + .7152 * channels[1] + .0722 * channels[2] > .32 ? '#171918' : '#faf7ef';
    };
    const selected = row => row.raw.selected === true || spec.selectedLabel !== undefined && String(spec.selectedLabel) === row.label;
    const areaNote = spec.areaNote || (layout.unsized.length ? t('Area shows each positive value’s share of the positive total. Zero, negative and missing values cannot be sized and remain listed below.', 'Plocha odpovídá podílu kladné hodnoty na součtu kladných hodnot. Nulové, záporné a chybějící hodnoty nelze znázornit plochou; zůstávají vypsány níže.') : t('Rectangle area shows each value’s share of the positive total. Every value is also available to keyboard users and in the data table.', 'Plocha obdélníku odpovídá podílu hodnoty na součtu kladných hodnot. Všechny hodnoty jsou dostupné také z klávesnice a v datové tabulce.'));
    const chartLabel = spec.title || field.label || t('Treemap', 'Plošný přehled');
    const allPoints = [...layout.tiles, ...layout.unsized];
    const firstIndex = allPoints[0]?.index;
    host.classList.add('psd-shared-plot'); host.dataset.chartComponent = 'treemap'; host.__psdChartAccessor = data.accessor;
    host.removeAttribute('data-zoomable');
    host.innerHTML = `<div class="psd-treemap-caption"><span>${escape(spec.unit || field.label || '')}</span><span>${escape(t('Select a tile to investigate', 'Vyberte plochu pro podrobnosti'))}</span></div><div class="psd-treemap-frame" style="height:${height}px" role="group" aria-label="${escape(chartLabel)}">${layout.tiles.map(tile => {
      const row = tile.row, color = safeColor(spec.rowColor?.(row.raw, field) || row.raw.color, treemapPalette[tile.index % treemapPalette.length]);
      const compact = tile.width < 105 || tile.height < 75, tiny = tile.width < 54 || tile.height < 39;
      const description = `${row.label}. ${field.label || ''}: ${format(tile.value, row)}. ${percent(tile.share)} ${t('of the positive total', 'ze součtu kladných hodnot')}.${row.raw.detail ? ` ${row.raw.detail}` : ''}`;
      return `<button type="button" class="psd-treemap-tile${compact ? ' is-compact' : ''}${tiny ? ' is-tiny' : ''}" data-point="${tile.index}" data-treemap-area="${tile.share}" tabindex="${tile.index === firstIndex ? 0 : -1}" aria-label="${escape(description)}" aria-pressed="${selected(row)}" style="left:${tile.x / width * 100}%;top:${tile.y / height * 100}%;width:${tile.width / width * 100}%;height:${tile.height / height * 100}%;--treemap-color:${escape(color)};--treemap-ink:${ink(color)};--treemap-value-size:${Math.max(14,Math.min(26,(tile.width-26)/7.8))}px"><span class="psd-treemap-label">${escape(row.label)}</span><strong class="psd-treemap-value">${escape(tileFormat(tile.value, row))}</strong>${!compact && row.raw.detail ? `<span class="psd-treemap-detail">${escape(row.raw.detail)}</span>` : ''}<span class="psd-treemap-share">${escape(percent(tile.share))}</span></button>`;
    }).join('')}${!layout.tiles.length ? `<p class="psd-chart-empty">${escape(spec.emptyLabel || t('No positive values can be represented by area.', 'Žádnou kladnou hodnotu nelze znázornit plochou.'))}</p>` : ''}</div><p class="psd-treemap-note">${escape(areaNote)}</p>${layout.unsized.length ? `<div class="psd-treemap-unsized"><h4>${escape(spec.unsizedTitle || t('Values without an area', 'Hodnoty bez plošného zobrazení'))}</h4><ul>${layout.unsized.map(item => `<li><button type="button" data-point="${item.index}" tabindex="${item.index === firstIndex ? 0 : -1}" aria-pressed="${selected(item.row)}"><span><strong>${escape(item.row.label)}</strong><small>${escape(reasonText(item.reason))}</small></span><b>${escape(format(item.value, item.row))}</b></button></li>`).join('')}</ul></div>` : ''}<div class="psd-plot-inspection"><div class="psd-plot-tooltip psd-treemap-tooltip" role="status" aria-live="polite" hidden></div></div>`;
    const tooltip = host.querySelector('.psd-plot-tooltip');
    let pinned = null;
    function hide() { tooltip.hidden = true; spec.onInspect?.(null); }
    function show(hit) {
      const index = Number(hit.dataset.point), row = data.rows[index]; if (!row) return;
      const tile = layout.tiles.find(item => item.index === index), excluded = layout.unsized.find(item => item.index === index);
      tooltip.innerHTML = `<strong>${escape(row.label)}</strong><p>${escape(field.label || '')}: <b>${escape(format(row.values[0], row))}</b></p><p>${escape(tile ? `${percent(tile.share)} ${t('of the positive total', 'ze součtu kladných hodnot')}` : reasonText(excluded.reason))}</p>${row.raw.detail ? `<p>${escape(row.raw.detail)}</p>` : ''}`;
      tooltip.hidden = false;
      spec.onInspect?.(row.raw);
    }
    const hitFor = event => event.target.closest?.('[data-point]');
    function activate(hit) {
      const index = Number(hit.dataset.point);
      pinned = pinned === index ? null : index;
      if (pinned === null) hide(); else show(hit);
      for (const button of host.querySelectorAll('[data-point]')) button.setAttribute('aria-pressed', String(Number(button.dataset.point) === index));
      spec.onSelect?.(data.rows[index].raw);
    }
    on(host, 'pointermove', event => { const hit = hitFor(event); if (hit && pinned === null && event.pointerType !== 'touch') show(hit, event); });
    on(host, 'pointerleave', () => { if (pinned === null && !host.contains(document.activeElement)) hide(); });
    on(host, 'focusin', event => { const hit = hitFor(event); if (hit) show(hit); });
    on(host, 'focusout', event => { if (!host.contains(event.relatedTarget)) { pinned = null; hide(); } });
    on(host, 'click', event => { const hit = hitFor(event); if (hit) activate(hit, event); });
    on(document, 'pointerdown', event => { if (!host.contains(event.target)) { pinned = null; hide(); } });
    on(host, 'keydown', event => {
      if (event.key === 'Escape') { pinned = null; hide(); return; }
      const hit = hitFor(event); if (!hit) return;
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); activate(hit); return; }
      if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault(); const buttons = [...host.querySelectorAll('[data-point]')], index = buttons.indexOf(hit);
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? buttons.length - 1 : Math.max(0, Math.min(buttons.length - 1, index + (['ArrowLeft', 'ArrowUp'].includes(event.key) ? -1 : 1)));
      hit.tabIndex = -1; buttons[next].tabIndex = 0; buttons[next].focus();
    });
    const resize = new ResizeObserver(() => { if (Math.abs(Math.max(200, host.clientWidth - 8) - width) > 1) renderTreemap(host, spec); });
    resize.observe(host);
    host.__psdChartCleanup = () => { abort.abort(); resize.disconnect(); };
    if (focused !== undefined) { const hit = host.querySelector(`[data-point="${focused}"]`); if (hit) { host.querySelector('[tabindex="0"]')?.setAttribute('tabindex', '-1'); hit.tabIndex = 0; hit.focus(); } }
    return { data, layout, accessor: data.accessor, destroy: () => host.__psdChartCleanup?.() };
  }

  // Schematic, directed relationships. Equal path widths deliberately encode no money values.
  function circuitLayout(spec) {
    const width=1120,height=720,nodeWidth=184,nodeHeight=100;
    const nodes=(spec.nodes||[]).map(n=>({...n,x:150+96*n.column,y:78+72*n.row}));
    const indexed=new Map(nodes.map(n=>[n.id,n]));
    if(indexed.size!==nodes.length||nodes.some(n=>!Number.isFinite(n.x)||!Number.isFinite(n.y)))throw new Error('Invalid circuit nodes');
    const edges=(spec.edges||[]).map(edge=>{
      const a=indexed.get(edge.from),b=indexed.get(edge.to);
      if(!a||!b)throw new Error('Unknown circuit endpoint');
      let p,c1,c2,q;
      const lane=edge.lane||1;
      if(a===b){p=[a.x-35,a.y-nodeHeight/2];q=[a.x+35,a.y-nodeHeight/2];c1=[a.x-110,a.y-190];c2=[a.x+110,a.y-190];}
      else if(Math.abs(b.x-a.x)>Math.abs(b.y-a.y)*1.3){
        const sign=Math.sign(b.x-a.x),sweep=lane*sign,bend=Math.max(45,Math.abs(b.x-a.x)*.3);
        p=[a.x+sign*nodeWidth/2,a.y+sweep*10];q=[b.x-sign*(nodeWidth/2+5),b.y+sweep*10];
        c1=[p[0]+sign*bend,p[1]+sweep*52];c2=[q[0]-sign*bend,q[1]+sweep*52];
      }else{
        const sign=Math.sign(b.y-a.y)||1,sweep=lane*sign,bend=Math.max(45,Math.abs(b.y-a.y)*.35);
        p=[a.x+sweep*24,a.y+sign*nodeHeight/2];q=[b.x+sweep*24,b.y-sign*(nodeHeight/2+5)];
        c1=[p[0]+sweep*40,p[1]+sign*bend];c2=[q[0]+sweep*40,q[1]-sign*bend];
      }
      const midpoint=[0,1].map(axis=>(p[axis]+3*c1[axis]+3*c2[axis]+q[axis])/8+(Number(edge.labelOffset?.[axis])||0));
      return {...edge,path:`M${p} C${c1} ${c2} ${q}`,midpoint};
    });
    return {width,height,nodeWidth,nodeHeight,nodes,edges};
  }
  function renderCircuit(host,spec){
    const focused=host.contains(document.activeElement)?document.activeElement.dataset?.circuitId:null;
    host.__psdChartCleanup?.();
    const layout=circuitLayout(spec),{width,height,nodeWidth,nodeHeight,nodes,edges}=layout;
    const abort=new AbortController(),on=(target,name,fn)=>target.addEventListener(name,fn,{signal:abort.signal});
    const columns=spec.tableColumns||[],accessor=Object.freeze({columns,rows:()=>spec.rows||[]});
    const uid='circuit-'+(++chartID);
    const color=value=>/^#[0-9a-f]{6}$/i.test(value||'')?value:'#a8b63f';
    host.classList.add('psd-circuit');host.dataset.chartComponent='circuit';host.__psdChartAccessor=accessor;
    const lines=text=>String(text||'').split('\n');
    const caption=value=>String(value||'').replace(/(.{1,26})(?:\s+|$)/g,'$1\n').trim();
    const text=(value,x,y,klass)=>lines(value).map((line,i)=>`<text x="${x}" y="${y+i*16}" class="${klass}">${escape(line)}</text>`).join('');
    host.innerHTML=`<div class="psd-circuit-scroll"><svg viewBox="0 0 ${width} ${height}" role="group" aria-label="${escape(spec.title||'Economic relationships')}"><defs><pattern id="${uid}-grid" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".6" fill="currentColor" opacity=".15"/></pattern>${edges.map((e,i)=>`<marker id="${uid}-${i}" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto" markerUnits="userSpaceOnUse"><path d="M0,0 L6,3 L0,6" fill="${color(e.color)}"/></marker>`).join('')}</defs><rect width="1120" height="720" fill="url(#${uid}-grid)"/><rect x="24" y="24" width="808" height="664" rx="18" class="psd-circuit-boundary"/>${text(spec.boundaryLabel||'',46,52,'psd-circuit-boundary-label')}${text(spec.outsideLabel||'',892,52,'psd-circuit-boundary-label')}<line x1="853" x2="853" y1="70" y2="672" class="psd-circuit-border"/>${edges.map((e,i)=>`<g class="psd-circuit-edge${e.active===false?' is-muted':''}${e.selected?' is-selected':''}" tabindex="0" role="button" aria-pressed="${Boolean(e.selected)}" aria-label="${escape(e.label)}" data-circuit-id="${escape(e.id)}" data-circuit-kind="edge" style="--circuit-color:${color(e.color)}"><path class="psd-circuit-hit" d="${e.path}"/><path class="psd-circuit-line" d="${e.path}" marker-end="url(#${uid}-${i})"/>${e.active!==false&&(e.major||e.selected)?[0,1].map(j=>`<circle r="2.2" class="psd-circuit-particle"><animateMotion path="${e.path}" dur="${5.5+i*.08}s" begin="${-j*2.75}s" repeatCount="indefinite"/></circle>`).join(''):''}<g class="psd-circuit-edge-label${e.active!==false&&(e.major||e.selected)?' is-shown':''}" transform="translate(${e.midpoint[0]},${e.midpoint[1]})"><rect x="${-Math.min(105,e.label.length*3.2+10)}" y="-11" width="${Math.min(210,e.label.length*6.4+20)}" height="22" rx="11"/><text text-anchor="middle" y="4">${escape(e.label)}</text></g></g>`).join('')}${nodes.map((n,i)=>`<g class="psd-circuit-node${n.active===false?' is-muted':''}${n.selected?' is-selected':''}${n.id==='world'?' is-external':''}" transform="translate(${n.x-nodeWidth/2},${n.y-nodeHeight/2})" tabindex="0" role="button" aria-pressed="${Boolean(n.selected)}" aria-label="${escape(n.label+'. '+(n.caption||''))}" data-circuit-id="${escape(n.id)}" data-circuit-kind="node"><rect width="${nodeWidth}" height="${nodeHeight}" rx="7"/><text x="16" y="22" class="psd-circuit-code">${escape(n.code||String(i+1).padStart(2,'0'))}</text><circle cx="${nodeWidth-18}" cy="19" r="3" class="psd-circuit-dot"/>${text(n.label,16,49,'psd-circuit-name')}${text(caption(n.caption),16,72,'psd-circuit-caption')}</g>`).join('')}</svg></div>`;
    const svg=host.querySelector('svg'),reduced=window.matchMedia('(prefers-reduced-motion: reduce)');let playing=spec.playing!==false,visible=true;
    const sync=()=>{const run=playing&&!reduced.matches&&!document.hidden&&visible;host.dataset.flowMotion=run?'playing':'paused';if(run)svg.unpauseAnimations?.();else svg.pauseAnimations?.();};
    const activate=target=>spec.onSelect?.(target.dataset.circuitKind,target.dataset.circuitId);
    on(host,'click',event=>{const target=event.target.closest?.('[data-circuit-id]');if(target)activate(target);});
    on(host,'keydown',event=>{
      if(event.key==='Escape'){spec.onClear?.();return;}
      const target=event.target.closest?.('[data-circuit-id]');if(!target)return;
      if(['Enter',' '].includes(event.key)){event.preventDefault();activate(target);return;}
      if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(event.key))return;
      event.preventDefault();const all=[...host.querySelectorAll('[data-circuit-id]')],index=all.indexOf(target);
      const next=event.key==='Home'?0:event.key==='End'?all.length-1:(index+(['ArrowLeft','ArrowUp'].includes(event.key)?-1:1)+all.length)%all.length;all[next].focus();
    });
    on(document,'visibilitychange',sync);on(reduced,'change',sync);
    const intersection=typeof IntersectionObserver!=='undefined'?new IntersectionObserver(entries=>{visible=entries[0]?.isIntersecting!==false;sync();}):null;intersection?.observe(host);sync();
    host.__psdChartCleanup=()=>{abort.abort();intersection?.disconnect();svg.pauseAnimations?.();};
    if(focused)host.querySelector(`[data-circuit-id="${focused}"]`)?.focus();
    return {accessor,layout,destroy:host.__psdChartCleanup,setPlaying(value){playing=Boolean(value);sync();}};
  }

  const api = Object.freeze({ render, flowMap, mapPlayer, rankList, mapRings, mapAnchor, mapDegrees, flowRibbon, flowWidth, renderTreemap, choroplethBin, treemapLayout, circuitLayout, flowBandLayout, stagedFlowLayout, divergingLayout, unitBlocks, model, domain, palette, globe, labelPositions, rangeFromPixels, moveRange, timeX, mixProjection, renderRange });
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.PSDPlot = api;
})(typeof window === 'undefined' ? globalThis : window);
