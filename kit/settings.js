import * as h from "./helpers";
import * as hostLib from "./host";
export function set(key, value) {
  let value1 = value ?? null;
  hostLib.post("settings.set", { key: key, value: value1 });
}
export function marker(old, new_) {
  return `kit.migrated.${old}.${new_}`;
}
export function migrate(host, old_key, new_key, convert) {
  let mark = marker(old_key, new_key);
  {
    const value2 = read("storage.get", mark);
    if (value2?.variant === "Value" && value2.data === null) {
    } else if (value2?.variant === "Value") {
      return "Nothing";
    } else if (value2 === "Later") {
      return "Later";
    }
  }
  let old3;
  if (host.declares(old_key)) {
    const value4 = read("settings.get", old_key);
    if (
      value4?.variant === "Value" &&
      (() => {
        let value = value4.data;
        return h.equal(value, host.default_of(old_key));
      })()
    ) {
      let value = value4.data;
      old3 = null;
    } else if (value4?.variant === "Value") {
      let value = value4.data;
      old3 = value;
    } else if (value4 === "Later") {
      return "Later";
    }
  } else {
    const value5 = read("storage.get", old_key);
    if (value5?.variant === "Value") {
      let value = value5.data;
      old3 = value;
    } else if (value5 === "Later") {
      return "Later";
    }
  }

  let as_setting =
    host.declares(new_key) &&
    !(() => {
      const value6 = host.kind_of(new_key);
      if (value6 != null && (value6 === "list" || value6 === "widget")) {
        return true;
      } else {
        return false;
      }
    })();
  let outcome7;
  {
    const value8 = [old3 == null, convert_value(old3, convert)];
    if (value8[0] === true || (value8[0] === false && value8[1] == null)) {
      outcome7 = "Nothing";
    } else if (
      value8[0] === false &&
      value8[1] != null &&
      (() => {
        let new_ = value8[1];
        return as_setting;
      })()
    ) {
      let new_ = value8[1];
      {
        const value9 = read("settings.get", new_key);
        if (
          value9?.variant === "Value" &&
          (() => {
            let now = value9.data;
            return !(now == null) && !h.equal(now, host.default_of(new_key));
          })()
        ) {
          let now = value9.data;
          outcome7 = "Kept";
        } else if (value9?.variant === "Value") {
          host.set(new_key, new_);
          outcome7 = { variant: "Moved", data: new_ };
        } else if (value9 === "Later") {
          return "Later";
        }
      }
    } else if (value8[0] === false && value8[1] != null) {
      let new_ = value8[1];
      {
        const value10 = read("storage.get", new_key);
        if (value10?.variant === "Value" && value10.data === null) {
          hostLib.put(host, new_key, new_);
          outcome7 = { variant: "Moved", data: new_ };
        } else if (value10?.variant === "Value") {
          outcome7 = "Kept";
        } else if (value10 === "Later") {
          return "Later";
        }
      }
    }
  }
  hostLib.put(host, mark, true);
  return outcome7;
}
export function convert_value(old, convert) {
  if (old == null) {
    return undefined;
  } else {
    return h.filter(convert(old), (new_) => !(new_ == null));
  }
}
export function read(method, key) {
  const value11 = h.call_send(method, { key: key });
  if (!h.failed(value11) && h.has(value11, "ok")) {
    let value = value11.ok;
    return { variant: "Value", data: value };
  } else if (!h.failed(value11) && h.has(value11, "pending")) {
    return "Later";
  } else {
    return { variant: "Value", data: null };
  }
}
export function ids_in(text) {
  return h.collect(
    h.map(
      h.filter(
        h.map(
          h.split(text, (c) => h.equal(c, ",") || h.equal(c, ";") || h.is_whitespace(c)),
          h.trim,
        ),
        (id) => !h.is_empty(id),
      ),
      h.to_owned,
    ),
  );
}
