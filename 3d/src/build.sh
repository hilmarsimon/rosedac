#!/bin/sh
# Baut 3d/RD160_3D.html (eine Datei, Three.js eingebettet, offline lauffähig)
set -e
cd "$(dirname "$0")"
[ -d node_modules ] || npm install
npx esbuild main.js --bundle --minify --format=iife --outfile=bundle.js
python3 -c "
t=open('index.tpl.html').read(); b=open('bundle.js').read().replace('</script','<\\\\/script')
open('../RD160_3D.html','w').write(t.replace('/*BUNDLE*/',b))"
rm -f bundle.js
echo "-> 3d/RD160_3D.html"
