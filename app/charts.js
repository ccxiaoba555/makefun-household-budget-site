// Hand-drawn inline SVG charts for The Monthly Hearth.
// Every chart is built from the household's own numbers — no libraries,
// no network, just strings of SVG. Each function returns an SVG string
// that a page renderer drops into the page.

function esc(text) {
  return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;');
}

// Six-month income-vs-spending line chart with a savings area.
export function trendChart(series) {
  const W = 640;
  const H = 260;
  const padL = 44;
  const padB = 28;
  const padT = 14;
  const max = Math.max(...series.map((s) => Math.max(s.income, s.spent))) * 1.08;
  const x = (i) => padL + (i * (W - padL - 16)) / (series.length - 1);
  const y = (v) => padT + (H - padT - padB) * (1 - v / max);
  const line = (key) =>
    series.map((s, i) => (i === 0 ? 'M' : 'L') + x(i).toFixed(1) + ',' + y(s[key]).toFixed(1)).join(' ');
  const grid = [0.25, 0.5, 0.75, 1].map((f) => {
    const gy = padT + (H - padT - padB) * (1 - f);
    return (
      '<line x1="' + padL + '" y1="' + gy.toFixed(1) + '" x2="' + (W - 16) + '" y2="' + gy.toFixed(1) +
      '" stroke="#e5ddd0" stroke-width="1"/>' +
      '<text x="' + (padL - 6) + '" y="' + (gy + 4).toFixed(1) + '" text-anchor="end" font-size="11" fill="#7a6f63">$' +
      Math.round((max * f) / 1000) + 'k</text>'
    );
  }).join('');
  const dots = (key, color) =>
    series.map((s, i) =>
      '<circle cx="' + x(i).toFixed(1) + '" cy="' + y(s[key]).toFixed(1) + '" r="4" fill="' + color + '" stroke="#fffaf3" stroke-width="2"/>'
    ).join('');
  const labels = series.map((s, i) => {
    const anchor = i === 0 ? 'start' : i === series.length - 1 ? 'end' : 'middle';
    return '<text x="' + x(i).toFixed(1) + '" y="' + (H - 8) + '" text-anchor="' + anchor + '" font-size="11" fill="#7a6f63">' + esc(s.label) + '</text>';
  }).join('');
  return (
    '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Income versus spending over six months" class="chart-svg">' +
    grid +
    '<path d="' + line('income') + '" fill="none" stroke="#1f4d3a" stroke-width="3" stroke-linejoin="round"/>' +
    '<path d="' + line('spent') + '" fill="none" stroke="#c96f3f" stroke-width="3" stroke-linejoin="round"/>' +
    dots('income', '#1f4d3a') + dots('spent', '#c96f3f') + labels +
    '</svg>'
  );
}

// Donut of spending by category for one month (savings shown separately).
export function donutChart(slices) {
  const total = slices.reduce((s, x) => s + x.value, 0) || 1;
  const cx = 110;
  const cy = 110;
  const r = 82;
  const inner = 52;
  let angle = -Math.PI / 2;
  const paths = slices.map((s) => {
    const frac = s.value / total;
    const a0 = angle;
    const a1 = angle + frac * Math.PI * 2;
    angle = a1;
    const large = frac > 0.5 ? 1 : 0;
    const x0 = cx + r * Math.cos(a0);
    const y0 = cy + r * Math.sin(a0);
    const x1 = cx + r * Math.cos(a1);
    const y1 = cy + r * Math.sin(a1);
    const xi1 = cx + inner * Math.cos(a1);
    const yi1 = cy + inner * Math.sin(a1);
    const xi0 = cx + inner * Math.cos(a0);
    const yi0 = cy + inner * Math.sin(a0);
    return '<path d="M' + x0.toFixed(1) + ',' + y0.toFixed(1) + ' A' + r + ',' + r + ' 0 ' + large + ' 1 ' +
      x1.toFixed(1) + ',' + y1.toFixed(1) + ' L' + xi1.toFixed(1) + ',' + yi1.toFixed(1) +
      ' A' + inner + ',' + inner + ' 0 ' + large + ' 0 ' + xi0.toFixed(1) + ',' + yi0.toFixed(1) +
      ' Z" fill="' + s.color + '"><title>' + esc(s.name) + ': $' + s.value.toFixed(2) + '</title></path>';
  }).join('');
  return (
    '<svg viewBox="0 0 220 220" role="img" aria-label="Spending by category" class="donut-svg">' +
    paths +
    '<text x="110" y="104" text-anchor="middle" font-size="13" fill="#7a6f63">Spent</text>' +
    '<text x="110" y="126" text-anchor="middle" font-size="17" font-weight="700" fill="#2b2620">$' +
    Math.round(total).toLocaleString('en-US') + '</text>' +
    '</svg>'
  );
}

// Grouped bars: income vs spending for six months.
export function barsChart(series) {
  const W = 640;
  const H = 260;
  const padL = 44;
  const padB = 28;
  const padT = 14;
  const max = Math.max(...series.map((s) => Math.max(s.income, s.spent))) * 1.08;
  const slot = (W - padL - 16) / series.length;
  const barH = (v) => ((H - padT - padB) * v) / max;
  const bars = series.map((s, i) => {
    const bx = padL + i * slot + slot * 0.18;
    const bw = slot * 0.28;
    const yI = padT + (H - padT - padB) - barH(s.income);
    const yS = padT + (H - padT - padB) - barH(s.spent);
    return (
      '<rect x="' + bx.toFixed(1) + '" y="' + yI.toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + barH(s.income).toFixed(1) +
      '" rx="3" fill="#1f4d3a"><title>' + esc(s.label) + ' income $' + s.income.toFixed(2) + '</title></rect>' +
      '<rect x="' + (bx + bw + 4).toFixed(1) + '" y="' + yS.toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + barH(s.spent).toFixed(1) +
      '" rx="3" fill="#c96f3f"><title>' + esc(s.label) + ' spending $' + s.spent.toFixed(2) + '</title></rect>' +
      '<text x="' + (padL + i * slot + slot / 2).toFixed(1) + '" y="' + (H - 8) + '" text-anchor="middle" font-size="11" fill="#7a6f63">' + esc(s.label) + '</text>'
    );
  }).join('');
  const grid = [0.5, 1].map((f) => {
    const gy = padT + (H - padT - padB) * (1 - f);
    return '<line x1="' + padL + '" y1="' + gy.toFixed(1) + '" x2="' + (W - 16) + '" y2="' + gy.toFixed(1) + '" stroke="#e5ddd0"/>' +
      '<text x="' + (padL - 6) + '" y="' + (gy + 4).toFixed(1) + '" text-anchor="end" font-size="11" fill="#7a6f63">$' + Math.round((max * f) / 1000) + 'k</text>';
  }).join('');
  return (
    '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Income versus spending by month" class="chart-svg">' +
    grid + bars + '</svg>'
  );
}

// Thin savings-rate trend: one bar per month, percent of take-home saved.
export function savingsRateChart(series) {
  const W = 640;
  const H = 150;
  const padL = 44;
  const padB = 24;
  const padT = 12;
  const max = 30;
  const slot = (W - padL - 16) / series.length;
  const bars = series.map((s, i) => {
    const rate = s.income > 0 ? (s.saved / s.income) * 100 : 0;
    const h = ((H - padT - padB) * rate) / max;
    const bx = padL + i * slot + slot * 0.22;
    return (
      '<rect x="' + bx.toFixed(1) + '" y="' + (padT + (H - padT - padB) - h).toFixed(1) + '" width="' + (slot * 0.56).toFixed(1) +
      '" height="' + h.toFixed(1) + '" rx="3" fill="#2e6f4e"><title>' + esc(s.label) + ': ' + rate.toFixed(1) + '% saved</title></rect>' +
      '<text x="' + (bx + slot * 0.28).toFixed(1) + '" y="' + (padT + (H - padT - padB) - h - 5).toFixed(1) + '" text-anchor="middle" font-size="11" font-weight="700" fill="#2e6f4e">' + rate.toFixed(0) + '%</text>' +
      '<text x="' + (padL + i * slot + slot / 2).toFixed(1) + '" y="' + (H - 6) + '" text-anchor="middle" font-size="11" fill="#7a6f63">' + esc(s.label) + '</text>'
    );
  }).join('');
  return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Savings rate by month" class="chart-svg">' + bars + '</svg>';
}
