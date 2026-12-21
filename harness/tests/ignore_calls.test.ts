import { Builder, test } from "../src/helpers";
// Ignore Calls in the worker.
test("starts_clean", async () => {
  const fake = await new Builder("ignore-calls").start();
  fake.assert_clean();
});

// "TODO(port-kit): menu ignore-calls-temp"
test.skip("menu_user_ignore_calls_temp", async () => {
  let fake = await new Builder("ignore-calls").start();
  await fake.menu("ignore-calls-temp", "7");
  // TODO: assert what it does
  fake.assert_clean();
});

// "TODO(port-kit): menu ignore-calls-perm"
test.skip("menu_user_ignore_calls_perm", async () => {
  let fake = await new Builder("ignore-calls").start();
  await fake.menu("ignore-calls-perm", "7");
  // TODO: assert what it does
  fake.assert_clean();
});

// "TODO(port-kit): menu ignore-calls-temp"
test.skip("menu_group_dm_ignore_calls_temp", async () => {
  let fake = await new Builder("ignore-calls").start();
  await fake.menu("ignore-calls-temp", "discord:1:2");
  // TODO: assert what it does
  fake.assert_clean();
});

// "TODO(port-kit): menu ignore-calls-perm"
test.skip("menu_group_dm_ignore_calls_perm", async () => {
  const fake = await new Builder("ignore-calls").start();
  await fake.menu("ignore-calls-perm", "discord:1:2");
  // TODO: assert what it does
  fake.assert_clean();
});
