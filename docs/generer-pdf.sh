#!/bin/zsh
# Convertit chaque docs/*.md en docs/pdf/*.pdf.
# Markdown -> HTML avec marked, puis HTML -> PDF avec Chrome sans fenêtre.
# Usage, depuis le dossier Orbit : ./docs/generer-pdf.sh
set -e

DOCS="$(cd "$(dirname "$0")" && pwd)"
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
TMP="$(mktemp -d)"
mkdir -p "$DOCS/pdf"

for md in "$DOCS"/*.md; do
  name="$(basename "$md" .md)"
  html="$TMP/$name.html"
  {
    cat <<'EOF'
<!doctype html>
<html lang="fr"><head><meta charset="utf-8">
<style>
  @page { size: A4; margin: 18mm 16mm; }
  body { font: 11pt/1.55 -apple-system, "Helvetica Neue", sans-serif; color: #14152B; }
  h1 { font-size: 22pt; border-bottom: 3px solid #C8F25A; padding-bottom: 6px; }
  h2 { font-size: 15pt; margin-top: 28px; }
  h3 { font-size: 12.5pt; margin-top: 20px; }
  h2, h3 { break-after: avoid; }
  code { font: 9.5pt Menlo, monospace; background: #ECE9E2; padding: 1px 4px; border-radius: 4px; }
  pre { background: #16173A; color: #F5F3EE; padding: 12px 14px; border-radius: 8px; white-space: pre-wrap; break-inside: avoid; }
  pre code { background: none; color: inherit; padding: 0; }
  table { border-collapse: collapse; width: 100%; margin: 10px 0; font-size: 10pt; break-inside: avoid; }
  th, td { border: 1px solid #E2DED5; padding: 6px 8px; text-align: left; vertical-align: top; }
  th { background: #EEF9D2; }
  hr { border: none; border-top: 1px solid #E2DED5; margin: 24px 0; }
  a { color: #2F62D9; }
</style></head><body>
EOF
    npx --yes marked@15.0.12 --gfm --breaks -i "$md"
    echo '</body></html>'
  } > "$html"
  "$CHROME" --headless --disable-gpu --no-pdf-header-footer \
    --print-to-pdf="$DOCS/pdf/$name.pdf" "file://$html" 2>/dev/null
  echo "OK  docs/pdf/$name.pdf"
done

rm -rf "$TMP"
