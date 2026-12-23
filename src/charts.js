import { fa, categoryNames, categoryColors } from './data.js';

function smoothPath(points) {
  return points.map((point, index) => {
    if (!index) return `M${point[0]},${point[1]}`;
    const previous = points[index - 1];
    const before = points[index - 2] || previous;
    const after = points[index + 1] || point;
    return `C${previous[0] + (point[0] - before[0]) / 6},${previous[1] + (point[1] - before[1]) / 6} ${point[0] - (after[0] - previous[0]) / 6},${point[1] - (after[1] - previous[1]) / 6} ${point[0]},${point[1]}`;
  }).join(' ');
}

export function trendChart(total, budget, mode = 'monthly', period = 0) {
  const monthSets = [['مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی'], ['تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر'], ['خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان']];
  const actualSets = [[2360, 2890, 2640, 3410, 3210, total / 1e6], [2180, 2360, 2890, 2640, 3410, total / 1e6], [2520, 2180, 2360, 2890, 2640, total / 1e6]];
  const budgetSets = [[2500, 2750, 2950, 3750, 3600, budget / 1e6], [2400, 2500, 2750, 2950, 3750, budget / 1e6], [2750, 2400, 2500, 2750, 2950, budget / 1e6]];
  const weekly = mode === 'weekly';
  const actual = weekly ? [.18, .28, .23, .31].map(share => total * share / 1e6) : actualSets[period];
  const planned = weekly ? [.23, .27, .24, .26].map(share => budget * share / 1e6) : budgetSets[period];
  const labels = weekly ? ['هفته اول', 'هفته دوم', 'هفته سوم', 'هفته چهارم'] : monthSets[period];
  const maximum = Math.ceil(Math.max(...actual, ...planned, 1) / (weekly ? 500 : 1000)) * (weekly ? 500 : 1000);
  const left = 27, right = 570, top = 23, bottom = 187;
  const coordinates = values => values.map((value, index) => [left + index * (right - left) / (values.length - 1), bottom - value / maximum * (bottom - top)]);
  const points = coordinates(actual), plannedPoints = coordinates(planned);
  const path = smoothPath(points);
  return `<svg class="trend-chart" viewBox="0 0 630 225" role="img" aria-label="نمودار مقایسه هزینه واقعی و بودجه ${weekly ? 'هفتگی' : 'ماهانه'}؛ آخرین هزینه ${fa(total / 1e6)} میلیون تومان" direction="ltr">
    <defs><linearGradient id="area-gradient" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#4f9e76" stop-opacity=".17"/><stop offset="100%" stop-color="#7bb493" stop-opacity=".015"/></linearGradient></defs>
    ${Array.from({ length: 5 }, (_, index) => { const position = top + index * (bottom - top) / 4; return `<line class="chart-grid" x1="${left}" x2="${right}" y1="${position}" y2="${position}"/><text x="622" y="${position + 4}" text-anchor="end">${fa(maximum * (4 - index) / 4)}</text>`; }).join('')}
    <path d="${path} L${right},${bottom} L${left},${bottom} Z" fill="url(#area-gradient)"/>
    <path d="${smoothPath(plannedPoints)}" fill="none" stroke="#c7d6cc" stroke-width="2" stroke-dasharray="5 6"/>
    <path d="${path}" fill="none" stroke="#368c66" stroke-width="2.7" stroke-linecap="round"/>
    ${points.map((point, index) => `<g class="chart-dot" tabindex="0" aria-label="${labels[index]}، ${fa(Math.round(actual[index]))} میلیون تومان"><circle class="chart-hit" cx="${point[0]}" cy="${point[1]}" r="18"/><circle class="point" cx="${point[0]}" cy="${point[1]}" r="3.5" fill="#fff" stroke="#368c66" stroke-width="2"/><g class="svg-tooltip"><rect x="${Math.max(1, point[0] - 53)}" y="${Math.max(0, point[1] - 39)}" width="97" height="26" rx="6" fill="#285b41"/><text x="${Math.max(1, point[0] - 53) + 48}" y="${Math.max(0, point[1] - 39) + 17}" text-anchor="middle" style="fill:#fff;font-size:9px">${fa(Math.round(actual[index]))} میلیون</text></g></g>`).join('')}
    ${labels.map((label, index) => `<text x="${points[index][0]}" y="215" text-anchor="middle">${label}</text>`).join('')}
  </svg>`;
}

export function donutChart(totals) {
  const total = Object.values(totals).reduce((sum, amount) => sum + amount, 0);
  const circumference = 2 * Math.PI * 56;
  let offset = 0;
  const segments = Object.keys(categoryNames).map(type => {
    const length = total ? totals[type] / total * circumference : 0;
    const segment = `<circle class="donut-segment" cx="80" cy="80" r="56" stroke="${categoryColors[type]}" stroke-dasharray="${Math.max(0, length - 3)} ${circumference - Math.max(0, length - 3)}" stroke-dashoffset="${-offset}" data-action="cost-filter" data-type="${type}"><title>${categoryNames[type]}: ${fa(total ? totals[type] / total * 100 : 0)} درصد</title></circle>`;
    offset += length;
    return segment;
  }).join('');
  return `<div class="donut-body"><div class="donut"><svg viewBox="0 0 160 160" role="img" aria-label="ترکیب هزینه‌های تولید"><circle class="donut-track" cx="80" cy="80" r="56"/>${segments}</svg><div class="donut-center"><span class="donut-total">${fa(Number((total / 1e9).toFixed(2)))}</span><span class="donut-unit">میلیارد تومان</span></div></div><div class="donut-legend">${Object.keys(categoryNames).map(type => `<button class="donut-legend-row" data-action="cost-filter" data-type="${type}"><i class="legend-swatch" style="background:${categoryColors[type]}"></i><span>${categoryNames[type]}</span><span class="amount">${fa(Math.round(totals[type] / 1e6))} <small class="muted">میلیون</small></span><span class="percent">${fa(Math.round(total ? totals[type] / total * 100 : 0))}٪</span></button>`).join('')}</div></div>`;
}

export const factoryArt = `<svg class="welcome-art" viewBox="0 0 280 160" fill="none" aria-hidden="true"><ellipse cx="146" cy="142" rx="111" ry="15" fill="#dceadf"/><path d="m47 115 74-42 108 48-73 39Z" fill="#d1e3d5"/><path d="m47 115 109 45v-9L47 106Z" fill="#c1d9c7"/><path d="m156 151 73-39v9l-73 39Z" fill="#b7d3bd"/><path d="m74 103 26-15 26 12-26 15Z" fill="#f8fcf8"/><path d="m74 103 26 12v25l-26-12Z" fill="#91b89d"/><path d="m100 115 26-15v25l-26 15Z" fill="#b2cdb8"/><path d="m113 74 26-15 26 12-26 15Z" fill="#fbfdf9"/><path d="m113 74 26 12v68l-26-12Z" fill="#72a783"/><path d="m139 86 26-15v68l-26 15Z" fill="#94bb9f"/><path d="m152 45 26-15 26 12-26 15Z" fill="#f8fcf7"/><path d="m152 45 26 12v88l-26-12Z" fill="#4b8c63"/><path d="m178 57 26-15v88l-26 15Z" fill="#73a583"/><path d="m80 73 28-14 25-24 31 1 30-25" stroke="#7aa185" stroke-width="2" stroke-linecap="round" stroke-dasharray="4 4"/><path d="m187 10 9-2-1 9" stroke="#7aa185" stroke-width="2" stroke-linecap="round"/><g transform="translate(36 38) rotate(-8)"><rect width="58" height="65" rx="8" fill="#fff" stroke="#d7e5da"/><rect x="10" y="12" width="28" height="3" rx="1.5" fill="#d1e1d4"/><rect x="10" y="21" width="37" height="3" rx="1.5" fill="#e3ece3"/><rect x="11" y="43" width="7" height="11" rx="2" fill="#b7d3bd"/><rect x="23" y="36" width="7" height="18" rx="2" fill="#87b193"/><rect x="35" y="30" width="7" height="24" rx="2" fill="#508e64"/></g><circle cx="221" cy="80" r="20" fill="#f9fcf7" stroke="#d2e2d5"/><path d="m211 78 5-5h10l5 5-10 13Z" stroke="#7aa787" stroke-width="1.4"/><path d="M211 78h20m-15-5 5 18 5-18" stroke="#7aa787" stroke-width="1.2"/><circle cx="225" cy="24" r="3" fill="#bad2bf"/><path d="M245 108v10m-5-5h10M19 95v7m-3.5-3.5h7" stroke="#a0c1a8" stroke-width="1.5"/></svg>`;
