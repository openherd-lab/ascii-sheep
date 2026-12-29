const SWAP = { "(": ")", ")": "(", "`": "'", "'": "`" };

const mirror = (line) => [...line].reverse().map((c) => SWAP[c] ?? c).join("");

const graphemes = new Intl.Segmenter(undefined, { granularity: "grapheme" });
const characters = (text) => Array.from(graphemes.segment(text), ({ segment }) => segment);

// What monospace fonts draw two columns wide: emoji, and Unicode's wide East Asian blocks.
const WIDE = new RegExp("[\\p{Emoji_Presentation}\\ufe0f\\u1100-\\u115f\\u2329\\u232a\\u2e80-\\u303e" +
  "\\u3041-\\ua4cf\\ua960-\\ua97c\\uac00-\\ud7a3\\uf900-\\ufaff\\ufe10-\\ufe19\\ufe30-\\ufe6b\\uff01-\\uff60" +
  "\\uffe0-\\uffe6\\u{16fe0}-\\u{18dff}\\u{1aff0}-\\u{1b2ff}\\u{1f200}-\\u{1f265}\\u{20000}-\\u{3fffd}]", "u");
const INVISIBLE = /^[\p{M}\p{Cf}]+$/u;

// Half-width kana's voicing marks join the letter before, but are drawn beside it.
const VOICING = /(?!^)[\uff9e\uff9f]/g;

function columnsOfOne(c) {
  if (INVISIBLE.test(c)) return 0;
  // A selector or mark after a space changes nothing that is drawn.
  if (c.startsWith(" ")) return 1;
  return (WIDE.test(c) ? 2 : 1) + (c.match(VOICING)?.length ?? 0);
}

/** How many columns a text takes in a monospace font. */
const columns = (text) => characters(text).reduce((sum, c) => sum + columnsOfOne(c), 0);

const pad = (text, width) => text + " ".repeat(width - columns(text));

/** Cuts a word into pieces of at most `width` columns, keeping each character whole. */
function cut(word, width) {
  const pieces = [""];
  let used = 0;
  for (const c of characters(word)) {
    const size = columnsOfOne(c);
    if (used + size <= width) pieces[pieces.length - 1] += c;
    else {
      pieces.push(c);
      used = 0;
    }
    used += size;
  }
  return pieces;
}

function wrap(text, width) {
  const lines = [""];
  for (const word of text.split(/\s+/).flatMap((w) => cut(w, width))) {
    const last = lines[lines.length - 1];
    if (!last) lines[lines.length - 1] = word;
    else if (!word) continue;
    else if (columns(last) + 1 + columns(word) <= width) lines[lines.length - 1] += ` ${word}`;
    else lines.push(word);
  }
  return lines;
}

/**
 * Draws a sheep, as lines of text joined by "\n".
 *
 * wool: how wide its wool is, 8 to 40. facing: "left" or "right".
 * asleep: closes its eye. say: what it says, in a bubble above it.
 */
export function sheep({ wool = 10, facing = "left", asleep = false, say = "" } = {}) {
  const asked = Math.round(Number.parseFloat(wool));
  const size = Number.isNaN(asked) ? 10 : Math.min(40, Math.max(8, asked));
  const w = "@".repeat(size);
  let body = [
    `     .${w.slice(2)}.`,
    `  ,__${w}`,
    ` (${asleep ? "-" : "o"}  )${w})~`,
    `  \`--'${w.slice(1)}`,
    `      ||${" ".repeat(size - 6)}||`,
  ];
  const width = size + 8;
  if (facing === "right") body = body.map((line) => mirror(line.padEnd(width)));

  const lines = wrap(String(say), 30);
  if (lines[0]) {
    const inner = Math.max(...lines.map(columns));
    const bubble = [
      `.${"-".repeat(inner + 2)}.`,
      ...lines.map((line) => `| ${pad(line, inner)} |`),
      `'${"-".repeat(inner + 2)}'`,
    ];
    // The tail points at the head; a short bubble moves right to stay above it.
    const right = facing === "right";
    const tail = right ? width - 4 : 3;
    const indent = right ? Math.max(0, tail - inner - 2) : 0;
    body = [...bubble.map((line) => " ".repeat(indent) + line),
      " ".repeat(tail) + (right ? "/" : "\\"), ...body];
  }
  return body.map((line) => line.trimEnd()).join("\n");
}
