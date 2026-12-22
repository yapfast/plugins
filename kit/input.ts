import type { Input as SdkInput, Fields } from "@yapfast/sdk";

// The SDK leaves extension fields open. These are the fields the API 2
// worker supplies for each input kind (InputEvent in yapfast-plugin-api).
export type Input = SdkInput &
  (
    | { kind: "menu"; action: string; target: string; room?: string; emoji?: Fields }
    | { kind: "widget"; slot: string; id: string; value: string; subject: string }
    | { kind: "dismissed"; slot: string }
    | { kind: "keybind"; action: string }
    | { kind: "overlay_frame"; at_ms: number; pointer?: [number, number]; width: number; height: number }
    | { kind: "overlay_click" | "tab_close"; id: string }
    | { kind: "clicked"; from: string; id: string }
    | { kind: "row_click"; room: string; click: string }
    | { kind: "row_drop"; room: string; zone: string }
    | { kind: "tab_select"; id: string; bookmark?: boolean }
    | { kind: "tab_reorder"; id: string; to: number }
    | { kind: "tab_add" }
    | { kind: "column_click"; entry: string; id: string }
  );
