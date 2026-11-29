# Fondation Hassen Jiagoo — site web

Site public Next.js (App Router) + TypeScript + Tailwind + Prisma/PostgreSQL + PayPal + CMS admin.

Message central : *L’éducation ouvre des chemins. Ensemble, rendons-les accessibles.*

## Installation

Voir [docs/INSTALLATION.md](docs/INSTALLATION.md).

```bash
cd web
cp .env.example .env
npm install
npx prisma db push
npm run db:seed   # optionnel
npm run dev
```

## Documentation

| Document | Contenu |
|----------|---------|
| [docs/INSTALLATION.md](docs/INSTALLATION.md) | Install / déploiement / backup |
| [docs/GUIDE-DASHBOARD.md](docs/GUIDE-DASHBOARD.md) | Admin CMS & finance |
| [docs/PAYPAL-ET-MESSAGERIE.md](docs/PAYPAL-ET-MESSAGERIE.md) | PayPal + DNS e-mail |
| [docs/BILAN-TESTS.md](docs/BILAN-TESTS.md) | Checklist de validation |
| [docs/ACCES-ET-VALIDATIONS.md](docs/ACCES-ET-VALIDATIONS.md) | Accès encore nécessaires |

## Pages clés

- `/faire-un-don` — dons ponctuels & mensuels PayPal (si configuré)
- `/livres` — boutique (état vide sans erreur 500)
- `/admin` — tableau de bord, CMS, dons, demandes (staff uniquement)

## Identité

- ASBL belge · BCE 0891.061.004 · Bruggestraat 124, 8970 Poperinge
- Actions à l’île Maurice
- Contact : info@fondationhassenjiagoo.com · 0492 08 28 28

Ne pas activer la collecte PayPal **live** tant que le compte bénéficiaire et les tests sandbox ne sont pas validés.
