#![no_std]
//! gap-registry — anchors StockLens radar snapshots on Stellar testnet.
//! Keeper records (asset, dex_price, nav, gap_bps, ts); anyone reads
//! latest/history. Threshold crossings emit an event (alert primitive).
//! Prices are i128 scaled by 10^7 (Stellar classic precision).
//! Also reads a SEP-40 oracle (Reflector testnet) in-contract to prove
//! oracle composition, not just storage. Skeleton — not yet deployed.
use soroban_sdk::{contract, contractimpl, contracttype, symbol_short, Address, Env, Symbol, Vec};

#[contracttype]
#[derive(Clone)]
pub struct Snapshot {
    pub dex_price: i128,
    pub nav: i128,
    pub gap_bps: i32,
    pub ts: u64,
}

#[contracttype]
pub enum DataKey {
    Keeper,
    Oracle,
    ThresholdBps,
    Latest(Symbol),
    History(Symbol),
}

// SEP-40 oracle consumer interface (subset).
mod sep40 {
    use soroban_sdk::{contractclient, Address, Env, Symbol};
    #[derive(Clone)]
    #[soroban_sdk::contracttype]
    pub enum Asset { Stellar(Address), Other(Symbol) }
    #[derive(Clone)]
    #[soroban_sdk::contracttype]
    pub struct PriceData { pub price: i128, pub timestamp: u64 }
    #[contractclient(name = "OracleClient")]
    pub trait Oracle {
        fn lastprice(env: Env, asset: Asset) -> Option<PriceData>;
        fn decimals(env: Env) -> u32;
    }
}

#[contract]
pub struct GapRegistry;

#[contractimpl]
impl GapRegistry {
    pub fn init(env: Env, keeper: Address, oracle: Address, threshold_bps: i32) {
        if env.storage().instance().has(&DataKey::Keeper) { panic!("already initialised"); }
        env.storage().instance().set(&DataKey::Keeper, &keeper);
        env.storage().instance().set(&DataKey::Oracle, &oracle);
        env.storage().instance().set(&DataKey::ThresholdBps, &threshold_bps);
    }

    pub fn record_snapshot(env: Env, asset: Symbol, dex_price: i128, nav: i128, gap_bps: i32, ts: u64) {
        let keeper: Address = env.storage().instance().get(&DataKey::Keeper).expect("not initialised");
        keeper.require_auth();
        assert!(dex_price > 0 && nav > 0, "prices must be positive");
        let snap = Snapshot { dex_price, nav, gap_bps, ts };
        env.storage().persistent().set(&DataKey::Latest(asset.clone()), &snap);
        let mut hist: Vec<Snapshot> = env.storage().persistent()
            .get(&DataKey::History(asset.clone())).unwrap_or_else(|| Vec::new(&env));
        hist.push_back(snap);
        // Cap history at 64 entries per asset (demo bound; prune oldest).
        while hist.len() > 64 { hist.remove(0); }
        env.storage().persistent().set(&DataKey::History(asset.clone()), &hist);
        let threshold: i32 = env.storage().instance().get(&DataKey::ThresholdBps).unwrap_or(50);
        if gap_bps.abs() >= threshold {
            env.events().publish((symbol_short!("gap_alert"), asset), gap_bps);
        }
    }

    pub fn latest(env: Env, asset: Symbol) -> Option<Snapshot> {
        env.storage().persistent().get(&DataKey::Latest(asset))
    }

    pub fn history(env: Env, asset: Symbol) -> Vec<Snapshot> {
        env.storage().persistent().get(&DataKey::History(asset)).unwrap_or_else(|| Vec::new(&env))
    }

    /// Read the configured SEP-40 oracle in-contract (e.g. Reflector XLM).
    pub fn oracle_price(env: Env, symbol: Symbol) -> Option<sep40::PriceData> {
        let oracle: Address = env.storage().instance().get(&DataKey::Oracle).expect("not initialised");
        sep40::OracleClient::new(&env, &oracle).lastprice(&sep40::Asset::Other(symbol))
    }
}

#[cfg(test)]
mod test;
