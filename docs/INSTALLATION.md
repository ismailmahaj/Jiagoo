# Installation et déploiement — Fondation Hassen Jiagoo

## Prérequis

- Node.js 20+
- PostgreSQL
- Compte PayPal Developer (sandbox) pour les dons
- Compte hébergeur (Railway recommandé)

## Local

```bash
cd web
cp .env.example .env
# Renseigner DATABASE_URL et AUTH_SECRET
npm ci
npx prisma db push
npm run db:seed   # optionnel
npm run dev
```

Créer un utilisateur administrateur via le seed ou manuellement (`role = ADMIN` ou `OWNER`).

## Déploiement Railway

1. Lier le dépôt / dossier `web`.
2. Variables : `DATABASE_URL`, `AUTH_SECRET`, `NEXT_PUBLIC_APP_URL`, PayPal sandbox, etc.
3. `preDeployCommand` : `npx prisma db push --skip-generate`
4. Build : `npm run build` (génère Prisma + Next standalone).
5. Domaine : `www.fondationhassenjiagoo.com` → service Railway ; apex en redirection vers www.

## Sauvegarde avant migration

Avant `prisma db push` en production :

```bash
pg_dump "$DATABASE_URL" > backup-$(date +%Y%m%d).sql
```

Retour arrière : restaurer le dump, puis redéployer le commit précédent.

## Après déploiement schéma CMS / PayPal

1. Se connecter à `/admin`
2. **Pages & contenu** → Importer les contenus
3. Vérifier `/livres`, `/faire-un-don`, `/contact`, mentions légales
