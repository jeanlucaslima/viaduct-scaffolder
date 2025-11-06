#!/usr/bin/env node

import('../dist/index.js').catch((e) => {
  console.error('[create-viaduct] fatal:', e?.message || e);
  console.error(e);
  process.exit(1);
});
