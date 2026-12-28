import fs from 'fs'; import { execSync } from 'child_process';
execSync('node_modules/.bin/esbuild oyun.js --bundle --minify --format=iife --target=es2019 --outfile=oyun.bundle.js --log-level=warning', { stdio: 'inherit' });
const js = fs.readFileSync('oyun.bundle.js', 'utf8').replace(/<\/script/gi, '<\\/script');
const h = fs.readFileSync('sablon.html', 'utf8').replace('<script>/*OYUN*/</script>', () => '<script>' + js + '</script>');
fs.mkdirSync('cikti', { recursive: true }); fs.writeFileSync('cikti/index.html', h); console.log('boyut', (h.length / 1024).toFixed(0), 'KB');
