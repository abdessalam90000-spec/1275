#!/usr/bin/env bash
#
#  استشارة — السيرفر المحلي
#  التشغيل على ماك أو لينكس:   bash start-mac-linux.sh
#
set -u
cd "$(dirname "$0")" || exit 1

BOLD=$'\033[1m'; GREEN=$'\033[32m'; GOLD=$'\033[33m'; RED=$'\033[31m'; DIM=$'\033[2m'; OFF=$'\033[0m'

echo
echo "  ${GREEN}${BOLD}============================================${OFF}"
echo "  ${GREEN}${BOLD}       استشارة  -  السيرفر المحلي${OFF}"
echo "  ${GREEN}${BOLD}============================================${OFF}"
echo

if ! command -v node >/dev/null 2>&1; then
  cat <<EOF
  ${RED}${BOLD}[X] Node.js غير مثبت على هذا الحاسوب.${OFF}

      1) افتح: https://nodejs.org
      2) نزّل النسخة LTS وثبّتها.
      3) أعد تشغيل هذا الملف.

  على ماك يمكنك أيضاً:   brew install node
  على أوبونتو/دبيان:     sudo apt install nodejs
EOF
  exit 1
fi

MAJOR="$(node -p "process.versions.node.split('.')[0]")"
if [ "$MAJOR" -lt 22 ]; then
  echo "  ${RED}${BOLD}[!] نسخة Node.js عندك قديمة: $(node -v)${OFF}"
  echo "      السيرفر يحتاج Node.js 22.5 أو أحدث."
  echo "      نزّل النسخة الجديدة من: https://nodejs.org"
  exit 1
fi

# على لينكس قد يمنع جدار الحماية الاتصالات — نعطي تلميحاً فقط
if [ "$(uname)" = "Linux" ] && command -v ufw >/dev/null 2>&1; then
  echo "  ${DIM}تلميح: لو لم تتصل الهواتف، افتح المنفذ بأمر:${OFF}"
  echo "  ${DIM}       sudo ufw allow 3000/tcp${OFF}"
  echo
fi

exec node server.mjs "$@"
