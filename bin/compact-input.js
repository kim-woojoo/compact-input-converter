#!/usr/bin/env node
"use strict";

const { convert } = require("../src/converter");

async function readStdin() {
  if (process.stdin.isTTY) return "";
  return new Promise((resolve, reject) => {
    let body = "";
    process.stdin.setEncoding("utf8");
    process.stdin.on("data", (chunk) => { body += chunk; });
    process.stdin.on("end", () => resolve(body));
    process.stdin.on("error", reject);
  });
}

function parseArgs(argv) {
  const args = { json: false, stats: false, out: "" };
  const text = [];
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--json") args.json = true;
    else if (arg === "--stats") args.stats = true;
    else if (arg === "--out") {
      args.out = argv[i + 1] || "";
      i += 1;
    } else if (arg === "-h" || arg === "--help") {
      args.help = true;
    } else {
      text.push(arg);
    }
  }
  args.text = text.join(" ");
  return args;
}

function printHelp() {
  process.stdout.write(`compact-input

Usage:
  compact-input '/c 상품 업로드는 됐는데 상세페이지에 이미지가 안 붙어. 배포하지 말고 원인만 찾아줘.'
  echo '/c 이 방식 진짜 토큰 아껴?' | compact-input --json

Options:
  --json     Print compact prompt plus receipt JSON.
  --stats    Print compact prompt plus estimated token stats.
  --out ko   Force output language marker, ko or en.
`);
}

(async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    printHelp();
    return;
  }

  const stdin = await readStdin();
  const input = args.text || stdin;
  const result = convert(input, { out: args.out });

  if (args.json) {
    process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
    return;
  }

  process.stdout.write(`${result.compact}\n`);
  if (args.stats) {
    process.stdout.write(`estimated_tokens ${result.stats.estimatedOriginalTokens} -> ${result.stats.estimatedCompactTokens} delta=${result.stats.estimatedTokenDelta}\n`);
  }
})().catch((error) => {
  process.stderr.write(`${error.stack || error.message}\n`);
  process.exit(1);
});
