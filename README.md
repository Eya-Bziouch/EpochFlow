# Cycle de vie du collaborateur (prototype)

Monorepo du prototype qui synchronise RH, IT et managers, de la demande d'arrivée jusqu'à la clôture RGPD du compte.

> **État : phase prototype, étape 1 (environnement).** Aucune fonctionnalité métier n'est implémentée.
> Le moteur d'états contient les 10 états et les 12 transitions du cadrage, sans actions réelles.

## Sommaire

- [Architecture](#architecture)
- [Prérequis](#prérequis)
- [Versions retenues](#versions-retenues)
- [Installation pas à pas](#installation-pas-à-pas)
- [Lancer dans Codespaces](#lancer-dans-codespaces)
- [Commandes](#commandes)
- [URLs locales](#urls-locales)
- [Comptes de démonstration](#comptes-de-démonstration)
- [Conventions](#conventions)
- [Points d'attention](#points-dattention)

## Architecture

```
.
├── apps/
│   ├── api/                 NestJS 12 : API REST, Prisma, BullMQ, GET /health
│   │   ├── prisma/          schema.prisma, seed.ts, migrations/
│   │   └── src/modules/     dossiers, workflow, notifications, audit, auth (vides), health
│   └── web/                 React 19 + Vite 8 + Tailwind 4 + shadcn/ui + i18next (FR/EN)
│       └── e2e/             Playwright + axe-core (accessibilité, clavier)
├── packages/
│   ├── shared/              Source unique : rôles, états, statuts visibles, niveaux de rétention
│   └── workflow/            Machine XState v5 (utilisée par l'API et la timeline du front)
├── infra/keycloak/          Realm importé au démarrage (5 rôles, 2 clients, 5 comptes fictifs)
├── docker-compose.yml       postgres, redis, keycloak, mailpit
└── .github/workflows/ci.yml install, lint, format, typecheck, test, build
```

Tout le monorepo est en **ESM** (`"type": "module"`), car NestJS 12 n'est publié qu'en ESM.

## Prérequis

| Outil                                | Version           | Remarque                                                                   |
| ------------------------------------ | ----------------- | -------------------------------------------------------------------------- |
| Node.js                              | **26 LTS** (≥ 24) | 26 « Lithium » est la LTS active (`.nvmrc`). 24 « Krypton » est supportée. |
| pnpm                                 | 12.26.0           | `npm i -g pnpm@12.26.0` ou `corepack enable` (champ `packageManager`).     |
| Docker Desktop / Engine + Compose v2 | récent            | Pour PostgreSQL, Redis, Keycloak et Mailpit.                               |
| Git                                  | récent            | Nécessaire aux hooks Husky.                                                |

## Versions retenues

Vérifiées sur le registre npm, Docker Hub, Quay et nodejs.org le 2026-12-04.

**Socle**

| Outil                                | Version          |
| ------------------------------------ | ---------------- |
| TypeScript                           | 6.0.3            |
| XState                               | 5.33.4           |
| NestJS (core, common, testing)       | 12.6.3           |
| @nestjs/cli                          | 12.0.15          |
| @nestjs/config                       | 12.1.1           |
| @nestjs/bullmq                       | 12.0.2           |
| Prisma / @prisma/client / adapter-pg | 7.10.1           |
| BullMQ                               | 6.7.12           |
| React / React DOM                    | 19.3.1           |
| Vite                                 | 8.4.1            |
| @vitejs/plugin-react                 | 6.3.1            |
| Tailwind CSS (+ @tailwindcss/vite)   | 4.3.5            |
| i18next / react-i18next              | 27.2.10 / 18.0.3 |
| Jest / ts-jest                       | 30.5.2 / 29.4.15 |
| Playwright                           | 1.65.2           |
| @axe-core/playwright                 | 4.14.1           |
| ESLint / typescript-eslint           | 10.16.0 / 8.74.0 |
| Prettier                             | 3.10.2           |
| Husky / lint-staged                  | 9.1.7 / 17.6.3   |

**Images Docker**

| Service    | Image                              |
| ---------- | ---------------------------------- |
| PostgreSQL | `postgres:18.7`                    |
| Redis      | `redis:8.12.0`                     |
| Keycloak   | `quay.io/keycloak/keycloak:26.8.2` |
| Mailpit    | `axllent/mailpit:v1.34.1`          |

**Écarts volontaires par rapport à « la dernière version »**

- **TypeScript 6.0 au lieu de 7.0.** typescript-eslint (`<6.1`), ts-jest (`<7`) et @nestjs/cli (`~6.0`) ne prennent pas encore en charge TypeScript 7. On passera à 7 quand ces outils le supporteront.
- **Prisma 7.10.1 au lieu de 8.0.0-rc.** Le tag `latest` de `prisma` pointe vers une release candidate. On retient la dernière version stable.
- **PostgreSQL 18.7 au lieu de 19.0.** La 19.0 vient de sortir. On choisit la dernière mineure de la 18 pour la stabilité.

**Prévu mais pas encore installé** : Luxon, Socket.IO, Nodemailer, le client OIDC et la validation JWT. Ces paquets seront ajoutés avec la première fonctionnalité qui les utilise.

## Installation pas à pas

```bash
# 1. Variables d'environnement : copier puis remplacer chaque « change_me_* »
cp .env.example .env

# 2. Infrastructure (postgres, redis, keycloak, mailpit)
docker compose up -d
docker compose ps            # postgres et redis doivent être « healthy »

# 3. Dépendances (installe aussi les hooks Husky)
pnpm install

# 4. Navigateur pour les tests Playwright (une seule fois)
pnpm --filter @epochflow/web playwright:install

# 5. Base de données : création des tables puis données fictives
pnpm db:migrate              # première fois : donner un nom à la migration, ex. « init »
pnpm db:seed

# 6. Lancer l'API, la SPA et la compilation des paquets en mode watch
pnpm dev
```

Vérification : `curl http://localhost:3000/health` doit renvoyer `200` avec
`{"status":"ok","checks":{"database":"up","redis":"up"},...}`.
Si PostgreSQL ou Redis ne répond pas, la réponse est `503` et indique quelle dépendance est en panne.

## Lancer dans Codespaces

Le dossier [.devcontainer/](.devcontainer/devcontainer.json) configure un environnement complet. Il contient Node 26, pnpm via corepack et Docker dans le conteneur, ce qui permet d'utiliser `docker-compose.yml` sans modification.

**1. Créer le Codespace**

Sur GitHub : **Code → Codespaces → Create codespace on main**. La machine doit avoir au minimum **4 CPU et 8 Go de RAM**, car Keycloak est gourmand. Une machine plus petite est refusée.

**2. Ce qui se passe automatiquement**

| Étape               | Script                         | Effet                                                                                                                                                                           |
| ------------------- | ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Création (une fois) | `.devcontainer/post-create.sh` | Active pnpm via corepack. Crée `.env` à partir de `.env.example` s'il est absent, avec des **secrets aléatoires**. Écrit les URLs Codespaces dans `.env`. Lance `pnpm install`. |
| Chaque démarrage    | `.devcontainer/post-start.sh`  | Attend que Docker soit prêt, puis lance `docker compose up -d`.                                                                                                                 |

**3. Lancer l'application**

```bash
pnpm db:migrate            # première fois : nommer la migration, ex. « init »
pnpm db:seed
pnpm --filter @epochflow/web exec playwright install --with-deps chromium   # avant pnpm test
pnpm dev
```

**4. URLs**

L'onglet **Ports** de VS Code les affiche, chacune avec son libellé. Elles prennent la forme `https://<nom-du-codespace>-<port>.app.github.dev`.

| Port       | Libellé           | Exposé                     |
| ---------- | ----------------- | -------------------------- |
| 5173       | Web (SPA React)   | oui                        |
| 3000       | API (NestJS)      | oui                        |
| 8080       | Keycloak          | oui                        |
| 8025       | Mailpit (e-mails) | oui                        |
| 5432, 6379 | PostgreSQL, Redis | **non**, jamais transférés |

Les ports sont **privés** par défaut : seul le propriétaire du Codespace, connecté à GitHub, peut y accéder.

**5. Keycloak et les URLs publiques**

Hors de `localhost`, trois réglages changent. Ils viennent de `.env` et prennent `localhost` comme valeur par défaut :

| Variable                            | Rôle                                                                                  | Local                   | Codespaces                          |
| ----------------------------------- | ------------------------------------------------------------------------------------- | ----------------------- | ----------------------------------- |
| `WEB_ORIGIN`                        | CORS de l'API, redirect URIs (`<origine>/*`) et web origins du client `epochflow-web` | `http://localhost:5173` | `https://<nom>-5173.app.github.dev` |
| `KEYCLOAK_PUBLIC_URL`               | Hostname Keycloak (`KC_HOSTNAME`), émetteur des jetons                                | `http://localhost:8080` | `https://<nom>-8080.app.github.dev` |
| `VITE_API_URL`, `VITE_KEYCLOAK_URL` | URLs utilisées par le navigateur                                                      | `localhost`             | URLs publiques                      |

Le realm n'est importé **qu'au premier démarrage** de Keycloak. Si vous modifiez `WEB_ORIGIN` ensuite, il faut réimporter le realm :
`docker compose rm -sf keycloak && docker volume rm epochflow_keycloak-data && docker compose up -d keycloak`.

**Vérification dans le Codespace**

```bash
docker compose ps                                  # 4 services ; postgres et redis « healthy »
curl -s localhost:3000/health                      # {"status":"ok",...} une fois pnpm dev lancé
grep -E '^(WEB_ORIGIN|KEYCLOAK_PUBLIC_URL)=' .env  # URLs en https://<nom>-<port>.app.github.dev
curl -s localhost:8080/realms/epochflow/.well-known/openid-configuration | grep -o '"issuer":"[^"]*"'
                                                   # l'émetteur doit être l'URL publique du port 8080
```

## Commandes

| Commande           | Effet                                                                                     |
| ------------------ | ----------------------------------------------------------------------------------------- |
| `pnpm dev`         | Compile `packages/*`, puis lance en parallèle les watchers, l'API (3000) et la SPA (5173) |
| `pnpm build`       | Build de tous les paquets et applications                                                 |
| `pnpm test`        | Jest (workflow, api) et Playwright + axe-core (web)                                       |
| `pnpm test:unit`   | Jest seulement (sans navigateur)                                                          |
| `pnpm lint`        | ESLint sur tout le monorepo (zéro avertissement toléré)                                   |
| `pnpm typecheck`   | `tsc --noEmit` strict sur chaque paquet                                                   |
| `pnpm format`      | Prettier (écriture) ; `pnpm format:check` en CI                                           |
| `pnpm db:migrate`  | `prisma migrate dev` (crée et applique les migrations)                                    |
| `pnpm db:seed`     | Insère les 5 rôles et 5 utilisateurs fictifs (idempotent)                                 |
| `pnpm db:generate` | Régénère le client Prisma (automatique avant build, test, typecheck et dev)               |

## URLs locales

| Service            | URL                                             |
| ------------------ | ----------------------------------------------- |
| Application (SPA)  | http://localhost:5173                           |
| API                | http://localhost:3000 (santé : `/health`)       |
| Keycloak (console) | http://localhost:8080/admin                     |
| Keycloak (realm)   | http://localhost:8080/realms/epochflow          |
| Mailpit (e-mails)  | http://localhost:8025 (SMTP : `localhost:1025`) |
| PostgreSQL         | `localhost:5432`                                |
| Redis              | `localhost:6379`                                |

Tous les ports sont liés à `127.0.0.1`.

## Comptes de démonstration

Les données sont **fictives** et les adresses utilisent le domaine réservé `example.com`. Les comptes existent dans Keycloak (connexion) et dans la base (seed). Le mot de passe est celui de `KEYCLOAK_DEMO_PASSWORD` dans votre `.env`.

| Identifiant          | Nom             | Rôle          | Pays / fuseau      |
| -------------------- | --------------- | ------------- | ------------------ |
| `rh.demo`            | Camille Laurent | RH            | DE / Europe/Berlin |
| `it.demo`            | Noah Petit      | IT            | FR / Europe/Paris  |
| `manager.demo`       | Sofia Rossi     | MANAGER       | IT / Europe/Rome   |
| `collaborateur.demo` | Lina Haddad     | COLLABORATEUR | ES / Europe/Madrid |
| `admin.demo`         | Admin Démo      | ADMIN         | DE / Europe/Berlin |

## Conventions

- **Source unique.** Les rôles, états et statuts sont définis dans `packages/shared`. Les énumérations Prisma les recopient (le schéma ne peut pas importer du TypeScript), et le test `apps/api/test/enums-sync.spec.ts` échoue à la moindre divergence.
- **Transitions.** Elles passent uniquement par `packages/workflow`. Une transition absente du cadrage lève `ForbiddenTransitionError` : elle est bloquée, jamais ignorée en silence.
- **Dates.** Elles sont stockées en **UTC** (`timestamptz`). Les conteneurs tournent en UTC.
- **Audit.** Le modèle `TransitionAudit` enregistre qui, quoi, quand, et l'état avant et après. Il est en ajout seul.
- **Secrets.** Aucun secret dans le code : tout passe par `.env`. Seules les variables `VITE_*` sont exposées au navigateur.
- **Commits.** Format [Conventional Commits](https://www.conventionalcommits.org/fr/) (`feat:`, `fix:`, `chore:`…). Le hook `pre-commit` lance lint-staged (ESLint et Prettier).
- **Accessibilité.** Le seuil visé est WCAG 2.2 AA. Chaque page doit passer axe-core sans violation et être utilisable entièrement au clavier.

## Points d'attention

- **Machine à états.** Elle reproduit fidèlement le cadrage. Les évolutions E1 à E6 n'y sont **pas** : refus IT vers INITIALISE, état ANNULE, boucle d'escalade, alerte de pause, libellé « RH » seul. Elles seront ajoutées quand une tâche le demandera.
- **Realm Keycloak.** Les valeurs du realm sont injectées par des placeholders `${VAR}` (mot de passe démo, origine web). Le realm n'est importé que s'il n'existe pas encore. Pour le réimporter : `docker compose down -v`, ce qui **efface aussi la base**.
- **Jest en mode ESM.** Il est lancé avec `node --experimental-vm-modules` et affiche un avertissement « ExperimentalWarning ». Cet avertissement est attendu.
- **Hébergement cible : un VPS dans l'UE (RGPD).** La configuration Docker ci-dessus sert au développement uniquement : Keycloak tourne en `start-dev`, sur HTTP, avec une base H2.
