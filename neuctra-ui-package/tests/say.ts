/** What a page reported, read by the tests as `logs(p)`. */
const log: string[] = ((window as any).log = []);
export const say = (...parts: unknown[]) =>
  log.push(parts.map((p) => (typeof p === "string" ? p : JSON.stringify(p))).join(" "));
