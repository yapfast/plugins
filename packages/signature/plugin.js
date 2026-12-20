(() => {
  // packages/signature/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.signature",
    name: "Signature",
    version: "1.0.1",
    description: "Adds a signature line to the end of every message you send, with a switch beside the composer, a keybind and a menu row to turn it on and off. Heads up: it signs every message you send while it is on. A port of Equicord's Signature.",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/signature",
    source: "https://github.com/yapfast/plugins/tree/main/packages/signature",
    script: "plugin.js",
    limits: { memory_pages: 48 },
    activation: { on: ["startup"] },
    permissions: { capabilities: ["messages.intercept", "keybinds", "storage"] },
    keybinds: [{ action: "toggle", label: "Turn the signature on or off" }],
    menus: [{ target: "composer", label: "Enable Signature", icon: "pencil", action: "toggle" }],
    settings: [
      { key: "name", type: "string", label: "Signature", description: "What is added to the end of your messages.", default: "a chronic discord user", max_length: 500 },
      { key: "header", type: "string", label: "Header", description: 'Put in front of the signature; ">" makes it a quote, empty adds nothing.', default: ">", max_length: 16 },
      { key: "start_on", type: "bool", label: "Signing is on", description: "Where it starts; the composer switch, the keybind and the menu row change it from then on.", default: !0 },
      { key: "show_button", type: "bool", label: "Show the composer switch", default: !0 },
      { key: "skip_short", type: "bool", label: "Leave one-word messages alone", default: !1 }
    ]
  };

  // node_modules/@yapfast/sdk/src/define.ts
  function field(type) {
    return (option) => ({ ...option, type });
  }
  var settings = {
    string: /* @__PURE__ */ field("string"),
    text: /* @__PURE__ */ field("text"),
    color: /* @__PURE__ */ field("color"),
    bool: /* @__PURE__ */ field("bool"),
    integer: /* @__PURE__ */ field("integer"),
    number: /* @__PURE__ */ field("number"),
    slider: /* @__PURE__ */ field("slider"),
    select: /* @__PURE__ */ field("select")
  };
  function context(schema, host) {
    let values = Object.create(null);
    for (let [key, spec] of Object.entries(schema))
      Object.defineProperty(values, key, {
        enumerable: !0,
        get() {
          let answer = host.call("settings.get", { key });
          return answer !== "unsupported" && "ok" in answer && typeof answer.ok === typeof spec.default ? answer.ok : spec.default;
        }
      });
    return { settings: values, storage: {
      get: (key) => host.call("storage.get", { key }),
      set: (key, value) => host.call("storage.set", { key, value }),
      delete: (key) => host.call("storage.delete", { key }),
      list: (prefix = "") => host.call("storage.list", { prefix }),
      clear: () => host.call("storage.clear")
    }, call: host.call, post: host.post };
  }
  var hookNames = {
    message_pre_send: "messagePreSend",
    message_pre_edit: "messagePreEdit",
    typing_pre_send: "typingPreSend",
    attachment_pre_upload: "attachmentPreUpload",
    activity_pre_publish: "activityPrePublish",
    link_open: "linkOpen",
    switcher_rank: "switcherRank",
    notification_pre_show: "notificationPreShow",
    toast_pre_show: "toastPreShow",
    voice_pre_leave: "voicePreLeave"
  };

  class Block {
    reason;
    constructor(reason) {
      this.reason = reason;
    }
  }
  function definePlugin(definition) {
    return definition;
  }
  function synchronous(value) {
    if (value && typeof value.then === "function")
      throw Error("Plugin handlers must be synchronous");
    return value;
  }
  function handlers(plugin, host) {
    let ctx = context(plugin.settings ?? {}, host), result = {};
    if (plugin.activate)
      result.activate = (data) => synchronous(plugin.activate(ctx, data));
    if (plugin.deactivate)
      result.deactivate = () => synchronous(plugin.deactivate(ctx));
    if (plugin.input)
      result.input = (data) => synchronous(plugin.input(data, ctx));
    if (plugin.commands)
      result.command = (command) => {
        let cmd = Object.hasOwn(plugin.commands, command.name) && plugin.commands[command.name];
        return cmd ? synchronous(cmd.run({ ...command, ...ctx })) : { failed: { message: "Unknown command" } };
      };
    if (plugin.events || plugin.batch)
      result.event = (batch) => {
        for (let event of batch.events) {
          let send = plugin.events?.[event.kind];
          if (send)
            synchronous(send(event, ctx));
        }
        if (plugin.batch)
          synchronous(plugin.batch(batch, ctx));
      };
    if (plugin.hooks)
      result.hook = ({ hook, subject }) => {
        let run = plugin.hooks[hookNames[hook]];
        if (!run)
          return "unchanged";
        let value = synchronous(run({ ...subject, ...ctx }));
        if (value === void 0)
          return "unchanged";
        if (value instanceof Block)
          return { block: { reason: value.reason } };
        return { changed: { [Object.keys(subject)[0]]: value } };
      };
    if (plugin.decorate)
      result.decorate = plugin.decorate;
    if (plugin.member_decorate)
      result.member_decorate = plugin.member_decorate;
    if (plugin.identity)
      result.identity = plugin.identity;
    if (plugin.code_block)
      result.code_block = plugin.code_block;
    if (plugin.exports)
      result.exports = plugin.exports;
    return result;
  }

  // node_modules/@yapfast/sdk/index.ts
  var register = (plugin) => yapfast.register(plugin), call = (method, ...args) => yapfast.call(method, ...args), post = (method, payload) => {
    let send = yapfast.post;
    send(method, payload);
  };
  function setting(key, fallback) {
    let reply = call("settings.get", { key });
    return reply !== "unsupported" && "ok" in reply && typeof reply.ok === typeof fallback ? reply.ok : fallback;
  }

  // packages/signature/main.ts
  var override, changes;
  function on() {
    return override ?? setting("start_on", !0);
  }
  function draw() {
    if (!setting("show_button", !0)) {
      post("ui.clear_slot", { slot: "composer" });
      return;
    }
    let selected = on(), text = selected ? "Disable Signature" : "Enable Signature";
    post("ui.set_slot", { slot: "composer", tree: { rows: [{ cells: [{
      kind: "button",
      id: "toggle",
      text,
      tooltip: text,
      selected: selected || void 0,
      icon: selected ? "pencil-off" : "pencil",
      tone: selected ? "danger" : void 0
    }] }] } });
  }
  var { id, name, version, description } = yapfast_plugin_default;
  function field2(key) {
    return yapfast_plugin_default.settings.find((item) => item.key === key);
  }
  var plugin = definePlugin({
    id,
    name,
    version,
    description,
    settings: {
      name: settings.string({ label: field2("name").label, default: String(field2("name").default) }),
      header: settings.string({ label: field2("header").label, default: String(field2("header").default) }),
      skip_short: settings.bool({
        label: field2("skip_short").label,
        default: Boolean(field2("skip_short").default)
      })
    },
    activate() {
      let saved = call("storage.get", { key: "on" });
      if (saved !== "unsupported" && "ok" in saved && typeof saved.ok === "boolean")
        override = saved.ok;
      let watch = call("settings.on_change");
      if (watch !== "unsupported" && "pending" in watch)
        changes = watch.pending.tag;
      draw();
    },
    batch({ results }) {
      if (results.some((result) => String(result.call) === changes))
        draw();
    },
    input({ kind, id, action }) {
      if (kind === "widget" ? id !== "toggle" : !["menu", "keybind"].includes(kind) || action !== "toggle")
        return;
      override = !on(), call("storage.set", { key: "on", value: override }), draw();
    },
    hooks: {
      messagePreSend({ draft, settings: settings2 }) {
        if (!on())
          return;
        let { body } = draft, name = settings2.name.trim();
        if (!name || !body.trim() || settings2.skip_short && !/\S\s+\S/.test(body))
          return;
        let line = [settings2.header.trim(), name].filter(Boolean).join(" ");
        if (body.trimEnd().endsWith(line))
          return;
        return { ...draft, body: body + `
` + line };
      }
    }
  });
  register(handlers(plugin, { call, post }));
})();
