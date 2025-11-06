#!/usr/bin/env node

import('../dist/index.js').catch((e) => {
  console.error('[create-viaduct] fatal:', e?.message || e);
  process.exit(1);
});
