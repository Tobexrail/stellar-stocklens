import * as StellarSdk from '@stellar/stellar-sdk';
import { UNIVERSE, USDC, ORACLES, ENDPOINTS } from './universe.mjs';

const { Contract, TransactionBuilder, Networks, Account, Asset, nativeToScVal, scValToNative, rpc, xdr } = StellarSdk;
const SIM_SOURCE = 'GAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWHF';

export async function simulateRead(rpcUrl, passphrase, contractId, method, args = []) {
  const server = new rpc.Server(rpcUrl);
  const tx = new TransactionBuilder(new Account(SIM_SOURCE, '0'), { fee: '100', networkPassphrase: passphrase })
    .addOperation(new Contract(contractId).call(method, ...args)).setTimeout(30).build();
  const sim = await server.simulateTransaction(tx);
  if (rpc.Api.isSimulationError(sim)) throw new Error(sim.error);
  return scValToNative(sim.result.retval);
}
export const otherAsset = (s) => xdr.ScVal.scvVec([xdr.ScVal.scvSymbol('Other'), xdr.ScVal.scvSymbol(s)]);
export const stellarAsset = (a) => xdr.ScVal.scvVec([xdr.ScVal.scvSymbol('Stellar'), nativeToScVal(a, { type: 'address' })]);
export const sacId = (code, issuer) => new Asset(code, issuer).contractId(Networks.PUBLIC);

export async function horizonOrderBook(code, issuer) {
  const type = (c) => (c.length > 4 ? 'credit_alphanum12' : 'credit_alphanum4');
  const q = new URLSearchParams({
    selling_asset_type: type(code), selling_asset_code: code, selling_asset_issuer: issuer,
    buying_asset_type: type(USDC.code), buying_asset_code: USDC.code, buying_asset_issuer: USDC.issuer, limit: '5',
  });
  const r = await fetch(`${ENDPOINTS.horizonMainnet}/order_book?${q}`);
  if (!r.ok) throw new Error(`Horizon order_book ${code} HTTP ${r.status}`);
  const d = await r.json();
  const bestBid = d.bids?.[0] ? Number(d.bids[0].price) : null;
  const bestAsk = d.asks?.[0] ? Number(d.asks[0].price) : null;
  return { bestBid, bestAsk, mid: bestBid && bestAsk ? (bestBid + bestAsk) / 2 : null,
           bidDepth: (d.bids||[]).reduce((s,b)=>s+Number(b.amount),0),
           askDepth: (d.asks||[]).reduce((s,a)=>s+Number(a.amount),0) };
}

export async function redstoneNav(code, issuer) {
  const sac = sacId(code, issuer);
  const [decimals, pd] = await Promise.all([
    simulateRead(ENDPOINTS.rpcMainnet, Networks.PUBLIC, ORACLES.redstoneSep40Mainnet, 'decimals'),
    simulateRead(ENDPOINTS.rpcMainnet, Networks.PUBLIC, ORACLES.redstoneSep40Mainnet, 'lastprice', [stellarAsset(sac)]),
  ]);
  if (!pd) return { sac, nav: null, navTs: null, decimals };
  return { sac, nav: Number(pd.price) / 10 ** Number(decimals), navTs: Number(pd.timestamp), decimals: Number(decimals) };
}

export const gapPct = (dex, nav) => (dex && nav ? ((dex - nav) / nav) * 100 : null);
// Floors carried from StockLens: headline only from tradeable rows.
export const FLOORS = { minBookUsd: 1000, staleNavHours: 30 };
export function classify(row, nowSec = Math.floor(Date.now()/1000)) {
  const stale = row.navTs ? (nowSec - row.navTs) / 3600 > FLOORS.staleNavHours : true;
  const bookUsd = row.mid ? (row.bidDepth + row.askDepth) * row.mid : 0;
  return { stale, bookUsd, tradeable: !stale && bookUsd >= FLOORS.minBookUsd && row.gapPct != null };
}
export async function radar() {
  const rows = [];
  for (const a of UNIVERSE) {
    try {
      const [book, nav] = await Promise.all([horizonOrderBook(a.code, a.issuer), redstoneNav(a.code, a.issuer)]);
      const row = { ...a, ...book, ...nav, gapPct: gapPct(book.mid, nav.nav) };
      rows.push({ ...row, ...classify(row) });
    } catch (e) { rows.push({ ...a, error: String(e).slice(0, 200) }); }
  }
  return rows.sort((x, y) => Math.abs(y.gapPct ?? -1) - Math.abs(x.gapPct ?? -1));
}
