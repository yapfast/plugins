import {
  Builder,
  denied,
  includes,
  indexOf,
  isEmpty,
  must,
  ok,
  pending,
  size,
  stringify,
  test,
  words,
} from "../src/helpers";
import assert from "node:assert/strict";
// Badges (lite) in the helper: a person's menu row opens a window with their
// badges, titled as Yapfast's own badge window is, and the reasons it can't.
const ADA = "343383572805058560";
const ME = "175928847299117063";
const ICON = "https://cdn.discordapp.com/badge-icons/a.png";
function badges() {
  return [
    { id: "active_developer", description: "Active Developer", icon: ICON },
    { id: "verified_bot", description: "Verified Bot", icon: ICON, link: "https://discord.com/application-directory" },
  ];
}

function makeFake() {
  return new Builder("badges-lite")
    .answer("people.get", (payload) => {
      return payload?.person === ME ? ok({ id: ME, name: "Me", own: true }) : ok({ id: ADA, name: "Ada", own: false });
    })
    .answer("people.badges", () => ok(badges()));
}

test("starts_quietly", async () => {
  const fake = await makeFake().start();
  assert(fake.slots.dialog == null);
  assert(isEmpty(fake.called_with("people.badges")));
  fake.assert_clean();
});

test("a_menu_row_opens_their_badges", async () => {
  const fake = await makeFake().start();
  await fake.menu("badges", ADA);
  assert.deepEqual(fake.called_with("people.badges"), [{ person: ADA }]);
  // Opens at once on Loading, then the badges replace it (two draws, no more).
  assert.deepEqual(size(fake.called_with("ui.open_dialog")), 2);
  assert(includes(words(fake.called_with("ui.open_dialog")[0]?.tree), "Loading the badges..."));
  const shown = words(fake.slots.dialog);
  assert(shown.startsWith("Ada's Badges"), `${shown}`);
  const [active, bot] = [must(indexOf(shown, "Active Developer")), must(indexOf(shown, "Verified Bot"))];
  assert(active < bot, `Discord's order: ${shown}`);
  // The rows are native list rows with the badge's picture; the bot's has its link.
  const tree = stringify(fake.slots.dialog);
  assert(includes(tree, ICON) && includes(tree, "open.0") && !includes(tree, "open.1"), `${tree}`);
  fake.keep_drawings("badges-lite");
  await fake.click("dialog", "open.0", "");
  assert.deepEqual(fake.last("open.url"), { url: "https://discord.com/application-directory" });
  fake.assert_clean();
});

test("your_own_window", async () => {
  const fake = await makeFake().start();
  await fake.menu("badges", `discord:${ME}`);
  assert.deepEqual(fake.called_with("people.badges"), [{ person: ME }]);
  assert(words(fake.slots.dialog).startsWith("Your Badges"));
  fake.assert_clean();
});

test("badges_that_come_later_show_loading_first", async () => {
  const fake = await new Builder("badges-lite")
    .answer("people.get", () => ok({ id: ADA, name: "Ada", own: false }))
    .answer("people.badges", () => pending("badges"))
    .start();
  await fake.menu("badges", ADA);
  assert(includes(words(fake.slots.dialog), "Loading the badges..."));
  await fake.finish("people.badges", ok(badges()));
  const shown = words(fake.slots.dialog);
  assert(includes(shown, "Active Developer") && !includes(shown, "Loading"), `${shown}`);
  fake.assert_clean();
});

test("nobody_and_failures_say_so", async () => {
  let fake = await new Builder("badges-lite")
    .answer("people.get", () => denied("not now"))
    .answer("people.badges", () => ok([]))
    .start();
  await fake.menu("badges", ADA);
  let shown = words(fake.slots.dialog);
  assert(shown.startsWith("Badges") && includes(shown, "No badges."), `${shown}`);
  fake = await new Builder("badges-lite")
    .answer("people.get", () => ok({ id: ADA, name: "Ada" }))
    .answer("people.badges", () => denied("Discord said no"))
    .start();
  await fake.menu("badges", ADA);
  shown = words(fake.slots.dialog);
  assert(shown.startsWith("Ada's Badges") && includes(shown, "Discord said no"), `${shown}`);
  fake.assert_clean();
});

test("a_late_answer_for_the_previous_person_is_ignored", async () => {
  const fake = await new Builder("badges-lite")
    .answer("people.get", (payload) =>
      ok({ id: payload?.person, name: payload?.person === ADA ? "Ada" : "Me", own: false }),
    )
    .answer("people.badges", () => pending("badges"))
    .start();
  await fake.menu("badges", ADA);
  await fake.menu("badges", ME);
  // Ada's answer lands after the window was opened for the other person.
  const first = await fake.finish("people.badges", ok(badges()));
  assert.deepEqual(first.person, ADA);
  let shown = words(fake.slots.dialog);
  assert(includes(shown, "Loading the badges...") && !includes(shown, "Active Developer"), `${shown}`);
  await fake.finish("people.badges", ok([{ id: "x", description: "Early Supporter", icon: ICON }]));
  shown = words(fake.slots.dialog);
  assert(includes(shown, "Early Supporter") && !includes(shown, "Active Developer"), `${shown}`);
  fake.assert_clean();
});
