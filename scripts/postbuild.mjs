import fs from 'node:fs'
/* /admin/ must open the new admin dashboard (hash route inside the SPA) */
fs.mkdirSync('docs/admin', { recursive: true })
fs.writeFileSync('docs/admin/index.html', `<!doctype html><html lang="ar" dir="rtl"><head>
<meta charset="utf-8"><title>لوحة إدارة سوقنا</title>
<meta http-equiv="refresh" content="0;url=/#/admin">
<link rel="canonical" href="https://souqna-market.web.app/#/admin">
</head><body style="font-family:system-ui;padding:24px">
<p>جارٍ تحويلك إلى لوحة الإدارة… <a href="/#/admin">اضغط هنا</a></p>
<script>location.replace('/#/admin')</script></body></html>`)
console.log('postbuild: docs/admin/index.html -> /#/admin')
