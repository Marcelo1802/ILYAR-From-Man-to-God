#!/bin/bash
set -e
cd "$(dirname "$0")"
cat src/core.js src/world.js src/fx.js src/actors.js src/level2.js src/level3.js src/level4.js src/level5.js src/level6.js src/map.js src/relicart.js src/build.js src/game.js > dist_game.mjs
node --check dist_game.mjs
{ cat src/head.html; cat dist_game.mjs; printf '\n</script>\n</body>\n</html>\n'; } > index.html
[ -d node_modules/three ] && sed "s|https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js|/node_modules/three/build/three.module.js|" index.html > test.html || true
wc -l index.html
