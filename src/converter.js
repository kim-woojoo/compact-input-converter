"use strict";

const DEFAULT_PREFIX = "/c";
const MAX_FIELDS = 18;

function convert(input, options = {}) {
  const raw = String(input || "");
  const prefix = options.prefix || DEFAULT_PREFIX;
  const text = stripPrefix(raw, prefix).trim();
  const out = detectOutputLanguage(text, options.out);
  const task = detectTask(text);
  const target = detectTarget(text);
  const fields = [task, target, ...detectPredicates(text, task), ...detectGuards(text), out];
  const compact = dedupe(fields.filter(Boolean)).slice(0, MAX_FIELDS).join(" ");
  const stats = estimateSavings(raw, compact);

  return {
    compact,
    stats,
    receipt: {
      promise: "compress user input before model submission",
      check: "preserve task, target, guard, and output language while reducing prompt size",
      outcome: stats.estimatedTokenDelta > 0 ? "keep" : "hold"
    }
  };
}

function stripPrefix(value, prefix = DEFAULT_PREFIX) {
  const text = String(value || "");
  const pattern = new RegExp(`^\\s*${escapeRegExp(prefix)}(?:\\s+|$)`, "i");
  return text.replace(pattern, "");
}

function detectOutputLanguage(text, forced) {
  if (forced) return String(forced).toLowerCase().startsWith("en") ? "en" : "ko";
  return /[가-힣]/.test(text) ? "ko" : "en";
}

function detectTask(text) {
  const value = normalize(text);
  if (/(비판|critic|critique|weakness|risk|문제점)/i.test(value)) return "critique";
  if (/(설계|design|architecture|architect|plan)/i.test(value)) return "design";
  if (/(패치|수정|고쳐|고쳐줘|fix|patch|apply|적용)/i.test(value)) return "fix";
  if (/(비교|compare|choose|better|차이)/i.test(value)) return "compare";
  if (/(요약|summarize|summary)/i.test(value)) return "summarize";
  if (/(작성|써줘|write|rewrite|문구)/i.test(value)) return "write";
  if (/(검증|확인|verify|confirm|test)/i.test(value)) return "verify";
  if (/(원인|왜|안\s*돼|안됨|버그|오류|에러|missing|fail|failed|debug|diagnose|root cause)/i.test(value)) return "diag";
  return "ask";
}

function detectTarget(text) {
  const value = normalize(text);
  if (/(상품|product).*(상세|detail).*(이미지|image|img)|상세페이지.*이미지|detail.*img/i.test(value)) {
    return "product.detail.img";
  }
  if (/(카드|영수증|지출|돈|배달비|생활비|receipt|spending|expense|card)/i.test(value)) {
    return "personal.spending";
  }
  if (/(여행|일정|휴가|제주|trip|travel|itinerary|vacation)/i.test(value)) {
    return "travel.plan";
  }
  if (/(context virtualization|state compaction|answer state|컨텍스트|가상화|진행상황|메모|창고|짐)/i.test(value)) {
    return "compact.input.compaction";
  }
  if (/(compact|converter|변환|토큰|token|spark|스파크|입력|prompt|프롬프트)/i.test(value)) {
    return "compact.input.converter";
  }
  if (/(log|로그)/i.test(value)) return "log";
  if (/(contract|계약서)/i.test(value)) return "contract";
  return "user.request";
}

function detectPredicates(text, task) {
  const value = normalize(text);
  const predicates = [];

  if (/(상품|product).*(업로드|upload).*(됐|ok|success)/i.test(value)) predicates.push("upload_ok");
  if (/(상세|detail).*(이미지|image|img).*(안\s*붙|missing|not attached|없)/i.test(value)) predicates.push("img_missing");
  if (/(원인|root cause|cause)/i.test(value)) predicates.push("root_cause");
  if (/(카드|영수증|지출|돈|배달비|생활비|receipt|spending|expense|card)/i.test(value)) predicates.push("find_money_leak");
  if (/(많이\s*썼|많이\s*나온|샜|high spend|overspend|over budget)/i.test(value)) predicates.push("high_spend");
  if (/(여행|일정|휴가|제주|trip|travel|itinerary|vacation)/i.test(value)) predicates.push("travel_plan");
  if (/(여유|느긋|빡빡|relaxed|too tight|less rushed)/i.test(value)) predicates.push("choose_relaxed_plan");

  if (/(이걸|이거|그걸|그거|위에|방금|previous|above|this|that)/i.test(value) &&
      /(spark|스파크)/i.test(value) &&
      /(뒤에서|behind|자동|auto|처리|handle|process)/i.test(value)) {
    predicates.push("whether_spark_handles_referenced_strategy_behind_scenes");
  }

  if (/(토큰|token).*(효율|절약|아껴|save|saving|reduce)/i.test(value)) {
    predicates.push("is_token_efficiency_increase_real");
  }
  if (/(첫|first).*(입력|input).*(기하|폭발|exponential)|exponential/i.test(value)) {
    predicates.push("why_first_input_only_reduction_not_exponential");
  }
  if (task !== "write" && /(context virtualization|컨텍스트.*가상화)/i.test(value)) predicates.push("explain_context_virtualization");
  if (task !== "write" && /(answer.*state|state.*compaction|진행상황.*메모|메모.*남긴)/i.test(value)) predicates.push("explain_answer_state_compaction");
  if (/(말은\s*짧게|짐은\s*창고|메모\s*한\s*장|warehouse|baggage|progress memo)/i.test(value)) {
    predicates.push("short_reply", "warehouse_baggage_progress_memo");
  }
  if (/(모든\s*앱|모든\s*웹|all apps|all web|any app)/i.test(value)) predicates.push("can_work_all_apps_web");
  if (/(레이턴시|latency|느려|지연|delay)/i.test(value)) predicates.push("reduce_latency");

  if (task === "critique") predicates.push("judge_weaknesses");
  if (task === "design") predicates.push("design_default_path");
  if (!predicates.length) predicates.push(defaultPredicateForTask(task));

  return predicates;
}

function detectGuards(text) {
  const value = normalize(text);
  const guards = [];
  if (/(배포하지|배포.*말|no deploy|do not deploy|don't deploy)/i.test(value)) guards.push("no_deploy");
  if (/(삭제하지|삭제.*말|no delete|do not delete|don't delete)/i.test(value)) guards.push("no_delete");
  if (/(운영.*건드리지|프로덕션.*건드리지|no prod|production.*do not touch)/i.test(value)) guards.push("no_prod");
  return guards;
}

function defaultPredicateForTask(task) {
  switch (task) {
    case "diag": return "root_cause";
    case "fix": return "apply_fix";
    case "compare": return "choose_better";
    case "critique": return "judge_weaknesses";
    case "design": return "design_default_path";
    case "verify": return "verify_claim";
    case "summarize": return "summarize_key_points";
    case "write": return "write_short_reply";
    default: return "answer_question";
  }
}

function estimateSavings(original, compact) {
  const originalChars = String(original || "").trim().length;
  const compactChars = String(compact || "").trim().length;
  const originalTokens = estimateTokens(original);
  const compactTokens = estimateTokens(compact);
  return {
    originalChars,
    compactChars,
    estimatedOriginalTokens: originalTokens,
    estimatedCompactTokens: compactTokens,
    estimatedTokenDelta: originalTokens - compactTokens,
    estimatedTokenReductionRatio: originalTokens > 0
      ? Number(((originalTokens - compactTokens) / originalTokens).toFixed(3))
      : 0
  };
}

function estimateTokens(text) {
  const value = String(text || "").trim();
  if (!value) return 0;
  const asciiWords = value.match(/[a-z0-9_.:-]+/gi) || [];
  const hangulChars = value.match(/[가-힣]/g) || [];
  const other = value.replace(/[a-z0-9_.:-]+/gi, "").replace(/[가-힣\s]/g, "");
  return Math.max(1, Math.ceil(asciiWords.length * 1.15 + hangulChars.length * 0.55 + other.length * 0.4));
}

function normalize(value) {
  return String(value || "").replace(/\s+/g, " ").trim();
}

function dedupe(values) {
  const seen = new Set();
  const out = [];
  for (const value of values) {
    const field = slug(value);
    if (!field || seen.has(field)) continue;
    seen.add(field);
    out.push(field);
  }
  return out;
}

function slug(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9_.:-]+/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_|_$/g, "");
}

function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

module.exports = {
  convert,
  stripPrefix,
  estimateTokens,
  estimateSavings
};
