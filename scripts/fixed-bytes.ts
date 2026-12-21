// Bun runs this macro at build time. Keep signatures readable in the source.
export function fixedBytes(text: string) {
  return [...new TextEncoder().encode(text)];
}
