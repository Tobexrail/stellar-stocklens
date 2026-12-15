// Canonical issuers only — Stellar asset codes are NOT unique; lookalike
// BENJI/USDY issuers exist on mainnet (verified 15 Dec 2026 via Horizon).
// Etherfuse issuer: etherfuse.com stellar.toml / support docs.
// Ondo USDY issuer: ondo.finance stellar.toml (Horizon toml link).
// Circle USDC issuer: circle.com stellar.toml.
export const USDC = { code: 'USDC', issuer: 'GA5ZSEJYB37JRC5AVCIA5MOP4RHTM335X2KGX3IHOJAPP5RE34K4KZVN' };
const ETHERFUSE = 'GCRYUGD5NVARGXT56XEZI5CIFCQETYHAPQQTHO2O3IQZTHDH4LATMYWC';

// Universe locked at spike (15 Dec 2026): every row must have BOTH a live
// Horizon DEX book vs USDC and a RedStone SEP-40 mainnet feed (SAC-matched).
// BENJI/iBENJI/deJAAA/deJTRSY/XAUm/SPXU have RedStone feeds per Stellar docs
// but canonical issuer + DEX book not yet verified — add only after checks.
export const UNIVERSE = [
  { code: 'CETES',   issuer: ETHERFUSE, name: 'Etherfuse CETES (Mexican T-bills)', class: 'sovereign' },
  { code: 'USTRY',   issuer: ETHERFUSE, name: 'Etherfuse USTRY (US Treasuries)',  class: 'sovereign' },
  { code: 'TESOURO', issuer: ETHERFUSE, name: 'Etherfuse TESOURO (Brazil gov)',   class: 'sovereign' },
  { code: 'GILTS',   issuer: ETHERFUSE, name: 'Etherfuse GILTS (UK gilts)',       class: 'sovereign' },
  { code: 'KTB',     issuer: ETHERFUSE, name: 'Etherfuse KTB (Korean treasuries)',class: 'sovereign' },
  { code: 'EUROB',   issuer: ETHERFUSE, name: 'Etherfuse EUROB (EU gov bonds)',   class: 'sovereign' },
  { code: 'USDY',    issuer: 'GAJMPX5NBOG6TQFPQGRABJEEB2YE7RFRLUKJDZAZGAD5GFX4J7TADAZ6', name: 'Ondo USDY (US Treasury yield)', class: 'treasury-yield' },
];

export const ORACLES = {
  // Mainnet read-only NAV source (no funds, no signing).
  redstoneSep40Mainnet: 'CBMGLKUQZVSAIL5CPDDAWSUY7MAKXISHMOZEVLMBUWBMFGHRJSR4WYRF',
  redstoneMultiFeedTestnet: 'CBIHT4HVRIT5OMVLSXZ44J2ZAXYBDDGOSCN3LTN2DOC6SWHDS5IP6BK3',
  // Testnet SEP-40 composition proof inside gap-registry.
  reflectorCexDexTestnet: 'CCYOZJCOPG34LLQQ7N24YXBM7LL62R7ONMZ3G6WZAAYPB5OYKOMJRN63',
  reflectorDexTestnet: 'CAVLP5DH2GJPZMVO7IJY4CVOD5MWEFTJFVPD2YY2FQXOQHRGHK4D6HLP',
  reflectorFxTestnet: 'CCSSOHTBL3LEWUCBBEB5NJFC2OKFRC74OWEIJIZLRJBGAAU4VMU5NV4W',
};
export const ENDPOINTS = {
  horizonMainnet: 'https://horizon.stellar.org',
  horizonTestnet: 'https://horizon-testnet.stellar.org',
  rpcTestnet: 'https://soroban-testnet.stellar.org',
  rpcMainnet: 'https://mainnet.sorobanrpc.com',
};
