import assert from "node:assert/strict";
import { test } from "node:test";
import { createQr } from "../src/index.js";

test("square svg + png + ascii + level", () => {
  const out = createQr("https://qroid.com", {
    size: 128,
    style: "square",
    color: "#111111",
    background: "#ffffff",
    padding: 3,
    level: "H",
  });
  assert.match(out.svg, /^<svg /);
  assert.match(out.pngBase64, /^data:image\/png;base64,/);
  assert.match(out.svgBase64, /^data:image\/svg\+xml;base64,/);
  assert.ok(out.pngBuffer.length > 100);
  assert.ok(out.ascii.includes("██"));
  assert.equal(out.style, "square");
  assert.equal(out.level, "H");
  assert.equal(out.padding, 3);
});

test("round style + foreground alias", () => {
  const out = createQr("hello", {
    size: 128,
    style: "round",
    foreground: "#173DA6",
  });
  assert.match(out.svg, /<circle /);
  assert.equal(out.style, "round");
  assert.ok(out.ascii.includes("██"));
});

test("rejects empty text", () => {
  assert.throws(() => createQr(""), /required/);
});

test("custom eye frame + eye ball colors (square + round)", () => {
  const square = createQr("https://qroid.com", {
    size: 128,
    style: "square",
    color: "#111111",
    eyeFrameColor: "#173DA6",
    eyeBallColor: "#C2410C",
  });
  assert.match(square.svg, /fill="#173DA6"/);
  assert.match(square.svg, /fill="#C2410C"/);
  assert.ok(square.pngBuffer.length > 100);

  const round = createQr("https://qroid.com", {
    size: 128,
    style: "round",
    color: "#0B1220",
    eyeFrame: "#0E7490",
    pupilColor: "#BE123C",
  });
  assert.match(round.svg, /fill="#0E7490"/);
  assert.match(round.svg, /fill="#BE123C"/);
  assert.match(round.svg, /<circle /);
});
