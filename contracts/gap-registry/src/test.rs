#![cfg(test)]
use super::*;
use soroban_sdk::{testutils::Address as _, Address, Env, Symbol};

#[test]
fn record_and_read_latest() {
    let env = Env::default();
    env.mock_all_auths();
    let id = env.register(GapRegistry, ());
    let client = GapRegistryClient::new(&env, &id);
    let keeper = Address::generate(&env);
    let oracle = Address::generate(&env);
    client.init(&keeper, &oracle, &50);
    let asset = Symbol::new(&env, "USDY");
    // dex 1.1516040, nav 1.1567930 (x10^7), gap -45 bps approx
    client.record_snapshot(&asset, &11_516_040, &11_567_930, &-45, &1_797_000_000);
    let latest = client.latest(&asset).unwrap();
    assert_eq!(latest.gap_bps, -45);
    assert_eq!(client.history(&asset).len(), 1);
}
