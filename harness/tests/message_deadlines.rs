//! Ordinary long inputs must fit the production worker's hook budgets.
use ports_harness::Fake;
use serde_json::json;

#[test]
fn long_decorations_and_outgoing_messages_fit_the_worker_deadlines() {
    let room = "discord:1:2";
    for plugin in ["fake-nitro", "message-colors"] {
        let mut f = Fake::new(plugin).start();
        for _ in 0..3 {
            f.decorate(room, "d:1", "1", &"a".repeat(1900), false);
        }
        f.assert_clean();
    }
    let mut format = Fake::new("better-formatting-redux").start();
    let mut replace = Fake::new("text-replace")
        .setting("rules", json!([{"find":"teh","replace":"the","on":true}])).start();
    let input = "teh paste: https://example.com/abc ".repeat(52);
    for _ in 0..3 {
        format.send(room, &"a".repeat(1900));
        assert_eq!(replace.send(room, &input)["changed"]["draft"]["body"], input.replace("teh", "the"));
    }
    format.assert_clean();
    replace.assert_clean();
}
