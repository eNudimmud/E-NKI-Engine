#!/usr/bin/env bash
# Lancement local en dev (sans docker).
set -e
cd "$(dirname "$0")/.."
export PATH="$PWD/node_modules/.bin:$PATH"
echo "E-NKI Engine — dev local"
echo "  npx tsx cli/enki.ts init <client>"
echo "  npx tsx cli/enki.ts run <client> <skill>"
echo "  npx tsx cli/enki.ts ledger <client>"
