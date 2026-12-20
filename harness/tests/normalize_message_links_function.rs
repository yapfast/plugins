//! Copied links are canonical in Yapfast. The compatibility package leaves user text alone.
use ports_harness::Fake;
use ports_harness::real;
use serde_json::json;

#[test]
fn messages_and_replies_are_unchanged() {
    let room = real::room(real::GUILD, real::CHANNEL);
    let mut fake = Fake::new("normalize-message-links").start();
    let typed = format!(
        "hey <@{}> @Bob :wave: <t:1767225600:R> https://ptb.discord.com/channels/@me/{}/{} and (https://canary.discord.com/channels/{}/{}/{}?x=1)",
        real::BOB, real::DM_CHANNEL, real::MESSAGE, real::GUILD, real::CHANNEL, real::MESSAGE
    );
    let out = fake.hook("message_pre_send", real::pre_send(&room, &typed, None));
    assert_eq!(out, json!("unchanged"));
    let reply = fake.hook("message_pre_send", real::pre_send(&room, "https://ptb.discord.com/channels/1/2/3", Some(real::MESSAGE)));
    assert_eq!(reply, json!("unchanged"));
}

#[test]
fn edits_leave_both_domains_intact() {
    let room = real::room(real::GUILD, real::CHANNEL);
    let mut fake = Fake::new("normalize-message-links").start();
    let draft = real::pre_edit(&room, &[real::Part::Text("https://discordapp.com/channels/1/2/3 https://canary.discord.com/channels/1/2/3")]);
    assert_eq!(fake.hook("message_pre_edit", draft), json!("unchanged"));
}
