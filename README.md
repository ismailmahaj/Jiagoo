# Fondation Hassen Jiagoo — site web

Site public Next.js (App Router) + TypeScript + Tailwind + Prisma/PostgreSQL.

Message central : *L’éducation ouvre des chemins. Ensemble, rendons-les accessibles.*

## Installation

```bash
cd web
cp .env.example .env
# renseigner DATABASE_URL et AUTH_SECRET
npm install
npx prisma db push
npm run db:seed   # optionnel
npm run dev
```

Ouvrir [http://localhost:3000](http://localhost:3000).

## Scripts

| Commande | Rôle |
|----------|------|
| `npm run dev` | Développement |
| `npm run build` | Build production |
| `npm run start` | Serveur production |
| `npm run db:push` / `db:deploy` | Appliquer le schéma Prisma |

## Pages publiques

- `/` Accueil
- `/notre-fondation` Mission et valeurs
- `/nos-actions` Programmes
- `/demander-de-laide` Formulaire d’aide
- `/faire-un-don` Dons (Stripe si configuré)
- `/nous-rejoindre` Bénévoles & partenaires
- `/contact` Contact
- `/mentions-legales` · `/confidentialite`
- `/livres` Librairie solidaire (module existant)

Anciennes URLs : `/a-propos` → `/notre-fondation`, `/don` → `/faire-un-don`.

## Formulaires

Enregistrés en base (`AidRequest`, `VolunteerApplication`, `PartnershipInquiry`, `ContactMessage`).  
Consultation : `/admin/demandes` (rôle ADMIN).  
Notification e-mail optionnelle via Resend (`RESEND_API_KEY`, `INQUIRY_NOTIFY_EMAIL`).

## Paiements

Stripe Checkout + webhook (déjà en place). Sans `STRIPE_SECRET_KEY`, `/faire-un-don` affiche l’indisponibilité sans simuler un paiement.

## Docker / Railway

Voir `Dockerfile`, `railway.json` et `.env.example`.

## Contenu éditorial

- Textes : `src/lib/site-content.ts`
- Config (contact, légal, drapeaux) : `src/lib/site-config.ts`

## Livraison

Voir `LIVRAISON.md` (éléments à fournir, intégrations, vérifications).
