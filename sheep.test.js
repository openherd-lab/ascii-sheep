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
  assert.equal(lines[4], "   ||  ||");
});

test("sleeps", () => assert.match(sheep({ asleep: true }), /\(- {2}\)/));

test("keeps its wool between 8 and 40", () => {
  assert.equal(sheep({ wool: 1 }), sheep({ wool: 8 }));
  assert.equal(sheep({ wool: 999 }), sheep({ wool: 40 }));
  assert.equal(sheep({ wool: "x" }), sheep());
});

test("speaks, wrapping long lines", () => {
  assert.ok(sheep({ say: "Baa!" }).startsWith(".------.\n| Baa! |\n'------'\n   \\\n"));
  assert.ok(sheep({ say: "baa ".repeat(30) }).split("\n").every((l) => l.length <= 34));
  assert.equal(sheep({ say: "  " }), sheep());
});
