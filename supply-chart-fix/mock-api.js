const http = require('http')
const DAY = 86400
const t0 = Math.floor(Date.now() / 1000) - 30 * DAY
const mk = (n, f) => Array.from({length: n}, (_, i) => ({ts: t0 + i * DAY, payments: 1, payments_amount: 1e7, trades: 0, ...f(i)}))
const scenarios = {
  OKAY: () => mk(5, i => ({supply: 1e9 + i * 1e7, trustlines: [10, 1, 10 + i]})),
  EMPTYH: () => [],
  NOTRUST: () => mk(5, i => ({supply: 1e9 + i})),
  NOSUPPLY: () => mk(5, i => ({trustlines: [10, 1, 10 + i]})),
  STRSUPPLY: () => mk(5, i => ({supply: String(1e9 + i), trustlines: [10, 1, 10 + i]})),
  ZEROTS: () => mk(5, i => ({supply: 1e9, trustlines: [1, 1, 1]})).map(d => ({...d, ts: 0})),
  ARBADGE: () => mk(5, i => ({supply: 1e9 + i, trustlines: [10, 1, 10 + i]}))
}
http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Headers', '*')
  if (req.method === 'OPTIONS') { res.writeHead(204); return res.end() }
  if (/\/asset\/meta\?/.test(req.url)) {
    const names = [...new URL(req.url, 'http://x').searchParams.getAll('asset[]')]
    return res.end(JSON.stringify({_embedded: {records: names.map(name => ({name, domain: 'example.com', toml_info: {decimals: 7, name: 'Mock', code: name.split('-')[0]}}))}}))
  }
  const m = /\/asset\/([A-Z0-9]+)-[A-Z0-9]+\/stats-history/.exec(req.url)
  console.log(req.method, req.url)
  res.setHeader('Content-Type', 'application/json')
  if (m && scenarios[m[1]]) { return res.end(JSON.stringify(scenarios[m[1]]())) }
  const a = /\/asset\/([A-Z0-9]+-[A-Z0-9]+)$/.exec(req.url)
  if (a) return res.end(JSON.stringify({asset: a[1], supply: 1e10, trustlines: [10, 1, 10], payments: 5, trades: 0, payments_amount: 1e8, traded_amount: 0, volume: 0, volume7d: 0, price: 0, created: t0, price7d: []}))
  res.writeHead(404); res.end(JSON.stringify({error: 'not found', status: 404}))
}).listen(9100, () => console.log('mock up'))
