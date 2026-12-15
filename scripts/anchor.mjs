// Anchor tradeable radar snapshots into gap-registry on Stellar TESTNET.
// Keeper secret: env KEEPER_SECRET or .keeper-secret (gitignored, testnet only).
// Contract: env GAP_REGISTRY_ID or public/data.json contract.id
import * as StellarSdk from '@stellar/stellar-sdk';
import { radar } from '../lib/radar-core.mjs';
import { readFileSync, existsSync, writeFileSync } from 'node:fs';
const { Keypair, Contract, TransactionBuilder, Networks, nativeToScVal, rpc } = StellarSdk;
const secret = process.env.KEEPER_SECRET || readFileSync(new URL('../.keeper-secret', import.meta.url), 'utf8').trim();
const kp = Keypair.fromSecret(secret);
let contractId = process.env.GAP_REGISTRY_ID;
const dataUrl = new URL('../public/data.json', import.meta.url);
let data = existsSync(dataUrl) ? JSON.parse(readFileSync(dataUrl)) : {};
contractId ||= data.contract?.id;
if (!contractId) throw new Error('no GAP_REGISTRY_ID');
const server = new rpc.Server('https://soroban-testnet.stellar.org');
const rows = (await radar()).filter(r => r.tradeable);
console.log(`keeper=${kp.publicKey()} contract=${contractId} anchoring=${rows.map(r=>r.code).join(',')}`);
const txs = [];
for (const r of rows) {
  const account = await server.getAccount(kp.publicKey());
  const scale = (n) => BigInt(Math.round(n * 1e7));
  let tx = new TransactionBuilder(account, { fee: '100000', networkPassphrase: Networks.TESTNET })
    .addOperation(new Contract(contractId).call('record_snapshot',
      nativeToScVal(r.code, { type: 'symbol' }),
      nativeToScVal(scale(r.mid), { type: 'i128' }),
      nativeToScVal(scale(r.nav), { type: 'i128' }),
      nativeToScVal(Math.round(r.gapPct * 100), { type: 'i32' }),
      nativeToScVal(BigInt(Math.floor(Date.now()/1000)), { type: 'u64' })))
    .setTimeout(60).build();
  tx = await server.prepareTransaction(tx);
  tx.sign(kp);
  const sent = await server.sendTransaction(tx);
  if (sent.status === 'ERROR') throw new Error(`${r.code} send ERROR ${JSON.stringify(sent.errorResult)}`);
  let res;
  for (let i = 0; i < 30; i++) { await new Promise(s=>setTimeout(s,2000)); res = await server.getTransaction(sent.hash);
    if (res.status !== 'NOT_FOUND') break; }
  console.log(`${r.code} gap=${r.gapPct.toFixed(3)}% tx=${sent.hash} status=${res?.status}`);
  if (res?.status !== 'SUCCESS') throw new Error(`${r.code} tx not SUCCESS: ${res?.status}`);
  txs.push({ code: r.code, gapPct: r.gapPct, hash: sent.hash, at: new Date().toISOString() });
}
data.contract = { ...(data.contract||{}), id: contractId, network: 'testnet',
  explorer: `https://stellar.expert/explorer/testnet/contract/${contractId}`,
  anchored: [...(data.contract?.anchored||[]), ...txs] };
writeFileSync(dataUrl, JSON.stringify(data, null, 2));
console.log('anchored', txs.length, 'snapshots; updated public/data.json');
