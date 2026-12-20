(() => {
  // packages/copy-user-mention/yapfast-plugin.json
  var yapfast_plugin_default = {
    api: 2,
    id: "io.github.yapfast-ports.copy-user-mention",
    name: "Copy User Mention",
    version: "1.0.1",
    description: "A row in a person's menu that copies their mention, <@id>, to your clipboard. Yapfast's own Mention row already puts the mention in your composer. A port of Equicord's CopyUserMention. Similar: Copier, which also copies mentions.",
    authors: ["6gah"],
    license: "GPL-3.0-or-later",
    homepage: "https://github.com/yapfast/plugins/tree/main/packages/copy-user-mention",
    source: "https://github.com/yapfast/plugins/tree/main/packages/copy-user-mention",
    script: "plugin.js",
    limits: { memory_pages: 32 },
    activation: { on: ["menu"] },
    permissions: { capabilities: ["clipboard.write"] },
    menus: [{ target: "user", icon: "at", label: "Copy User Mention", action: "copy" }],
    settings: [
      { key: "toast", type: "bool", label: "Say when it is copied", default: !1 }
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

  // packages/copy-user-mention/main.ts
  var { id, name, version, description } = yapfast_plugin_default, plugin = definePlugin({
    id,
    name,
    version,
    description,
    settings: { toast: settings.bool({ label: yapfast_plugin_default.settings[0].label, default: yapfast_plugin_default.settings[0].default }) },
    input({ kind, action, target }, ctx) {
      if (kind !== "menu" || action !== "copy" || !target)
        return;
      let id = target.trim(), match = /^(?:discord:)?(\d{1,20})$/.exec(id) ?? /^<@!?(\d{1,20})>$/.exec(id), text = match ? `<@${match[1]}>` : /^@.+:/.test(id) ? id : null;
      if (!text) {
        post("ui.toast", { text: "Couldn't copy the mention: they have no Discord ID" });
        return;
      }
      if (post("clipboard.write", { text }), ctx.settings.toast)
        post("ui.toast", { text: `Copied ${text}` });
    }
  });
  register(handlers(plugin, { call, post }));
})();
