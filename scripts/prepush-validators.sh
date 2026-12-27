#!/bin/sh
set -eu
# Run by queue preparation and on every cache miss. Never register admission here.
echo "pre-push: site, invariant, and API contracts"
PSD_BUILD_MODE=local npm run -s validate:european-politics >/dev/null
PSD_BUILD_MODE=local npm run -s validate:accountability >/dev/null
npm run -s validate:invariants
npm run -s validate:glossary
npm run -s validate:reports-index
node scripts/validate-site.mjs
node --test --test-reporter=dot tests/api/*.spec.mjs
