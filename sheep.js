const SWAP = { "(": ")", ")": "(", "`": "'", "'": "`" };

const mirror = (line) => [...line].reverse().map((c) => SWAP[c] ?? c).join("");

function wrap(text, width) {
  const lines = [""];
  // A word wider than the bubble is cut into pieces; "u" keeps emoji whole.
  const pieces = new RegExp(`.{1,${width}}`, "gu");
  for (const word of text.split(/\s+/).flatMap((w) => w.match(pieces) ?? [])) {
    const last = lines[lines.length - 1];
    if (!last) lines[lines.length - 1] = word;
    else if (last.length + 1 + word.length <= width) lines[lines.length - 1] += ` ${word}`;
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
  const size = Math.min(40, Math.max(8, Math.round(Number(wool)) || 10));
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
    const inner = Math.max(...lines.map((line) => line.length));
    const bubble = [
      `.${"-".repeat(inner + 2)}.`,
      ...lines.map((line) => `| ${line.padEnd(inner)} |`),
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
