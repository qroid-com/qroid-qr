# qroid-qr

[![npm version](https://img.shields.io/npm/v/qroid-qr?color=173DA6&label=npm)](https://www.npmjs.com/package/qroid-qr)
[![PyPI version](https://img.shields.io/pypi/v/qroid-qr?color=173DA6&label=pypi)](https://pypi.org/project/qroid-qr/)
[![jsDelivr CDN](https://data.jsdelivr.com/v1/package/npm/qroid-qr/badge)](https://www.jsdelivr.com/package/npm/qroid-qr)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)

**Zero-dependency QR code generator** for **Static HTML Sites (`<qroid-qr>`)**, **Node.js**, **React**, **React Native**, **Browser**, and **Python**.

Built by **[Qroid](https://qroid.com)** — ultra-lightweight (**8.4 KB gzip** standalone script / ~15 KB npm pack), sub-millisecond SVG, pure-stdlib PNG, clean `square` / `round` styles, and **separate finder eye colors**.

> **[Live Playground & Docs on Qroid →](https://qroid.com/en/developers)** · Need logos, frames, dynamic URLs, or XLSX bulk QR generation? **[Open Qroid Designer →](https://qroid.com/en/generate)**

---

## Generated Examples

SVG previews below are generated directly by `qroid-qr` (stored in [`./assets`](./assets)):

| `square` (default) | `round` (dots + circle eyes) | Brand colors (`level: "H"`) | Dark mode |
| :---: | :---: | :---: | :---: |
| <img src="./assets/qr-square.svg" width="180" alt="Square QR" /> | <img src="./assets/qr-round.svg" width="180" alt="Round QR" /> | <img src="./assets/qr-brand.svg" width="180" alt="Brand QR" /> | <img src="./assets/qr-dark.svg" width="180" alt="Dark QR" /> |
| `style: "square"` | `style: "round"` | `#173DA6` on `#EEF4FF` | `#F8FAFC` on `#0F172A` |

| Colored eyes (round) | Colored eyes (square) | Rose eyes |
| :---: | :---: | :---: |
| <img src="./assets/qr-eyes-brand.svg" width="180" alt="Brand eye colors" /> | <img src="./assets/qr-eyes-teal.svg" width="180" alt="Teal eye colors" /> | <img src="./assets/qr-eyes-rose.svg" width="180" alt="Rose eye colors" /> |
| frame `#173DA6` · ball `#C2410C` | frame `#0E7490` · ball `#14B8A6` | frame `#BE123C` · ball `#FB7185` |

---

## Packages in this repository

| Directory | Registry | Install | Targets | Runtime deps |
| :--- | :--- | :--- | :--- | :---: |
| [`./js`](./js) | npm / CDN | `npm i qroid-qr` | Static HTML (`<qroid-qr>`), Node, Browser, React, RN, CLI | **0** |
| [`./python`](./python) | PyPI | `pip install qroid-qr` | Python ≥ 3.9, CLI | **0** |
| [`./mcp`](./mcp) | npm | `npx -y qroid-mcp` | MCP server for AI assistants (Claude, Cursor...) | 3 |
| [`./docs`](./docs) | Web | [qroid.com/en/developers](https://qroid.com/en/developers) | Official Interactive Playground & Docs | **0** |

---

## Benchmarks & Footprint

| Metric | Node.js (`js/`) | Python (`python/`) |
| :--- | ---: | ---: |
| Runtime dependencies | **0** | **0** |
| Package size | **15.4 KB** packed (51.6 KB unpacked) | **~51 KB** pure Python |
| ASCII (`256px`) | **~0.29 ms** | **~1.4 ms** |
| SVG (`256px`) | **~0.76 ms** | **~2.0 ms** |
| PNG (`256px`) | **~1.17 ms** | **~2.7 ms** |

Outputs (`svg`, `pngBuffer` / `png_bytes`, `pngBase64`, `svgBase64`, `ascii`) are **computed lazily** — reading `out.ascii` never allocates or compresses a PNG.

---

## Quick Start

### 0. Static HTML Website (No npm, no build step — 8 KB gzip)

Drop one `<script>` tag into any static HTML page (WordPress, Webflow, Shopify, plain `.html`) and use the `<qroid-qr>` Web Component:

```html
<script src="https://cdn.jsdelivr.net/npm/qroid-qr/dist/qroid-qr.min.js"></script>

<qroid-qr
  value="https://qroid.com"
  shape="round"
  size="200"
  color="#111111"
  background="#FFFFFF"
  eye-frame-color="#173DA6"
  eye-ball-color="#C2410C"
  level="H"
></qroid-qr>
```

Or use `window.QroidQr` / `data-qroid-qr` attributes:

```html
<div data-qroid-qr="https://qroid.com" data-style="round" data-size="180"></div>
<script>
  const { svg, svgDataUrl } = QroidQr.createQr("https://qroid.com", { style: "round" });
</script>
```

### 1. Node.js

```js
import { writeFileSync } from "node:fs";
import { createQr } from "qroid-qr";

const qr = createQr("https://qroid.com", {
  style: "round",       // "square" | "round"
  size: 256,            // snapped to integer module multiple
  color: "#111111",     // module / body color
  background: "#FFFFFF",
  eyeFrameColor: "#173DA6", // contour of the 3 corner eyes
  eyeBallColor: "#C2410C",  // center of the 3 corner eyes
  padding: 2,           // quiet zone in modules
  level: "H",           // "L" | "M" | "Q" | "H"
});

writeFileSync("qr.svg", qr.svg);
writeFileSync("qr.png", qr.pngBuffer);
console.log(qr.pngBase64); // data:image/png;base64,...
```

### 2. React (Web)

```jsx
import { QrCode, useQr } from "qroid-qr/react";

export function ShareCard() {
  return (
    <QrCode
      value="https://qroid.com"
      size={192}
      style="round"
      color="#173DA6"
      background="#EEF4FF"
      level="H"
      alt="Scan to open Qroid"
    />
  );
}
```

### 3. React Native

Requires `react-native-svg` as peer dependency (`npm i react-native-svg`).  
Use `shape` (or `qrStyle`) for `"square" | "round"` — `style` stays the standard RN View style prop.

```jsx
import { QrCode } from "qroid-qr/react-native";

export function TicketQr() {
  return (
    <QrCode
      value="https://qroid.com"
      size={200}
      shape="round"
      color="#111111"
      background="#ffffff"
    />
  );
}
```

### 4. Browser (Vanilla JS)

```js
import { createQr } from "qroid-qr/browser";

const { svgDataUrl } = createQr("https://qroid.com", {
  style: "round",
  size: 200,
});
document.querySelector("#qr-img").src = svgDataUrl;
```

### 5. Python

```python
from pathlib import Path
from qroid_qr import create_qr

qr = create_qr(
    "https://qroid.com",
    style="round",        # "square" | "round"
    # eye_frame_color="#173DA6",
    # eye_ball_color="#C2410C",
    size=256,
    color="#173DA6",
    background="#EEF4FF",
    padding=2,
    level="H",            # "L" | "M" | "Q" | "H"
)

Path("qr.svg").write_text(qr.svg, encoding="utf-8")
Path("qr.png").write_bytes(qr.png_bytes)
print(qr.png_base64)      # data:image/png;base64,...
```

---

## CLI & Terminal ASCII

Both Node (`npx qroid-qr`) and Python (`python -m qroid_qr` / `qroid-qr`) expose the same CLI:

```bash
# Print terminal QR
npx qroid-qr "qroid.com" --ascii

# Save styled SVG + PNG
npx qroid-qr "https://qroid.com" --style round --color "#173DA6" --background "#EEF4FF" --level H --svg qr.svg --png qr.png

# Color only the 3 finder eyes (frame + ball), keep modules dark
npx qroid-qr "https://qroid.com" --style round --color "#111111" --eye-frame "#173DA6" --eye-ball "#C2410C" --svg qr-eyes.svg
```

Generated terminal output (`qroid-qr` renders compact half-block Unicode in real terminals):

<img src="./assets/terminal-preview.svg" width="460" alt="Terminal QR preview" />

---

## Options Reference

| Option | Default | Description |
| :--- | :--- | :--- |
| `style` / `shape` | `"square"` | `"square"` (classic blocks) or `"round"` (dots + concentric circle eyes). Note: React Native component uses `shape` / `qrStyle`. |
| `size` | `256` | Target pixel width/height (`64`–`2048`), snapped to nearest integer multiple of QR modules for crisp rendering. |
| `color` / `foreground` | `"#111111"` | Module / body hex color (`#rgb` or `#rrggbb`). Does **not** force the eye colors when those are set separately. |
| `background` | `"#ffffff"` | Background hex color (`#rgb` or `#rrggbb`). |
| `eyeFrameColor` / `eyeFrame` | same as `color` | Outer ring / contour of the **3 corner finder eyes** only. |
| `eyeBallColor` / `eyeBall` / `pupilColor` | same as `color` | Inner ball / pupil of the **3 corner finder eyes** only. |
| `padding` / `border` | `2` | Quiet zone in modules (`0`–`16`). |
| `level` / `ecc` | `"M"` | Error correction: `"L"` (7%), `"M"` (15%), `"Q"` (25%), `"H"` (30%). |
| `mask` | `0` | `0`–`7` fixed mask (fast default) or `-1` full 8-mask penalty scan. |

### How to color only the eyes (not the whole QR)

Keep `color` for the data modules, then set `eyeFrameColor` (contour) and `eyeBallColor` (center):

```js
createQr("https://qroid.com", {
  style: "round",
  color: "#111111",
  eyeFrameColor: "#173DA6",
  eyeBallColor: "#C2410C",
});
```

```html
<qroid-qr
  value="https://qroid.com"
  shape="round"
  color="#111111"
  eye-frame-color="#173DA6"
  eye-ball-color="#C2410C"
></qroid-qr>
```

```python
create_qr(
    "https://qroid.com",
    style="round",
    color="#111111",
    eye_frame_color="#173DA6",
    eye_ball_color="#C2410C",
)
```

This recolors **only** the three corner finder markers. Alignment patterns and data modules stay on `color`.

---

## License

MIT © [Qroid](https://qroid.com) — see [LICENSE](./LICENSE). QR matrix encoder adapted from Project Nayuki / `uqr` (MIT).
