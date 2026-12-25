import fs from 'fs';
import { presimplify, simplify, quantile } from 'topojson-simplify';
import { feature } from 'topojson-client';
const topo = JSON.parse(fs.readFileSync('node_modules/world-atlas/countries-50m.json'));
const wc = JSON.parse(fs.readFileSync('node_modules/world-countries/countries.json'));
const region = {}; wc.forEach(c => { if (c.ccn3) region[+c.ccn3] = c.region; });
// Never highlighted: Russia (founder's decision) and countries under broad sanctions.
const NONE = new Set(['RUS', 'BLR', 'IRN', 'SYR', 'PRK', 'CUB']);
const ME = new Set(['ARE', 'QAT', 'SAU', 'KWT', 'BHR', 'OMN', 'YEM', 'IRQ', 'JOR', 'ISR', 'PSE', 'LBN']);
const q = +process.argv[2];
const s = simplify(presimplify(topo), quantile(presimplify(topo), q));
const fc = feature(s, s.objects.countries);
const r1 = (p) => [Math.round(p[0]*10)/10, Math.round(p[1]*10)/10];
const ring = (pts) => { const o = []; for (const p of pts.map(r1)) { const l = o[o.length-1]; if (!l || l[0]!==p[0] || l[1]!==p[1]) o.push(p); } return o; };
const round = (a) => Array.isArray(a[0][0]) ? a.map(round) : ring(a);
const clean = (t, c) => t === 'Polygon' ? (c[0].length >= 4 ? c.filter(r => r.length >= 4) : null)
  : c.map(p => clean('Polygon', p)).filter(Boolean);
const out = fc.features.filter(f => f.geometry).map(f => {
  const id = +f.id; let g = '';
  const c0 = wc.find((c) => +c.ccn3 === id), sub = c0 ? c0.subregion : '', cc = c0 ? c0.cca3 : '';
  if (NONE.has(cc)) g = '';
  else if (id === 840) g = 'us';
  else if (ME.has(cc)) g = 'me';
  else if (cc === 'MEX' || /South America|Central America|Caribbean/.test(sub)) g = 'la';
  else if (region[id] === 'Africa' || f.properties.name === 'W. Sahara' || f.properties.name === 'Somaliland') g = 'af';
  else if (region[id] === 'Asia' && sub !== 'Western Asia') g = 'as';
  else if (region[id] === 'Europe' || cc === 'GBR') g = 'eu';
  let c = clean(f.geometry.type, round(f.geometry.coordinates)); if (!c || !c.length) c = f.geometry.coordinates; return c && c.length ? { g, t: f.geometry.type, c } : null;
});
const out2 = out.filter(Boolean); out.length = 0; out.push(...out2);
const unt = fc.features.filter(f=>!f.geometry).length;
fs.writeFileSync('world.js', 'export default ' + JSON.stringify(out) + ';');
console.log('features', out.length, 'nogeom', unt, 'bytes', fs.statSync('world.js').size,
  'groups', ['af','us','la','as','me','eu'].map(g=>g+':'+out.filter(f=>f.g===g).length).join(' '));
