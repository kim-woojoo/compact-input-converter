#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

if rg -n '(/Users/|ghp_|github_pat_|BEGIN .*PRIVATE KEY|OPENAI_API_KEY|Authorization: Bearer|gpt-5\.3-codex-spark|app-server)' "$ROOT" --glob '!scripts/check-public-surface.sh'; then
  echo "public surface check failed"
  exit 1
fi

npm test --prefix "$ROOT"
