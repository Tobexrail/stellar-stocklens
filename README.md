# Stellar StockLens — RWA Premium Radar + Soroban Gap Registry

*The tokenized-asset premium radar, rebuilt Stellar-native: it reads tokenized
real-world assets trading on Stellar, compares DEX price vs oracle NAV, ranks
the premium/discount gaps, and anchors each snapshot in a Soroban contract so
the signal is verifiable on-chain.*

Built for **Stellar Hacks: Full Orbit** (DoraHacks, $10,000 in XLM, submissions
14–29 Dec 2026, deadline **29 Dec 2026 20:00 UTC / 21:00 WAT**). Work in this
repo was done during the hackathon period; the StockLens concept was previously
built for Base/Solana (prior art, cited for transparency — this is a fresh
Stellar-native implementation, not a copy).

## Status (15 Dec 2026 — deployed on testnet ✅)
- ✅ Live reads proven: Horizon DEX order books (mainnet, read-only),
  RedStone SEP-40 NAV (mainnet, simulate-only), Reflector SEP-40 (testnet).
- ✅ Universe locked to assets with a verified canonical issuer + oracle feed;
  thin/no-book rows are labelled, never fabricated.
- ✅ Soroban `gap-registry` **deployed on Stellar testnet**:
  `CCYMAO5GRWGIFVBLSLBAD3L2TZJFLZ532DEMSUATDWZ5YARKILCXZWFJ`
  ([explorer](https://stellar.expert/explorer/testnet/contract/CCYMAO5GRWGIFVBLSLBAD3L2TZJFLZ532DEMSUATDWZ5YARKILCXZWFJ)),
  `cargo test` passing (soroban-sdk 30). First 4 tradeable snapshots anchored
  15 Dec 2026 (USDY −0.411%, TESOURO −0.104%, CETES +0.099%, USTRY +0.001%),
  e.g. USDY tx `a0e79beae95253aba97c5042e135e3f31e17b65345d129d4fcedc61e196e96c7`.
- ✅ Web radar in `public/` (snapshot data + anchored tx links).
- 🚧 Demo video next. No mainnet funds, no trading, not financial advice.

## Run the spike (judges: clone and run)
```bash
npm install
npm run spike     # live reads, no keys needed
npm run snapshot  # refresh public/data.json
python3 -m http.server --directory public  # view the radar
# anchor fresh snapshots to testnet (needs keeper secret, testnet only):
GAP_REGISTRY_ID=CCYMAO5GRWGIFVBLSLBAD3L2TZJFLZ532DEMSUATDWZ5YARKILCXZWFJ npm run anchor
# contract tests (Rust + stellar-cli):
cd contracts/gap-registry && cargo test && stellar contract build
```
Prints Horizon ledgers, per-asset DEX mid vs RedStone NAV + gap %, and
Reflector testnet XLM/BTC prices. No keys or env vars needed (read-only).

## How it works
1. **Radar core** (`lib/radar-core.mjs`) — Horizon `/order_book` vs USDC for
   DEX mid; RedStone SEP-40 `lastprice(Stellar(SAC))` for NAV; gap =
   (DEX − NAV)/NAV; stale-NAV (>30h) and thin-book floors; headline only
   from tradeable rows.
2. **Universe** (`lib/universe.mjs`) — CETES, USTRY, TESOURO, GILTS, KTB,
   EUROB (Etherfuse) + USDY (Ondo). Asset codes are not unique on Stellar —
   only canonical issuers (issuer stellar.toml) are used; lookalikes excluded.
3. **Gap registry** (`contracts/gap-registry/`, Rust/Soroban, testnet) —
   `record_snapshot / latest / history`, threshold `gap_alert` event, and an
   in-contract SEP-40 oracle read (Reflector testnet) to prove composition.

## Data sources (honest labels)
- DEX price: Stellar Classic DEX via Horizon mainnet (read-only).
- NAV: RedStone SEP-40 mainnet oracle `CBMGLKUQZVSAIL5CPDDAWSUY7MAKXISHMOZEVLMBUWBMFGHRJSR4WYRF` (simulate-only).
- Testnet oracle proof: Reflector CEX/DEX `CCYOZJCOPG34LLQQ7N24YXBM7LL62R7ONMZ3G6WZAAYPB5OYKOMJRN63`.
- Contract deployment target: Stellar **testnet** only.
