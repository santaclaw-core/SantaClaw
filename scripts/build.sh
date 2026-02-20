#!/usr/bin/env bash
set -euo pipefail

echo "==> Cleaning dist/"
rm -rf dist/

echo "==> Running typecheck"
npx tsc --noEmit

echo "==> Building with tsup"
npx tsup src/index.ts --format cjs,esm --dts --clean

echo "==> Validating exports"
npx ts-node scripts/validate-exports.ts

echo "==> Build complete"
ls -lh dist/
