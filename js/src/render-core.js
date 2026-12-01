const DEFAULTS = {
  size: 256,
  color: "#111111",
  background: "#ffffff",
  shape: "square",
  border: 2,
};

/**
 * @param {string} hex
 * @returns {[number, number, number]}
 */
export function parseHexColor(hex) {
  const h = String(hex || "")
    .trim()
    .replace(/^#/, "");
  const full =
    h.length === 3
      ? h
          .split("")
          .map((c) => c + c)
          .join("")
      : h;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) {
    throw new Error(`Invalid color: ${hex}`);
  }
  const n = parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/**
 * @param {number} n
 * @param {number} padding
 */
export function finderOrigins(n, padding) {
  const p = Math.max(0, padding | 0);
  if (n < p * 2 + 7) return [];
  return [
    [p, p],
    [n - p - 7, p],
    [p, n - p - 7],
  ];
}

/** Finder eyes only (the 3 corner position markers). @param {number} n @param {number} padding */
export function finderEyes(n, padding) {
  return finderOrigins(n, padding).map(([ox, oy]) => ({
    minX: ox,
    maxX: ox + 6,
    minY: oy,
    maxY: oy + 6,
    cx: ox + 3.5,
    cy: oy + 3.5,
    ox,
    oy,
    kind: "finder",
  }));
}

/** @param {number} n @param {number} padding */
export function roundEyes(n, padding) {
  const p = Math.max(0, padding | 0);
  const eyes = finderEyes(n, padding);
  const core = n - 2 * p;
  if (core >= 25) {
    const ac = p + (core - 7);
    eyes.push({
      minX: ac - 2,
      maxX: ac + 2,
      minY: ac - 2,
      maxY: ac + 2,
      cx: ac + 0.5,
      cy: ac + 0.5,
      ox: ac - 2,
      oy: ac - 2,
      kind: "align",
    });
  }
  return eyes;
}

/** @param {number} n @param {ReturnType<typeof roundEyes>} eyes */
export function eyeMask(n, eyes) {
  const mask = new Uint8Array(n * n);
  for (const e of eyes) {
    for (let y = e.minY; y <= e.maxY; y++) {
      for (let x = e.minX; x <= e.maxX; x++) {
        if (x >= 0 && y >= 0 && x < n && y < n) mask[y * n + x] = 1;
      }
    }
  }
  return mask;
}

/** Snap to integer module size (faster + sharper). @returns {[outSize, modulePx]} */
export function snapSize(size, n) {
  const m = Math.max(1, Math.round(size / n));
  return [m * n, m];
}

/**
 * Classic square finder: outer ring + inner 3×3 ball.
 * @param {number} ox
 * @param {number} oy
 * @param {number} module
 * @param {string} frameColor
 * @param {string} ballColor
 * @param {string} background
 */
export function squareFinderSvg(ox, oy, module, frameColor, ballColor, background) {
  const x = ox * module;
  const y = oy * module;
  return (
    `<rect x="${x}" y="${y}" width="${7 * module}" height="${7 * module}" fill="${frameColor}"/>` +
    `<rect x="${x + module}" y="${y + module}" width="${5 * module}" height="${5 * module}" fill="${background}"/>` +
    `<rect x="${x + 2 * module}" y="${y + 2 * module}" width="${3 * module}" height="${3 * module}" fill="${ballColor}"/>`
  );
}

/**
 * @param {{ size: number, data: boolean[][] }} qr
 * @param {{
 *   size: number,
 *   color: string,
 *   background: string,
 *   shape: 'square'|'round',
 *   padding?: number,
 *   eyeFrameColor?: string,
 *   eyeBallColor?: string,
 * }} opts
 */
export function matrixToSvg(qr, opts) {
  const {
    size: reqSize,
    color,
    background,
    shape,
    padding = 2,
    eyeFrameColor = color,
    eyeBallColor = color,
  } = opts;
  const n = qr.size;
  const [pixelSize, module] = snapSize(reqSize, n);
  const data = qr.data;
  const customEyes =
    eyeFrameColor !== color || eyeBallColor !== color;

  if (shape === "round") {
    const eyes = roundEyes(n, padding);
    const mask = eyeMask(n, eyes);
    const parts = [
      `<svg xmlns="http://www.w3.org/2000/svg" width="${pixelSize}" height="${pixelSize}" viewBox="0 0 ${pixelSize} ${pixelSize}">`,
      `<rect width="100%" height="100%" fill="${background}"/>`,
    ];
    for (const e of eyes) {
      const cx = e.cx * module;
      const cy = e.cy * module;
      const radii =
        e.kind === "align" ? [2.5, 1.5, 0.5] : [3.5, 2.5, 1.5];
      const ring = e.kind === "finder" ? eyeFrameColor : color;
      const ball = e.kind === "finder" ? eyeBallColor : color;
      parts.push(
        `<circle cx="${cx}" cy="${cy}" r="${radii[0] * module}" fill="${ring}"/>`,
        `<circle cx="${cx}" cy="${cy}" r="${radii[1] * module}" fill="${background}"/>`,
        `<circle cx="${cx}" cy="${cy}" r="${radii[2] * module}" fill="${ball}"/>`
      );
    }
    const r = module * 0.4;
    let d = "";
    for (let y = 0; y < n; y++) {
      const row = data[y];
      const yOff = y * n;
      for (let x = 0; x < n; x++) {
        if (!row[x] || mask[yOff + x]) continue;
        const cx = (x + 0.5) * module;
        const cy = (y + 0.5) * module;
        d += `M${cx - r},${cy}a${r},${r} 0 1,0 ${r * 2},0a${r},${r} 0 1,0 ${-r * 2},0`;
      }
    }
    if (d) parts.push(`<path fill="${color}" d="${d}"/>`);
    parts.push("</svg>");
    return parts.join("");
  }

  const finders = customEyes ? finderEyes(n, padding) : [];
  const mask = customEyes ? eyeMask(n, finders) : null;
  let d = "";
  for (let y = 0; y < n; y++) {
    const row = data[y];
    const y0 = y * module;
    const yOff = y * n;
    for (let x = 0; x < n; x++) {
      if (!row[x] || (mask && mask[yOff + x])) continue;
      const x0 = x * module;
      d += `M${x0},${y0}h${module}v${module}h${-module}z`;
    }
  }
  const eyeSvg = finders
    .map((e) =>
      squareFinderSvg(e.ox, e.oy, module, eyeFrameColor, eyeBallColor, background)
    )
    .join("");
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${pixelSize}" height="${pixelSize}" viewBox="0 0 ${pixelSize} ${pixelSize}">` +
    `<rect width="100%" height="100%" fill="${background}"/>` +
    (d ? `<path fill="${color}" d="${d}"/>` : "") +
    eyeSvg +
    `</svg>`
  );
}

/**
 * Compact half-block Unicode QR (2 vertical modules per row, white quiet-zone plate).
 * Renders at a true 1:1 square aspect ratio in terminals & GitHub code blocks,
 * and scans reliably on dark backgrounds (dark mode terminals / GitHub).
 * @param {{ data: boolean[][] }} qr
 */
export function matrixToAscii(qr) {
  const data = qr.data;
  const n = data.length;
  const lines = [];
  for (let y = 0; y < n; y += 2) {
    const topRow = data[y];
    const botRow = y + 1 < n ? data[y + 1] : null;
    let s = "";
    for (let x = 0; x < n; x++) {
      const t = topRow[x];
      const b = botRow ? botRow[x] : false;
      s += !t && !b ? "█" : !t && b ? "▀" : t && !b ? "▄" : " ";
    }
    lines.push(s);
  }
  return lines.join("\n");
}

const LEVELS = new Set(["L", "M", "Q", "H"]);

export function normalizeOptions(options = {}) {
  const styleRaw = options.style ?? options.shape;
  const style = styleRaw === "round" ? "round" : "square";
  const size = Math.max(64, Math.min(2048, Number(options.size) || DEFAULTS.size));
  const color =
    options.foreground ||
    options.color ||
    options.dark ||
    DEFAULTS.color;
  const background =
    options.background || options.light || DEFAULTS.background;
  const eyeFrameColor =
    options.eyeFrameColor ||
    options.eyeFrame ||
    options.eyesFrameColor ||
    color;
  const eyeBallColor =
    options.eyeBallColor ||
    options.eyeBall ||
    options.pupilColor ||
    options.eyesBallColor ||
    color;
  const paddingRaw =
    options.padding ?? options.border ?? DEFAULTS.border;
  const padding = Math.max(0, Math.min(16, Number(paddingRaw)));
  const levelRaw = String(options.level || options.ecc || "M").toUpperCase();
  const level = LEVELS.has(levelRaw) ? levelRaw : "M";
  let mask = options.maskPattern ?? options.mask;
  mask = mask == null ? 0 : Number(mask);
  if (!Number.isFinite(mask) || mask < -1 || mask > 7) mask = 0;
  parseHexColor(color);
  parseHexColor(background);
  parseHexColor(eyeFrameColor);
  parseHexColor(eyeBallColor);
  return {
    size,
    color,
    background,
    eyeFrameColor,
    eyeBallColor,
    style,
    shape: style,
    padding,
    border: padding,
    level,
    mask,
  };
}

/** UTF-8 → base64 without Node Buffer (browser / RN). */
export function utf8ToBase64(str) {
  if (typeof Buffer !== "undefined") {
    return Buffer.from(str, "utf8").toString("base64");
  }
  const bytes = new TextEncoder().encode(str);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary);
}

export function svgDataUrl(svg) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
