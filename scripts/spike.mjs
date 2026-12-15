// Spike: prove every live read the radar needs. Read-only, no keys, no spend.
// 1) Horizon mainnet+testnet root  2) Horizon DEX books vs USDC
// 3) RedStone SEP-40 mainnet NAV (simulate)  4) Reflector SEP-40 testnet
import { radar, simulateRead, otherAsset } from '../lib/radar-core.mjs';
import { ORACLES, ENDPOINTS } from '../lib/universe.mjs';
import * as StellarSdk from '@stellar/stellar-sdk';

const fmt = (n, d=6) => n == null ? '—' : Number(n).toFixed(d);
for (const [name, url] of [['horizon-mainnet', ENDPOINTS.horizonMainnet], ['horizon-testnet', ENDPOINTS.horizonTestnet]]) {
  const d = await (await fetch(url + '/')).json();
  console.log(`${name}: ledger=${d.history_latest_ledger} core=${d.core_version} passphrase="${d.network_passphrase}"`);
}
console.log('\nRadar (DEX mid vs RedStone NAV, mainnet read-only):');
for (const r of await radar()) {
  if (r.error) { console.log(`${r.code}: ERROR ${r.error}`); continue; }
  console.log(`${r.code.padEnd(8)} bid=${fmt(r.bestBid)} ask=${fmt(r.bestAsk)} mid=${fmt(r.mid)} nav=${fmt(r.nav)} gap=${r.gapPct==null?'—':r.gapPct.toFixed(3)+'%'} navTs=${r.navTs?new Date(r.navTs*1000).toISOString():'—'} book$=${r.bookUsd.toFixed(0)} stale=${r.stale} tradeable=${r.tradeable} sac=${r.sac}`);
}
console.log('\nReflector testnet SEP-40 (composition proof for gap-registry):');
const dec = await simulateRead(ENDPOINTS.rpcTestnet, StellarSdk.Networks.TESTNET, ORACLES.reflectorCexDexTestnet, 'decimals');
for (const sym of ['XLM', 'BTC']) {
  const pd = await simulateRead(ENDPOINTS.rpcTestnet, StellarSdk.Networks.TESTNET, ORACLES.reflectorCexDexTestnet, 'lastprice', [otherAsset(sym)]);
  console.log(`${sym}: price=${Number(pd.price)/10**Number(dec)} ts=${new Date(Number(pd.timestamp)*1000).toISOString()} decimals=${dec}`);
}
