#!/usr/bin/env bash
# Exécuté une fois, à la création du Codespace / dev container.
set -euo pipefail
cd "$(dirname "$0")/.."

# 1. pnpm via corepack, à la version du champ packageManager.
#    Node >= 25 n'embarque plus corepack : on l'installe d'abord s'il manque.
if ! command -v corepack >/dev/null 2>&1; then
  npm install --global corepack@0.36.0
fi
corepack enable pnpm
PNPM_SPEC="$(node -p "require('./package.json').packageManager")"
corepack install --global "$PNPM_SPEC"
echo "pnpm $(pnpm --version) activé ($PNPM_SPEC)"

# 2. .env : copié depuis .env.example s'il est absent (jamais écrasé).
if [ ! -f .env ]; then
  cp .env.example .env
  # Chaque « change_me_* » devient une valeur aléatoire propre à ce Codespace.
  # Le même jeton est remplacé partout (POSTGRES_PASSWORD et DATABASE_URL restent cohérents).
  # Lignes de commentaire exclues (elles citent « change_me_* » comme exemple).
  for token in $(grep -v '^#' .env | grep -o 'change_me_[a-z_]\+' | sort -u); do
    sed -i "s/${token}/$(openssl rand -hex 16)/g" .env
  done
  echo ".env créé à partir de .env.example (secrets aléatoires générés)."
else
  echo ".env existant conservé."
fi

# 3. URLs publiques : dans Codespaces, localhost devient https://<codespace>-<port>.<domaine>.
if [ -n "${CODESPACE_NAME:-}" ] && [ -n "${GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN:-}" ]; then
  url() { echo "https://${CODESPACE_NAME}-$1.${GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN}"; }
  set_env() {
    if grep -q "^$1=" .env; then sed -i "s|^$1=.*|$1=$2|" .env; else echo "$1=$2" >> .env; fi
  }
  set_env WEB_ORIGIN "$(url 5173)"
  set_env KEYCLOAK_PUBLIC_URL "$(url 8080)"
  set_env VITE_API_URL "$(url 3000)"
  set_env VITE_KEYCLOAK_URL "$(url 8080)"
  echo "URLs Codespaces écrites dans .env (WEB_ORIGIN, KEYCLOAK_PUBLIC_URL, VITE_*)."
fi

# 4. Dépendances (installe aussi les hooks Husky).
pnpm install --frozen-lockfile
