//! This archived package requests a capability the production host does not provide.
use ports_harness::{folder, root};
use std::process::Command;

#[test]
fn the_host_rejects_the_unsupported_capability() {
    let output = Command::new(std::env::var_os("YAPFAST_PLUGINS").expect("API 2 helper"))
        .arg("check-manifest")
        .arg(folder("spotify-crack").join("yapfast-plugin.json"))
        .output()
        .unwrap();
    assert!(!output.status.success());
    assert!(String::from_utf8_lossy(&output.stderr).contains("spotify.overrides"));
}

#[test]
fn the_archived_package_stays_out_of_the_registry() {
    let excluded: serde_json::Value =
        serde_json::from_slice(&std::fs::read(root().join("tools/excluded.json")).unwrap()).unwrap();
    assert!(excluded["spotify-crack"].as_str().unwrap().contains("spotify.overrides"));
    assert!(!root().join("plugins/io.github.yapfast-ports.spotify-crack.json").exists());
}
