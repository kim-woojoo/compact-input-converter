# Architecture

Compact Input Converter has one front door:

```text
/c natural request -> compact task prompt
```

## Current v0

```text
CLI / HTTP server
-> local pattern classifier
-> compact positional renderer
-> receipt
```

The v0 implementation is intentionally local and dependency-free. It is useful for editor shortcuts, browser extensions, local scripts, Telegram ingress, and any place where a user can rewrite text before submitting it to an LLM.

## Target Shape

```text
Compact Submit Layer
-> Intent Compiler
-> Operand Capsule Store
-> Token-aware Renderer
-> Lazy Span Reader
-> State Compactor
```

Responsibilities:

```text
Compact Submit Layer:
capture /c input and prevent raw prompt submission

Intent Compiler:
decide task, target, guards, output language, and operand policy

Operand Capsule Store:
store long logs, code, contracts, or pasted source material outside chat

Token-aware Renderer:
choose the shortest safe compact prompt

Lazy Span Reader:
load only the needed lines or spans from stored operands

State Compactor:
keep only the next useful working state after each turn
```

## Rule

Do not compress everything.

```text
Compress intent.
Preserve exact operands.
Virtualize large context.
Compact durable state.
```

If a prompt contains a long log or contract, the instruction can be compacted, but the data itself must either be preserved or moved into a readable capsule.

Everyday version:

```text
Shorten the request:
  "Find where my spending leaked this month."

Keep large material outside the prompt:
  card statements, receipts, meeting notes, or travel plans

Keep progress as a small memo:
  "checked food delivery, next compare groceries"
```
