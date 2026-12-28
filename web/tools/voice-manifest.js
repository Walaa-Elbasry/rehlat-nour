// يطلع قائمة بكل جملة ليها صوت في التطبيق (من نفس كود التطبيق، عشان أسماء الملفات تطابق بالظبط)
// الاستخدام: node voice-manifest.js app/src/main/assets/index.html voice-manifest.json
const fs = require('fs'), vm = require('vm');
const html = fs.readFileSync(process.argv[2], 'utf8');
const js = html.split('<script>')[1].split('</script>')[0];
const ctx = { console };
ctx.window = ctx; ctx.document = { body: {}, querySelector: () => null, querySelectorAll: () => [], getElementById: () => null };
vm.createContext(ctx);
vm.runInContext(js + '\n;globalThis.__lines = voiceLines();', ctx);
const lines = ctx.__lines;
fs.writeFileSync(process.argv[3], JSON.stringify(lines));
const by = {};
lines.forEach(l => { by[l.d] = by[l.d] || { n: 0, chars: 0 }; by[l.d].n++; by[l.d].chars += l.parts.join(' ').length; });
console.log('voice lines:', lines.length, JSON.stringify(by));
