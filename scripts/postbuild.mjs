import fs from 'node:fs'
/* Firebase Hosting rewrites clean SPA routes such as /admin to index.html. */
fs.rmSync('docs/admin', { recursive: true, force: true })
console.log('postbuild: clean routes (including /admin) are served by Firebase Hosting rewrites')
