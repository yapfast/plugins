/** Non-secret names and UI choices. QuickJS seeds each plugin context. */
export function randomIndex(size: number) {
  return Math.floor(Math.random() * size);
}

export function randomString(alphabet: string, length: number) {
  const chars = Array.from(alphabet);
  let result = "";
  for (let i = 0; i < length; i++) result += chars[randomIndex(chars.length)] ?? "";
  return result;
}
