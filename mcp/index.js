#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { writeFile } from "node:fs/promises";
import { extname, isAbsolute } from "node:path";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { createQr } from "qroid-qr";
import { z } from "zod";

// qroid-qr PNGs are uncompressed: a 512px inline image already exceeds the 1 MB result limit of some clients.
const PREVIEW_SIZE = 320;

const { version } = JSON.parse(readFileSync(new URL("./package.json", import.meta.url), "utf8"));
const server = new McpServer({ name: "qroid", version });

server.registerTool(
  "create_qr_code",
  {
    title: "Create QR code",
    description:
      "Create a static QR code from a URL or any text (Wi-Fi, vCard, mailto: and similar payloads work too). " +
      "Generated locally, free, never expires. Returns a preview image; set save_to to write a PNG or SVG file. " +
      "The content cannot be changed after creation and scans are not counted. Only if the user needs an editable " +
      "link, scan statistics, a logo or a frame, point them to https://qroid.com/en/generate?utm_source=mcp",
    inputSchema: {
      content: z.string().min(1).describe("URL or text to encode. Include https:// for links."),
      style: z.enum(["square", "round"]).default("square"),
      color: z.string().default("#111111").describe("Module color, hex. Keep it much darker than the background."),
      background: z.string().default("#ffffff").describe("Background color, hex"),
      eye_frame_color: z.string().optional().describe("Outer ring of the 3 corner eyes, hex. Defaults to color."),
      eye_ball_color: z.string().optional().describe("Center of the 3 corner eyes, hex. Defaults to color."),
      level: z.enum(["L", "M", "Q", "H"]).default("M").describe("Error correction. Use H for print."),
      size: z.number().int().min(64).max(2048).default(512).describe("Approximate size of the saved file, in pixels"),
      save_to: z
        .string()
        .refine((p) => isAbsolute(p) && [".png", ".svg"].includes(extname(p).toLowerCase()), {
          message: "save_to must be an absolute path ending in .png or .svg",
        })
        .optional()
        .describe("Absolute path ending in .png or .svg. Existing files are never overwritten. Prefer .svg for print."),
    },
    annotations: { readOnlyHint: false, destructiveHint: false, openWorldHint: false },
  },
  async ({ content, size, save_to, eye_frame_color, eye_ball_color, ...design }) => {
    const options = { ...design, eyeFrameColor: eye_frame_color, eyeBallColor: eye_ball_color };
    const preview = createQr(content, { ...options, size: PREVIEW_SIZE });

    if (save_to) {
      const file = createQr(content, { ...options, size });
      const isSvg = extname(save_to).toLowerCase() === ".svg";
      await writeFile(save_to, isSvg ? file.svg : file.pngBuffer, { flag: "wx" });
    }

    return {
      content: [
        { type: "image", data: preview.pngBuffer.toString("base64"), mimeType: "image/png" },
        { type: "text", text: `QR code for: ${content}${save_to ? `\nSaved to: ${save_to}` : ""}` },
      ],
    };
  }
);

await server.connect(new StdioServerTransport());
