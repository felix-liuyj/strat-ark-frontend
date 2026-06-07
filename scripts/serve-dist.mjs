import { createServer } from "node:http";
import { createReadStream, existsSync, statSync } from "node:fs";
import { extname, normalize, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const DIST_DIR = resolve(fileURLToPath(new URL("../dist", import.meta.url)));
const HOST = process.env.HOST || "0.0.0.0";
const PORT = readPort(process.env.PORT || process.env.VITE_PREVIEW_PORT, 3000);

const MIME_TYPES = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".map": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
};

function readPort(value, fallback) {
  const port = Number(value);
  return Number.isInteger(port) && port > 0 ? port : fallback;
}

function isInsideDist(filePath) {
  return filePath === DIST_DIR || filePath.startsWith(`${DIST_DIR}${sep}`);
}

function resolveRequestPath(requestUrl) {
  let pathname = "/";
  try {
    pathname = decodeURIComponent(new URL(requestUrl, "http://localhost").pathname);
  } catch {
    return null;
  }
  const normalized = normalize(pathname).replace(/^(\.\.[/\\])+/, "");
  const candidate = resolve(DIST_DIR, `.${normalized}`);
  if (!isInsideDist(candidate)) return null;
  if (existsSync(candidate) && statSync(candidate).isFile()) return candidate;
  return extname(pathname) ? null : resolve(DIST_DIR, "index.html");
}

function getHeaders(filePath) {
  const ext = extname(filePath);
  const headers = { "Content-Type": MIME_TYPES[ext] || "application/octet-stream" };
  headers["Cache-Control"] = filePath.includes("/assets/") ? "public, max-age=31536000, immutable" : "no-cache";
  return headers;
}

function sendFile(request, response, filePath) {
  response.writeHead(200, getHeaders(filePath));
  if (request.method === "HEAD") {
    response.end();
    return;
  }
  createReadStream(filePath).pipe(response);
}

const server = createServer((request, response) => {
  if (request.method !== "GET" && request.method !== "HEAD") {
    response.writeHead(405).end();
    return;
  }
  const filePath = resolveRequestPath(request.url || "/");
  if (!filePath) {
    response.writeHead(404).end("Not found");
    return;
  }
  sendFile(request, response, filePath);
});

server.listen(PORT, HOST, () => {
  console.log(`StratArk frontend serving dist at http://${HOST}:${PORT}`);
});
