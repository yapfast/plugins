import { Builder, asString, includes, noneOr, ok, size, stringify, test } from "../src/helpers";
import assert from "node:assert/strict";
import { inspect } from "node:util";
// Unit Converter in the helper: the hover bar button, the command and the line under a message.
function makeFake() {
  return new Builder("unit-converter").answer("messages.get", (payload) => {
    return ok({
      id: payload?.message,
      room: "discord:1:2",
      body: "ran 10 km at 20°C",
      body_raw: "ran 10 km at 20°C",
      at: 1,
      author: { id: "7", name: "ada" },
    });
  });
}

test("the_hover_button_converts_the_whole_message", async () => {
  const fake = await makeFake().start();
  await fake.event("room_selected", "discord:1:2", null, true, {});
  assert(includes(stringify(fake.slots["message.actions"]), "Convert units"), `${fake.slots["message.actions"]}`);
  assert((await fake.decorate("discord:1:2", "d:5", "7", "ran 10 km at 20°C", false))?.tree == null);
  await fake.click("message.actions", "convert", "d:5");
  assert.deepEqual(size(fake.called_with("ui.redecorate")), 1);
  const shown = await fake.decorate("discord:1:2", "d:5", "7", "ran 10 km at 20°C", false);
  const cells = shown.tree?.rows?.[0]?.cells;
  const line = asString(cells[0]?.text) ?? "";
  assert.deepEqual(line, "ran 6.22mi at 68.00°F - ", `the original's 1.609 and two decimals: ${shown}`);
  assert.deepEqual([asString(cells[1]?.id), asString(cells[1]?.text)], ["dismiss", "Dismiss"], `${shown}`);
  fake.keep_drawings("unit-converter");
  // Dismiss takes the asked-for conversion away again.
  await fake.click("message", "dismiss", "d:5");
  const gone = await fake.decorate("discord:1:2", "d:5", "7", "ran 10 km at 20°C", false);
  assert(gone?.tree == null, `${gone}`);
  fake.assert_clean();
});

test("metric_as_my_units_converts_the_other_way_and_the_command_converts_text", async () => {
  const fake = await makeFake().setting("to", "metric").start();
  let outcome = await fake.command("convert", { text: "5 lb and 100°F" });
  assert.deepEqual(outcome?.notice?.text, "2.27kg and 37.78°C");
  await fake.change({ to: "imperial", digits: 1, weight: false });
  outcome = await fake.command("convert", { text: "5 km, 20 C, 3 lb, 5 kg" });
  assert.deepEqual(outcome?.notice?.text, "3.1mi, 68.0°F, 3 lb, 5 kg");
});

test("every_message_with_units_when_asked_to", async () => {
  const fake = await makeFake().setting("auto", true).start();
  assert.deepEqual(
    (await fake.decorate("discord:1:2", "d:1", "7", "ran 10 km", false))?.annotation?.text,
    "ran 6.22mi",
  );
  const none = await fake.decorate("discord:1:2", "d:2", "7", "bought 5 lb", false);
  assert(
    noneOr(none?.annotation, (a) => a == null),
    `imperial stays: ${none}`,
  );
  fake.assert_clean();
});

test("the_old_kinds_line_becomes_switches_once", async () => {
  const fake = await makeFake().setting("auto", true).setting("kinds", "length, temperature").start();
  const page = stringify(fake.slots["settings.page"]);
  assert(
    includes(page, '"Kinds to convert"') &&
      includes(page, '"speed"') &&
      !includes(page, '"kinds"') &&
      !includes(page, '"volume"'),
    `${page}`,
  );
  const set = fake.called_with("settings.set");
  assert(
    includes(set, { key: "weight", value: false }) && includes(set, { key: "length", value: true }),
    `${inspect(set)}`,
  );
  assert.deepEqual(
    (await fake.decorate("discord:1:2", "d:1", "7", "ran 10 km", false))?.annotation?.text,
    "ran 6.22mi",
  );
  const none = await fake.decorate("discord:1:2", "d:2", "7", "bought 5 kg", false);
  assert(
    noneOr(none?.annotation, (a) => a == null),
    `weights are off now: ${none}`,
  );
  assert(includes(page, '"segmented"') && includes(page, '"Metric"'), `My units is segmented: ${page}`);
  await fake.set_widget("settings.page", "seg.to", "Metric", "");
  assert.deepEqual(fake.last("settings.set"), { key: "to", value: "metric" });
  fake.keep_drawings("unit-converter-kinds");
  fake.assert_clean();
});
