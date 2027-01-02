// api/display.js
// GET /display?text=안녕하세요
// Uploads a PNG image to Vercel Blob and returns its URL in JSON.

const { Resvg } = require("@resvg/resvg-js");
const { put } = require("@vercel/blob");
const path = require("node:path");

function escapeXML(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&apos;"
  })[char]);
}

function wrapText(text, maxChars = 22) {
  const lines = [];
  for (const sourceLine of String(text).split(/\r?\n/)) {
    if (!sourceLine) {
      lines.push("");
      continue;
    }

    let line = "";
    for (const char of Array.from(sourceLine)) {
      if (Array.from(line).length >= maxChars) {
        lines.push(line);
        line = "";
      }
      line += char;
    }
    lines.push(line);
  }
  return lines.length ? lines : [""];
}

function createSvg(text) {
  const lines = wrapText(text);
  const width = 1200;
  const fontSize = (lines.length > 8 ? 42 : 56) * 1.5;
  const lineHeight = Math.round(fontSize * 1.5);
  const height = Math.max(675, 160 + lines.length * lineHeight);
  const firstY = Math.round((height - lines.length * lineHeight) / 2 + fontSize);

  const tspans = lines.map((line, index) =>
    `<tspan x="${width / 2}" y="${firstY + index * lineHeight}">${escapeXML(line)}</tspan>`
  ).join("");

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
    <defs>
      <pattern id="watermark" width="300" height="110" patternUnits="userSpaceOnUse"
        patternTransform="rotate(-30)">
        <text x="20" y="70" font-family="'Noto Sans KR', sans-serif" font-size="40"
          font-weight="400" fill="#ffee00" fill-opacity="0.6">TeamCloud</text>
      </pattern>
    </defs>
    <rect width="100%" height="100%" fill="#000000"/>
    <text font-family="'Black Han Sans', sans-serif" font-size="${fontSize}" font-weight="600"
      fill="#ffffff" text-anchor="middle">${tspans}</text>
    <rect width="100%" height="100%" fill="url(#watermark)"/>
  </svg>`;
}

module.exports = async function handler(req, res) {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ ok: false, error: "Method Not Allowed" });
  }

  const url = new URL(req.url, `https://${req.headers.host || "localhost"}`);
  if (url.pathname === "/health" || url.searchParams.get("health") === "1") {
    return res.status(200).json({ ok: true, service: "DisplayAPI", output: "url" });
  }

  const text = typeof req.query?.text === "string"
    ? req.query.text
    : url.searchParams.get("text") || "";

  if (!text.trim()) {
    return res.status(400).json({
      ok: false,
      error: "text 파라미터를 입력해주세요.",
      example: "/display?text=안녕하세요"
    });
  }

  try {
    const svg = createSvg(text);
    const png = new Resvg(svg, {
      fitTo: { mode: "width", value: 1200 },
      font: {
        fontFiles: [
          path.join(process.cwd(), "fonts", "BlackHanSans-Regular.ttf"),
          path.join(process.cwd(), "fonts", "NotoSansKR-Regular.ttf"),
        ]
      }
    }).render().asPng();

    const blob = await put("display/image.png", Buffer.from(png), {
      access: "public",
      contentType: "image/png",
      addRandomSuffix: true
    });

    return res.status(200).json({
      ok: true,
      mimeType: "image/png",
      url: blob.url
    });
  } catch (error) {
    console.error("DisplayAPI image generation or upload failed:", error);
    return res.status(500).json({ ok: false, error: "이미지 생성 또는 업로드에 실패했습니다." });
  }
};
