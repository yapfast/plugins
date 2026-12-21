import type { Input } from "./input";
export class Press {
  constructor(public id: string) {}
  static of(input: Input) {
    if (input.kind === "clicked" && input.from === "notification") return new Press(input.id);
  }
}
