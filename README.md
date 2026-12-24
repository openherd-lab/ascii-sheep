# ascii-sheep

A tiny JavaScript library that draws sheep in ASCII. One file, no dependencies, for browsers and Node.
See it at work in [sheep-meadow](https://openherd-lab.github.io/sheep-meadow/).

```js
import { sheep } from "https://cdn.jsdelivr.net/gh/openherd-lab/ascii-sheep@v1.0.3/sheep.js";

console.log(sheep({ wool: 14, say: "Baa!" }));
```

```
.------.
| Baa! |
'------'
   \
     .@@@@@@@@@@@@.
  ,__@@@@@@@@@@@@@@
 (o  )@@@@@@@@@@@@@@)~
  `--'@@@@@@@@@@@@@
      ||        ||
```

`sheep()` returns the drawing as text. In a page, put it in a `<pre>` with `textContent`. Its options:

| Option | Default | What it does |
|---|---|---|
| `wool` | `10` | how wide the wool is, 8 to 40 |
| `facing` | `"left"` | or `"right"` |
| `asleep` | `false` | closes its eye |
| `say` | `""` | what it says, in a bubble up to 30 columns of text wide |

Node can't import from a web address: there, run `npm install github:openherd-lab/ascii-sheep` and
import from `"ascii-sheep"`. `npm test` runs the tests.
