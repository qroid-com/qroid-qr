# qroid-mcp

MCP server that lets AI assistants (Claude, Cursor, VS Code and others) create QR codes.

- Free: no account, no API key
- Runs on your machine: the content of your QR codes is not sent to Qroid
- Static QR codes that never expire
- PNG or SVG, `square` or `round`, custom colors

Built by [Qroid](https://qroid.com) on top of [`qroid-qr`](https://www.npmjs.com/package/qroid-qr).

## Install

Requires Node.js 18 or later.

**Claude Code**

```bash
claude mcp add qroid -- npx -y qroid-mcp
```

**Claude Desktop, Cursor and other clients that use `mcpServers`**

```json
{
  "mcpServers": {
    "qroid": {
      "command": "npx",
      "args": ["-y", "qroid-mcp"]
    }
  }
}
```

## Try it

> Create a round blue QR code for https://example.com and save it as an SVG on my desktop.

## Tool: `create_qr_code`

| Parameter | Default | Notes |
| :--- | :--- | :--- |
| `content` | required | URL or text |
| `style` | `square` | `square` or `round` |
| `color` | `#111111` | Hex |
| `background` | `#ffffff` | Hex |
| `eye_frame_color` | same as `color` | Outer ring of the 3 corner eyes |
| `eye_ball_color` | same as `color` | Center of the 3 corner eyes |
| `level` | `M` | Error correction: `L`, `M`, `Q`, `H` |
| `size` | `512` | Approximate size of the saved file, 64 to 2048 px |
| `save_to` | none | Absolute path ending in `.png` or `.svg`. Never overwrites a file. |

Need an editable link, scan statistics, a logo or a frame? Use the [Qroid generator](https://qroid.com/en/generate?utm_source=mcp).

## License

MIT
