// Works out what a cell shows. Knows + - * / ( ) %, cells (B4), ranges (B4:B9) and the functions below.
const FUNCTIONS = {
  SUM: (list) => list.reduce((sum, value) => sum + value, 0),
  AVERAGE: (list) => (list.length ? FUNCTIONS.SUM(list) / list.length : 0),
  MIN: (list) => (list.length ? Math.min(...list) : 0),
  MAX: (list) => (list.length ? Math.max(...list) : 0),
  COUNT: (list) => list.length,
};
const TOKEN = /\s*(?:(\d+(?:\.\d+)?)|([A-Z]+)(\d+)|([A-Z]+)|([-+*/(),:%]))/y;
const isNumber = (text) => /^-?\d+(\.\d+)?$/.test(text.trim());

function split(text) {
  const tokens = [];
  TOKEN.lastIndex = 0;
  while (TOKEN.lastIndex < text.length) {
    const found = TOKEN.exec(text);
    if (!found) throw new Error("Cannot read this");
    const [, number, column, row, name, sign] = found;
    tokens.push(number ? { number: Number(number) } : column ? { column, row: Number(row) } : name ? { name } : { sign });
  }
  return tokens;
}

/** The value of one cell: a number, text, or "". Throws an Error with a short reason. */
export function valueOf(cells, id, seen = []) {
  if (seen.includes(id)) throw new Error("Goes in circles");
  const raw = cells[id] ?? "";
  if (!raw.startsWith("=")) return isNumber(raw) ? Number(raw) : raw;
  const path = [...seen, id];
  const tokens = split(raw.slice(1).trimEnd().toUpperCase());
  let at = 0;
  const is = (sign) => tokens[at]?.sign === sign;
  const need = (sign) => { if (!is(sign)) throw new Error(`Missing ${sign}`); at += 1; };
  const number = (key) => {
    const value = valueOf(cells, key, path);
    if (value === "") return 0;
    if (typeof value !== "number") throw new Error(`${key} is text`);
    return value;
  };
  const range = (from, to) => {
    const list = [];
    const [left, right] = [from.column.charCodeAt(0), to.column.charCodeAt(0)].sort((a, b) => a - b);
    const [top, bottom] = [from.row, to.row].sort((a, b) => a - b);
    // shortcut: columns A to Z and 200 rows, raise when a sheet grows past that.
    if (from.column.length > 1 || to.column.length > 1 || bottom > 200) throw new Error("Range too big");
    for (let column = left; column <= right; column += 1) for (let row = top; row <= bottom; row += 1) {
      const value = valueOf(cells, String.fromCharCode(column) + row, path);
      if (typeof value === "number") list.push(value);
    }
    return list;
  };
  const input = () => {
    const [from, colon, to] = tokens.slice(at, at + 3);
    if (from?.column && colon?.sign === ":" && to?.column) { at += 3; return range(from, to); }
    return [sum()];
  };
  const single = () => {
    const token = tokens[at];
    at += 1;
    if (!token) throw new Error("Not finished");
    if (token.number !== undefined) return token.number;
    if (token.column) return number(token.column + token.row);
    if (token.sign === "-") return -single();
    if (token.sign === "(") { const value = sum(); need(")"); return value; }
    if (token.name) {
      const run = FUNCTIONS[token.name];
      if (!run) throw new Error(`No ${token.name} here`);
      need("(");
      const list = input();
      while (is(",")) { at += 1; list.push(...input()); }
      need(")");
      return run(list);
    }
    throw new Error("Cannot read this");
  };
  const part = () => { let value = single(); while (is("%")) { at += 1; value /= 100; } return value; };
  const times = () => {
    let value = part();
    while (is("*") || is("/")) {
      const divide = is("/");
      at += 1;
      const next = part();
      if (divide && next === 0) throw new Error("Divides by zero");
      value = divide ? value / next : value * next;
    }
    return value;
  };
  function sum() {
    let value = times();
    while (is("+") || is("-")) { const minus = is("-"); at += 1; const next = times(); value += minus ? -next : next; }
    return value;
  }
  const result = sum();
  if (at < tokens.length) throw new Error("Cannot read this");
  return result;
}
