# Research notes — 15 Dec 2026
Sources: Stellar dev docs oracle-providers page (updated 20 Nov 2026),
DoraHacks rules mirror summaries, Horizon live reads, Soroban RPC simulates.

## Rules (Stellar Hacks: Full Orbit)
- Submissions 14 Dec 16:00 UTC – 29 Dec 20:00 UTC 2026 (=21:00 WAT). $10k XLM:
  1st $3,000, 2nd $2,000, 3rd $1,250, 4th $1,000, 5th $750, 6th–10th $400.
- Public open-source repo + clear README; runs on Stellar testnet or mainnet
  with contract IDs/tx hashes; clear run instructions; in-period work only.
- Judging /100: working product 30, innovation 25, market fit 25, code 20.
- Winners pass ID+selfie (Didit), W-9/W-8BEN within 14 days; paid in XLM.

## Oracles
- RedStone: push model, SEP-40 mainnet CBMGLKUQ...WYRF (decimals 8, verified
  live), RWA feeds BENJI/iBENJI/CETES/EUROB/GILTS/KTB/MXNe/TESOURO/USTRY/
  USDY/deJAAA/deJTRSY/XAUm/SPXU etc. Testnet multi-feed CBIHT4HV...BK3
  (BTC/ETH/XLM/USDC/PYUSD/SolvBTC only — no RWA on testnet).
- Reflector: SEP-40, decimals 14, 300s resolution. Testnet CEX/DEX
  CCYOZJCO...RN63 (16 assets incl XLM/BTC), DEX CAVLP5DH...6HLP (SAC-keyed),
  FX CCSSOHTB...V4W. No RWA feeds on testnet.
- Design consequence: NAV reads are mainnet read-only (simulate, no signing);
  the deployed contract lives on testnet and composes Reflector SEP-40.
  Label both honestly in README/demo — never imply testnet RWA NAV.

## Assets / DEX (live 15 Dec)
- Tradeable books vs USDC: CETES, USTRY, TESOURO, USDY (see STATE gaps).
- GILTS/KTB/EUROB: dust bids, zero asks vs USDC and XLM — thin, labelled.
- Impersonators: multiple BENJI/USDY issuers with fake toml domains;
  canonical issuer pinning is a feature, mention in demo.
