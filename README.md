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
node bin/compact-input.js '/c 상품 업로드는 됐는데 상세페이지에 이미지가 안 붙어. 배포하지 말고 원인만 찾아줘.'
```

Output:

```text
diag product.detail.img upload_ok img_missing root_cause no_deploy ko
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
  --data-binary '/c 이걸 뒤에서 spark가 처리해주는거야?' \
  http://127.0.0.1:8765/convert.txt
```

Output:

```text
ask compact.input.converter whether_spark_handles_referenced_strategy_behind_scenes ko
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

See [docs/architecture.md](docs/architecture.md).

## License

MIT
