import { Builder, asString, denied, includes, isEmpty, must, ok, size, stringify, test, words } from "../src/helpers";
import assert from "node:assert/strict";
import { inspect } from "node:util";
// Save Favorite GIFs in the helper: the favourites go to the save dialog, all
// of them or only those whose sites still have them.
function favourites() {
  return ok([
    {
      url: "https://tenor.com/view/cat-1",
      src: "https://media.tenor.com/a/cat.gif",
      video: false,
      width: 220,
      height: 200,
    },
    {
      url: "https://tenor.com/view/gone-2",
      src: "https://media.tenor.com/b/gone.gif",
      video: false,
      width: 220,
      height: 200,
    },
    { url: "https://cdn.discordapp.com/attachments/1/2/dance.gif", src: "", video: false, width: 0, height: 0 },
    { url: "https://example.com/elsewhere.gif", src: "", video: false, width: 0, height: 0 },
  ]);
}

test("every_favourite_is_saved_and_the_working_check_leaves_out_broken_ones", async () => {
  const fake = await new Builder("save-favorite-gifs")
    .setting("dated", false)
    .answer("gifs.favourites", () => favourites())
    .answer("media.get", () =>
      denied(
        "`https://cdn.discordapp.com/attachments/1/2/dance.gif` is over 786000 bytes, and one answer carries at most that",
      ),
    )
    .start();
  assert(includes(words(fake.slots["settings.page"]), "Save only working GIFs"));
  await fake.command("savegifs", {});
  let saved = fake.waiting("files.save");
  assert.deepEqual(saved[0]?.name, "favorite-gifs.txt");
  assert.deepEqual(
    saved[0]?.text,
    "https://tenor.com/view/cat-1\nhttps://tenor.com/view/gone-2\nhttps://cdn.discordapp.com/attachments/1/2/dance.gif\nhttps://example.com/elsewhere.gif\n",
  );
  await fake.finish("files.save", ok({ saved: true, name: "favorite-gifs.txt" }));
  assert(
    fake.toasts.some((t) => t === "Saved GIFs successfully as favorite-gifs.txt"),
    `${inspect(fake.toasts)}`,
  );
  // The working check: HEAD to Tenor, the Discord file through Yapfast,
  // the unknown site kept unchecked.
  fake.clear();
  await fake.click("settings.page", "working", "");
  const asked = fake.waiting("http.fetch");
  assert.deepEqual(size(asked), 2, `${inspect(asked)}`);
  assert.deepEqual(asked[0]?.method, "HEAD");
  assert.deepEqual(asked[0]?.url, "https://media.tenor.com/a/cat.gif");
  assert.deepEqual(fake.last("media.get").url, "https://cdn.discordapp.com/attachments/1/2/dance.gif");
  await fake.finish("http.fetch", ok({ status: 200, headers: [], url: "https://media.tenor.com/a/cat.gif", bytes: 0 }));
  await fake.finish(
    "http.fetch",
    ok({ status: 404, headers: [], url: "https://media.tenor.com/b/gone.gif", bytes: 0 }),
  );
  saved = fake.waiting("files.save");
  assert.deepEqual(size(saved), 1, `${inspect(fake.methods())}`);
  assert.deepEqual(saved[0]?.name, "working-gifs.txt");
  assert.deepEqual(
    saved[0]?.text,
    "https://tenor.com/view/cat-1\nhttps://cdn.discordapp.com/attachments/1/2/dance.gif\nhttps://example.com/elsewhere.gif\n",
  );
  assert(includes(words(fake.slots["settings.page"]), "2 work, 1 look broken, 1 couldn't be checked."));
  await fake.finish("files.save", ok({ saved: false }));
  fake.keep_drawings("save-favorite-gifs");
  fake.assert_clean();
});

test("other_formats_and_a_head_refusal_falls_back_to_get", async () => {
  const fake = await new Builder("save-favorite-gifs")
    .setting("dated", false)
    .setting("format", "csv")
    .setting("keep_unchecked", false)
    .setting("check_discord", false)
    .answer("gifs.favourites", () => favourites())
    .start();
  await fake.command("saveworkinggifs", {});
  await fake.finish("http.fetch", ok({ status: 405, headers: [], url: "https://media.tenor.com/a/cat.gif", bytes: 0 }));
  const get = fake.waiting("http.fetch");
  assert(
    get.some((request) => request.method === "GET" && request.url === "https://media.tenor.com/a/cat.gif"),
    `${inspect(get)}`,
  );
  await fake.finish(
    "http.fetch",
    ok({ status: 410, headers: [], url: "https://media.tenor.com/b/gone.gif", bytes: 0 }),
  );
  await fake.finish(
    "http.fetch",
    ok({ status: 200, headers: [], url: "https://media.tenor.com/a/cat.gif", bytes: 3, body_id: 9 }),
  );
  assert.deepEqual(fake.last("http.release"), { body: 9 });
  const saved = fake.last("files.save");
  assert.deepEqual(saved.name, "working-gifs.csv");
  assert.deepEqual(
    saved.text,
    "url,src,video,width,height\nhttps://tenor.com/view/cat-1,https://media.tenor.com/a/cat.gif,false,220,200\n",
  );
  fake.assert_clean();
});

test("a_check_past_the_click_waits_for_a_click_on_its_toast", async () => {
  const fake = await new Builder("save-favorite-gifs")
    .setting("dated", false)
    .setting("check_discord", false)
    .answer("gifs.favourites", () => favourites())
    .start();
  await fake.command("saveworkinggifs", {});
  // The checks take longer than Yapfast's five seconds for a click.
  fake.clock_ms += 10_000;
  await fake.finish("http.fetch", ok({ status: 200, headers: [], url: "https://media.tenor.com/a/cat.gif", bytes: 0 }));
  await fake.finish(
    "http.fetch",
    ok({ status: 200, headers: [], url: "https://media.tenor.com/b/gone.gif", bytes: 0 }),
  );
  assert(isEmpty(fake.called_with("files.save")), `no save dialog without a click`);
  const toast = fake.last("ui.toast");
  assert.deepEqual(toast.id, "save");
  assert(includes(must(asString(toast.text)), "Click here to save working-gifs.txt"), `${toast}`);
  await fake.input({ kind: "clicked", from: "toast", id: "save" });
  assert.deepEqual(fake.waiting("files.save")[0]?.name, "working-gifs.txt");
  fake.assert_clean();
});

test("the_settings_page_has_groups", async () => {
  const fake = await new Builder("save-favorite-gifs").start();
  await fake.input({ kind: "widget", slot: "settings.page", id: "#opened", value: "", subject: "" });
  const page = stringify(fake.slots["settings.page"]);
  for (const words of ["The file", "Working check", "toasts", "check_discord", "settings_form"]) {
    assert(includes(page, words), `${words}: ${page}`);
  }
  fake.keep_drawings("save-favorite-gifs-page");
});
