set -eu
npm run check
npm run build
bash scripts/windows.sh
bash scripts/android.sh
node scripts/pack.mjs
npm test
