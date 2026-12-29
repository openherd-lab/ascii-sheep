import assert from "node:assert/strict";
import { test } from "node:test";
import { sheep } from "./sheep.js";

const LEFT = String.raw`
     .@@@@@@.
  ,__@@@@@@@@
 (o  )@@@@@@@@)~
  ${"`"}--'@@@@@@@
      ||  ||`.slice(1);

test("draws a sheep", () => assert.equal(sheep({ wool: 8 }), LEFT));

test("faces right", () => {
  const lines = sheep({ wool: 8, facing: "right" }).split("\n");
  assert.equal(lines[2], "~(@@@@@@@@(  o)");
  assert.equal(lines[4], "    ||  ||");
});

test("faces right as a true mirror image", () => {
  const SWAP = { "(": ")", ")": "(", "`": "'", "'": "`" };
  for (const wool of [8, 25, 40]) {
    const left = sheep({ wool }).split("\n");
    const width = Math.max(...left.map((l) => l.length));
    const mirrored = left.map((l) =>
      [...l.padEnd(width)].reverse().map((c) => SWAP[c] ?? c).join("").trimEnd());
    assert.deepEqual(sheep({ wool, facing: "right" }).split("\n"), mirrored);
  }
});

test("sleeps", () => assert.match(sheep({ asleep: true }), /\(- {2}\)/));

test("keeps its wool between 8 and 40", () => {
  for (const wool of [1, 0, "0", 0.4, -5]) assert.equal(sheep({ wool }), sheep({ wool: 8 }));
  assert.equal(sheep({ wool: 999 }), sheep({ wool: 40 }));
  assert.equal(sheep({ wool: "12" }), sheep({ wool: 12 }));
  for (const wool of ["x", "", null]) assert.equal(sheep({ wool }), sheep());
});

test("speaks, wrapping long lines", () => {
  assert.ok(sheep({ say: "Baa!" }).startsWith(".------.\n| Baa! |\n'------'\n   \\\n"));
  assert.ok(sheep({ say: "baa ".repeat(30) }).split("\n").every((l) => l.length <= 34));
  assert.equal(sheep({ say: "  " }), sheep());
});

test("cuts a word too long for the bubble", () => {
  const lines = sheep({ say: "a".repeat(70) }).split("\n");
  assert.deepEqual(lines.slice(1, 4), [
    `| ${"a".repeat(30)} |`,
    `| ${"a".repeat(30)} |`,
    `| ${"a".repeat(10).padEnd(30)} |`,
  ]);
  assert.ok(sheep({ say: `a${"🐑".repeat(40)}` }).isWellFormed());
});

test("fits the bubble to columns, as wide characters take two", () => {
  const bubble = (say) => sheep({ say }).split("\n").slice(0, -6);
  for (const [say, columns] of [["羊は草", 6], ["안녕 baa", 8], ["ラーメン", 8], ["ｶﾅ", 2], ["ＢＡ", 4], ["🐑!", 3],
    ["👨‍👩‍👧", 2], ["🇫🇷", 2], ["❤️", 2], ["cafe\u0301", 4], ["baa\u200b", 3]]) {
    const border = "-".repeat(columns + 2);
    assert.deepEqual(bubble(say), [`.${border}.`, `| ${say} |`, `'${border}'`], say);
  }
  assert.deepEqual(bubble(`${"羊".repeat(16)} 🐑`).slice(1, 3),
    [`| ${"羊".repeat(15)} |`, `| 羊 🐑${" ".repeat(25)} |`]);
});

test("never cuts a character made of several code points", () => {
  const family = "👨‍👩‍👧";
  assert.ok(sheep({ say: family.repeat(20) }).includes(`| ${family.repeat(15)} |`));
});

test("gives half-width kana's voicing marks a column of their own", () => {
  for (const [say, columns] of [["ｶﾞ", 2], ["ﾊﾟﾝ", 3], ["ｶﾞｷﾞｸﾞ", 6], ["ﾞ", 1]]) {
    assert.equal(sheep({ say }).split("\n")[0], `.${"-".repeat(columns + 2)}.`, say);
  }
});

test("keeps to 30 columns when a word starts with an invisible selector", () => {
  assert.equal(sheep({ say: `${"a".repeat(29)} \ufe0f` }).split("\n")[0], `.${"-".repeat(32)}.`);
});

test("cuts long invisible text quickly", { timeout: 5000 }, () => {
  const start = performance.now();
  sheep({ say: "\u200b".repeat(20000) });
  assert.ok(performance.now() - start < 2000);
});
