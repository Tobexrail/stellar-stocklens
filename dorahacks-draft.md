# Stellar StockLens — DoraHacks draft (Stellar Hacks: Full Orbit)

**Status: DRAFT — not submitted. Submit only on Tobex's go-ahead.**
Deadline: 29 Dec 2026 20:00 UTC / 21:00 WAT · $10,000 in XLM, top 10
Hackathon: https://dorahacks.io/hackathon/stellar-hacks-full-orbit

## Project name
Stellar StockLens — RWA Premium Radar + Soroban Gap Registry

## Tagline
See when tokenized real-world assets on Stellar trade above or below their
oracle NAV — ranked live, and anchored on-chain so every signal is verifiable.

## Links
- Live radar: https://stellar-stocklens.pages.dev
- Repository (public, open source): https://github.com/Tobexrail/stellar-stocklens
- Demo video: [TO FILL — upload stellar-stocklens-demo.mp4, <3 min]
- Soroban contract (testnet): `CCYMAO5GRWGIFVBLSLBAD3L2TZJFLZ532DEMSUATDWZ5YARKILCXZWFJ`
  https://stellar.expert/explorer/testnet/contract/CCYMAO5GRWGIFVBLSLBAD3L2TZJFLZ532DEMSUATDWZ5YARKILCXZWFJ

## What it does
Stellar is becoming a home for tokenized real-world assets — Etherfuse
sovereign-bond tokens (CETES, USTRY, TESOURO, GILTS, KTB, EUROB) and Ondo
USDY trade on the Stellar DEX against USDC. But a trader has no easy way to
see whether the DEX price sits at a premium or discount to the asset's
underlying value (NAV), or whether that gap is even tradeable.

Stellar StockLens is a premium radar for those assets:
1. It reads each asset's live order book from Horizon (mainnet, read-only)
   and its NAV from RedStone's SEP-40 oracle (mainnet, simulate-only).
2. It computes gap = (DEX mid − NAV) / NAV and ranks assets widest-first,
   with plain premium/discount wording.
3. Thin books and stale NAVs are labelled and excluded from the headline —
   never fabricated. Only canonical issuers are used (lookalike asset codes
   exist on Stellar and are excluded by issuer).
4. Each tradeable snapshot is anchored in a Soroban gap-registry contract on
   testnet (`record_snapshot / latest / history`, a 25 bps `gap_alert`
   threshold event, and an in-contract SEP-40 oracle read via Reflector), so
   the signal history is verifiable on-chain, not just a screenshot.

Verified live 15 Dec 2026: USDY −0.47% discount, TESOURO −0.18%, CETES
+0.10% premium, USTRY +0.001%; GILTS/KTB/EUROB labelled thin (dust bids, no
asks). Anchored snapshot txs are linked from the radar and README.

## How it's built
- Node.js radar core (`lib/radar-core.mjs`): Horizon `/order_book` vs USDC,
  RedStone SEP-40 `lastprice(Stellar(SAC))`, stale-NAV (>30h) and thin-book
  floors.
- Universe (`lib/universe.mjs`): 7 assets with pinned canonical issuers and
  oracle contract IDs.
- Soroban contract (`contracts/gap-registry/`, Rust, soroban-sdk 30,
  `cargo test` passing): snapshot storage, history, threshold events, and
  SEP-40 composition with the Reflector testnet oracle.
- Static web radar (`public/`) with snapshot data and anchored-tx links;
  `npm run spike` reproduces the live reads with no keys.

## Honest scope
- DEX/NAV reads are mainnet read-only; the registry contract runs on
  **testnet** (no mainnet funds, no trading). This is because no RWA oracle
  feeds exist on testnet — the design labels this split honestly.
- The StockLens concept was previously built for Base/Solana; this is a fresh
  Stellar-native implementation built during the hackathon period.
- Not financial advice. Gaps are information, not recommendations.

## Run it (judges)
```bash
git clone https://github.com/Tobexrail/stellar-stocklens
cd stellar-stocklens && npm install
npm run spike     # live Horizon + RedStone + Reflector reads, no keys
npm run snapshot  # refresh public/data.json
python3 -m http.server --directory public
cd contracts/gap-registry && cargo test
```

## Team
Tobexrail (solo) — Toba Apanisile. X @TobexXBT.
