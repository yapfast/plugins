import {
  Builder,
  asArray,
  asObject,
  includes,
  isEmpty,
  mapValue,
  must,
  noneOr,
  size,
  someValue,
  stringify,
  test,
  words,
} from "../src/helpers";
import assert from "node:assert/strict";
// Rich Magnet Links in the helper: a magnet link gets a card with its name,
// size and hash, a highlight over its text, and Copy and Open buttons.
// A decoration that says nothing.
function nothing(decoration) {
  return noneOr(asObject(decoration), (object) => isEmpty(object));
}

const LINK =
  "magnet:?xt=urn:btih:c9e15763f722f23e98a29decdfae341b98d53056&dn=Cosmos+Laundromat.mp4&xl=1572864000&tr=udp%3A%2F%2Fexplodie.org%3A6969&tr=wss%3A%2F%2Ftracker.btorrent.xyz";
test("magnet_links_become_cards", async () => {
  const fake = await new Builder("rich-magnet-links").start();
  const body = `here you go ${LINK} enjoy`;
  // Only the link's text marked: the highlight with the name on hover.
  await fake.change({ show: "mark", highlight: true, replace: false });
  const marked = await fake.decorate("discord:1:2", "d:9", "5", body, false);
  assert(
    marked.tree == null && marked.marks?.[0]?.tooltip === "Cosmos Laundromat.mp4 · 1.5 GB · 2 trackers",
    `${marked}`,
  );
  let page = stringify(fake.slots["settings.page"]);
  assert(
    includes(page, '"How links show"') && !includes(page, '"The card"'),
    `the card's switches only with the card: ${page}`,
  );
  assert.deepEqual(marked.marks?.[0]?.text, LINK, `the whole link is highlighted`);
  assert.deepEqual(marked.marks?.[0]?.style, "highlight");
  // By default: the card, and the link's text left as it is.
  await fake.change({ show: "card", highlight: false, replace: false });
  page = stringify(fake.slots["settings.page"]);
  assert(includes(page, '"The card"') && includes(page, "trackers"), `${page}`);
  const decoration = await fake.decorate("discord:1:2", "d:10", "5", body, false);
  const card = words(decoration?.tree);
  assert(
    includes(card, "Cosmos Laundromat.mp4") && includes(card, "1.5 GB") && includes(card, "2 trackers"),
    `${card}`,
  );
  // As small as the original's pill by default: the name, size and Open.
  assert(
    !includes(card, "c9e15763") && includes(card, "Open in torrent app") && !includes(card, "Copy magnet link"),
    `${card}`,
  );
  assert(decoration?.marks == null, `no highlight by default: ${decoration}`);
  // The screenshots show the default look alone.
  delete fake.decorations["d:9"];
  fake.keep_drawings("rich-magnet-links");
  await fake.change({ hash: true, copy: true });
  const full = words((await fake.decorate("discord:1:2", "d:12", "5", body, false))?.tree);
  assert(includes(full, "c9e15763f722f23e98a29decdfae341b98d53056") && includes(full, "Copy magnet link"), `${full}`);
  await fake.click("message", "open.0", "d:10");
  assert.deepEqual(fake.last("open.url"), { url: LINK });
  await fake.click("message", "copy.0", "d:10");
  assert.deepEqual(fake.last("clipboard.write"), { text: LINK });
  assert.deepEqual(mapValue(fake.toasts.at(-1), String), "Copied the magnet link");
  assert(nothing(await fake.decorate("discord:1:2", "d:11", "5", "no magnets here", false)));
  fake.assert_clean();
});

test("a_line_and_the_trackers_listed", async () => {
  const fake = await new Builder("rich-magnet-links").setting("show", "line").start();
  let decoration = await fake.decorate("discord:1:2", "d:1", "5", LINK, false);
  assert.deepEqual(decoration?.annotation?.text, "Cosmos Laundromat.mp4 · 1.5 GB · 2 trackers");
  assert(decoration?.tree == null);
  await fake.change({ show: "card", trackers: true, highlight: false, hash: false, replace: false });
  decoration = await fake.decorate("discord:1:2", "d:1", "5", LINK, false);
  const card = words(decoration?.tree);
  assert(includes(card, "udp://explodie.org:6969") && !includes(card, "c9e15763"), `${card}`);
  assert(decoration?.marks == null);
  await fake.change({ own: false });
  assert(nothing(await fake.decorate("discord:1:2", "d:1", "5", LINK, true)));
  fake.assert_clean();
});

test("a_link_shows_as_its_name", async () => {
  const fake = await new Builder("rich-magnet-links").start();
  // On by default: the link's words become the file's name, no highlight.
  const body = `here ${LINK} and <${LINK}> done`;
  const decoration = await fake.decorate("discord:1:2", "d:1", "5", body, false);
  const swaps = must(asArray(decoration?.replace), "replace");
  assert.deepEqual(size(swaps), 2, `${decoration}`);
  assert.deepEqual(swaps[0], { from: `<${LINK}>`, to: "**Cosmos Laundromat.mp4**" }, `the brackets go with it`);
  assert.deepEqual(swaps[1], { from: LINK, to: "**Cosmos Laundromat.mp4**" });
  assert(decoration?.marks == null && decoration?.tooltips == null, `${decoration}`);
  // The card no longer repeats the name: size, trackers and Open stay.
  const card = words(decoration?.tree);
  assert(
    !includes(card, "Cosmos Laundromat") && includes(card, "1.5 GB") && includes(card, "Open in torrent app"),
    `${card}`,
  );
  // A name with markdown in it is escaped.
  const odd = await fake.decorate("discord:1:2", "d:2", "5", "magnet:?xt=urn:btih:abc&dn=a_b*c", false);
  assert.deepEqual(odd.replace?.[0]?.to, "**a\\_b\\*c**", `${odd}`);
  // Over 500 characters can't be found: the words stay, highlighted.
  await fake.change({ highlight: true });
  const long = `magnet:?xt=urn:btih:abc&dn=Big&tr=${"x".repeat(520)}`;
  const kept = await fake.decorate("discord:1:2", "d:3", "5", long, false);
  assert(kept.replace == null && someValue(asArray(kept.marks), (m) => !isEmpty(m)), `${kept}`);
  assert(includes(words(kept.tree), "Big"), `the card names it`);
  // Off: the link's words stay.
  await fake.change({ replace: false });
  assert((await fake.decorate("discord:1:2", "d:4", "5", body, false))?.replace == null);
  fake.assert_clean();
});

test("a_link_in_code_stays_and_a_replaced_link_keeps_its_tip", async () => {
  const fake = await new Builder("rich-magnet-links").start();
  await fake.change({ show: "mark", highlight: false, replace: true });
  const coded = await fake.decorate("discord:1:2", "d:20", "5", `try \`${LINK}\` here`, false);
  assert(coded.replace == null, `no swap inside code: ${coded}`);
  const plain = await fake.decorate("discord:1:2", "d:21", "5", `try ${LINK} here`, false);
  assert(
    someValue(asArray(plain.replace), (r) => !isEmpty(r)),
    `${plain}`,
  );
  assert.deepEqual(plain.marks?.[0]?.text, "Cosmos Laundromat.mp4", `${plain}`);
  assert.deepEqual(plain.marks?.[0]?.tooltip, "Cosmos Laundromat.mp4 · 1.5 GB · 2 trackers");
});
