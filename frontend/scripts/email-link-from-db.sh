#!/bin/zsh
# Rebuild the exact link Supabase put in its latest signup/recovery email for $1
# (email) and $2 (signup|recovery): {{ .ConfirmationURL }} is
# <SUPABASE_URL>/auth/v1/verify?token=<stored token hash>&type=<type>&redirect_to=<what the form sent>.
# Used by e2e/email-flows.spec.ts when the inbox cannot be read. Run from frontend/.
set -e
EMAIL="$1"; TYPE="$2"; REDIRECT="$3"
DBURL=$(grep '^SUPABASE_DB_URL=' ../backend/.env | cut -d= -f2-)
SBURL=$(grep '^NEXT_PUBLIC_SUPABASE_URL=' .env.local | cut -d= -f2- | tr -d '"')
COL=$([ "$TYPE" = "signup" ] && echo confirmation_token || echo recovery_token)
TOKEN=$(/Library/PostgreSQL/17/bin/psql "$DBURL" -Atc "select $COL from auth.users where email = '$EMAIL'")
[ -n "$TOKEN" ] || { echo "no $COL for $EMAIL" >&2; exit 1; }
ENC=$(python3 -c 'import sys,urllib.parse;print(urllib.parse.quote(sys.argv[1],safe=""))' "$REDIRECT")
echo "$SBURL/auth/v1/verify?token=$TOKEN&type=$TYPE&redirect_to=$ENC"
