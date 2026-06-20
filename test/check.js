"use strict";

const assert = require("assert");
const { spawnSync } = require("child_process");
const { convert } = require("../src/converter");

const cases = [
  {
    name: "product detail image diagnosis keeps guard",
    input: "/c 상품 업로드는 됐는데 상세페이지에 이미지가 안 붙어. 배포하지 말고 원인만 찾아줘.",
    compact: "diag product.detail.img upload_ok img_missing root_cause no_deploy ko"
  },
  {
    name: "referential Spark question keeps referent",
    input: "/c 이걸 뒤에서 spark가 처리해주는거야?",
    compact: "ask compact.input.converter whether_spark_handles_referenced_strategy_behind_scenes ko"
  },
  {
    name: "short everyday token question remains ask",
    input: "/c 근데 정말 이게 토큰 효율을 높일 수 있는건가?",
    compact: "ask compact.input.converter is_token_efficiency_increase_real ko"
  },
  {
    name: "warehouse memo metaphor stays short reply",
    input: "/c 말은 짧게 한다. 짐은 창고에 둔다. 진행상황은 메모 한 장으로 남긴다. 이 답변 짧게 써줘.",
    compact: "write compact.input.compaction short_reply warehouse_baggage_progress_memo ko"
  }
];

for (const item of cases) {
  const result = convert(item.input);
  assert.strictEqual(result.compact, item.compact, item.name);
  assert.ok(result.stats.estimatedCompactTokens <= result.stats.estimatedOriginalTokens, `${item.name}: expected non-negative token estimate gain`);
}

const cli = spawnSync(process.execPath, ["bin/compact-input.js", cases[0].input], {
  cwd: require("path").resolve(__dirname, ".."),
  encoding: "utf8"
});
assert.strictEqual(cli.status, 0, cli.stderr);
assert.strictEqual(cli.stdout.trim(), cases[0].compact);

const totalOriginal = cases.reduce((sum, item) => sum + convert(item.input).stats.estimatedOriginalTokens, 0);
const totalCompact = cases.reduce((sum, item) => sum + convert(item.input).stats.estimatedCompactTokens, 0);
const delta = totalOriginal - totalCompact;

console.log("promise: compress user input before model submission");
console.log("check: exact compact outputs for core examples plus CLI smoke");
console.log(`receipt: keep delta_estimated_tokens=${delta} original=${totalOriginal} compact=${totalCompact}`);
console.log(`TEREO_METRIC estimated_token_delta ${delta} higher tokens`);
