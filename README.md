# Compact Input Converter

Turn natural user prompts into compact task prompts **before** they are sent to an LLM.

The goal is simple:

```text
Say less.
Store baggage outside the prompt.
Keep progress as one small memo.
```

This project starts with the first part: a small, local, zero-dependency converter that rewrites common user requests into compact positional prompts.

## Quick Start

```bash
git clone https://github.com/kim-woojoo/compact-input-converter.git
cd compact-input-converter
npm test
```

Try the CLI:

```bash
node bin/compact-input.js '/c 이번 달 카드 내역을 봤는데 배달비가 너무 많이 나온 것 같아. 어디서 돈이 샜는지 원인만 찾아줘.'
```

Output:

```text
diag personal.spending root_cause find_money_leak high_spend ko
```

JSON receipt:

```bash
echo '/c 근데 정말 이게 토큰 효율을 높일 수 있는건가?' | node bin/compact-input.js --json
```

## Server Mode

```bash
npm start
```

Then:

```bash
curl -fsS \
  -H 'content-type: text/plain; charset=utf-8' \
  --data-binary '/c 제주도 2박 3일 일정 A랑 B 중 뭐가 더 여유로운지 비교해줘.' \
  http://127.0.0.1:8765/convert.txt
```

Output:

```text
compare travel.plan travel_plan choose_relaxed_plan ko
```

## Public Contract

Input:

```text
/c <natural user request>
```

Output:

```text
<task> <target.dot.id> <predicate...> <facts...> <guards...> <out>
```

Example tasks:

```text
ask
diag
fix
compare
critique
design
write
summarize
verify
```

Example guards:

```text
no_deploy
no_delete
no_prod
```

## TEREO-Style Proof

This repo keeps a small proof surface:

```text
promise: compress user input before model submission
check: exact compact outputs for core examples plus CLI smoke
receipt: keep or hold
```

Run:

```bash
npm test
```

The check prints a receipt and a `TEREO_METRIC` line.

## What This Is

- A local prompt preprocessor.
- A compact task renderer.
- A small HTTP converter for shortcuts, browser tools, local automations, or chat ingress.
- A public starter shape for user-input token reduction.

## What This Is Not

- It is not a magic tokenizer. Exact token counts depend on the model tokenizer.
- It is not a semantic oracle. The local converter is conservative and pattern-based.
- It does not call hidden APIs or reuse local auth tokens.
- It does not send your prompt to a remote service.

## Design Direction

The long-term shape is:

```text
Input compression
+ context virtualization
+ answer/state compaction
```

In everyday language:

```text
Say the instruction shortly.
Put large materials in a warehouse.
Leave the next step as one small memo.
```

Everyday examples:

```text
/c 이번 달 카드 내역에서 어디로 돈이 많이 샜는지 찾아줘.
-> diag personal.spending find_money_leak high_spend ko

/c 제주도 2박 3일 일정 A랑 B 중 뭐가 더 여유로운지 비교해줘.
-> compare travel.plan travel_plan choose_relaxed_plan ko

/c 긴 회의 내용을 다음 할 일만 메모 한 장으로 줄여줘.
-> write compact.input.compaction write_short_reply ko
```

See [docs/architecture.md](docs/architecture.md).

## License

MIT
