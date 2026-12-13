import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, test } from "node:test";
import { fileURLToPath } from "node:url";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import jsQR from "jsqr";
import { PNG } from "pngjs";

const dir = mkdtempSync(join(tmpdir(), "qroid-mcp-"));
const client = new Client({ name: "test", version: "1.0.0" });
const create = (args) => client.callTool({ name: "create_qr_code", arguments: args });
const scan = (buffer) => {
  const { data, width, height } = PNG.sync.read(buffer);
  return jsQR(new Uint8ClampedArray(data), width, height)?.data;
};

before(() =>
  client.connect(
    new StdioClientTransport({
      command: process.execPath,
      args: [fileURLToPath(new URL("./index.js", import.meta.url))],
    })
  )
);
after(async () => {
  await client.close();
  rmSync(dir, { recursive: true });
});

test("preview scans back to the content", async () => {
  for (const style of ["square", "round"]) {
    const { content } = await create({ content: "https://qroid.com/é", style, color: "#173DA6" });
    assert.equal(scan(Buffer.from(content[0].data, "base64")), "https://qroid.com/é");
  }
});

test("preview stays under 1 MB for every content length", async () => {
  for (let length = 1; length <= 2300; length += 50) {
    const result = await create({ content: "a".repeat(length) });
    assert.ok(!result.isError && JSON.stringify(result).length < 1_000_000, `length ${length}`);
  }
});

test("saves PNG and SVG, and never overwrites", async () => {
  const png = join(dir, "qr.png");
  const svg = join(dir, "qr.svg");
  await create({ content: "hello", save_to: png });
  await create({ content: "hello", save_to: svg });
  assert.equal(scan(readFileSync(png)), "hello");
  assert.match(readFileSync(svg, "utf8"), /^<svg/);

  assert.equal((await create({ content: "other", save_to: png })).isError, true);
  assert.equal(scan(readFileSync(png)), "hello");
});

test("rejects bad input", async () => {
  for (const bad of [
    { content: "" },
    { content: "x", color: "red" },
    { content: "x", save_to: "qr.png" },
    { content: "x", save_to: join(dir, ".bashrc") },
    { content: "a".repeat(5000) },
  ]) {
    assert.equal((await create(bad)).isError, true, JSON.stringify(bad).slice(0, 80));
  }
});
