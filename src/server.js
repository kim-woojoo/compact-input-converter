#!/usr/bin/env node
"use strict";

const http = require("http");
const { convert } = require("./converter");

function parseArgs(argv) {
  const args = {
    host: process.env.COMPACT_INPUT_HOST || "127.0.0.1",
    port: Number(process.env.COMPACT_INPUT_PORT || 8765)
  };
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === "--host") {
      args.host = argv[i + 1] || args.host;
      i += 1;
    } else if (argv[i] === "--port") {
      args.port = Number(argv[i + 1]) || args.port;
      i += 1;
    }
  }
  return args;
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.setEncoding("utf8");
    req.on("data", (chunk) => {
      body += chunk;
      if (body.length > 250_000) req.destroy(new Error("request body too large"));
    });
    req.on("end", () => resolve(body));
    req.on("error", reject);
  });
}

function send(res, status, type, body) {
  res.writeHead(status, {
    "content-type": type,
    "access-control-allow-origin": "*",
    "access-control-allow-methods": "GET, POST, OPTIONS",
    "access-control-allow-headers": "content-type"
  });
  res.end(body);
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const server = http.createServer(async (req, res) => {
    try {
      if (req.method === "OPTIONS") return send(res, 204, "text/plain", "");
      const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);

      if (req.method === "GET" && url.pathname === "/healthz") {
        return send(res, 200, "application/json; charset=utf-8", `${JSON.stringify({ ok: true, name: "compact-input-converter" })}\n`);
      }

      if (req.method !== "POST" || !["/convert", "/convert.txt"].includes(url.pathname)) {
        return send(res, 404, "text/plain; charset=utf-8", "not found\n");
      }

      const body = await readBody(req);
      const result = convert(body, { out: url.searchParams.get("out") || "" });

      if (url.pathname === "/convert.txt") {
        return send(res, 200, "text/plain; charset=utf-8", `${result.compact}\n`);
      }
      return send(res, 200, "application/json; charset=utf-8", `${JSON.stringify(result, null, 2)}\n`);
    } catch (error) {
      return send(res, 500, "text/plain; charset=utf-8", `${error.message}\n`);
    }
  });

  server.listen(args.port, args.host, () => {
    process.stdout.write(`compact-input server listening on http://${args.host}:${args.port}\n`);
  });
}

main().catch((error) => {
  process.stderr.write(`${error.stack || error.message}\n`);
  process.exit(1);
});
