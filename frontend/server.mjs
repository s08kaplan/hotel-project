import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { Readable } from "node:stream";
import { fileURLToPath } from "node:url";
import serverEntry from "./dist/server/server.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const clientDir = path.resolve(__dirname, "dist/client");
const port = Number(process.env.PORT || 3000);
const fetchHandler = serverEntry?.fetch ?? serverEntry?.default?.fetch ?? serverEntry;

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".json": "application/json",
  ".woff2": "font/woff2",
};

http
  .createServer(async (req, res) => {
    try {
      const urlPath = decodeURIComponent((req.url || "/").split("?")[0]);
      const candidate = path.resolve(clientDir, "." + urlPath);
      const insideClient = candidate.startsWith(clientDir + path.sep);

      if (insideClient && fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
        const ext = path.extname(candidate);
        res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
        fs.createReadStream(candidate).pipe(res);
        return;
      }

      const origin = `http://127.0.0.1:${port}`;
      const method = req.method || "GET";
      const hasBody = method !== "GET" && method !== "HEAD";
      const request = new Request(new URL(req.url || "/", origin), {
        method,
        headers: req.headers,
        body: hasBody ? req : undefined,
        duplex: hasBody ? "half" : undefined,
      });

      const response = await fetchHandler(request);
      res.statusCode = response.status;

      const setCookies = response.headers.getSetCookie?.() ?? [];
      for (const [key, value] of response.headers) {
        if (key.toLowerCase() !== "set-cookie") res.setHeader(key, value);
      }
      if (setCookies.length) res.setHeader("Set-Cookie", setCookies);

      if (response.body) {
        Readable.fromWeb(response.body).pipe(res);
      } else {
        res.end();
      }
    } catch (err) {
      console.error("SSR server error:", err);
      if (!res.headersSent) res.writeHead(500, { "Content-Type": "text/plain" });
      res.end("Internal Server Error");
    }
  })
  .listen(port, "0.0.0.0", () => {
    console.log(`Frontend listening on http://0.0.0.0:${port}`);
  });