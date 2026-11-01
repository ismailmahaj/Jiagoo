# Bilan de livraison — Fondation Hassen Jiagoo

## Livré dans cette version

1. **Identité visuelle** : vert profond `#143F36`, ivoire `#FAF7F0`, or doux `#C5A15A`, texte `#202C29` ; titres Playfair Display ; corps Inter.
2. **Pages** du brief (accueil → légales) + navigation demandée + CTA « Faire un don ».
3. **Formulaires** aid / bénévolat / partenaire / contact : validation Zod, rate-limit, honeypot, confirmation après écriture serveur, message d’échec sans perte de saisie (état React conservé).
4. **Dons** : module Stripe existant branché sur `/faire-un-don` ; désactivation honnête si non configuré ; pas de mensuel tant que non activé.
5. **Admin** : `/admin/demandes` pour les entrées formulaires.
6. **SEO** : metadata, sitemap, robots, JSON-LD Organization (infos vérifiées uniquement).
7. **Accessibilité** : skip link, focus visible, libellés permanents, `prefers-reduced-motion`, 404 utile.
8. **Pas de chiffres / témoignages / logos / coordonnées inventés** — bannières `StatusBanner` à la place.

## Conservé de l’existant

- Auth, espace donateur, admin projets/dons/bénéficiaires, librairie livres + Stripe.

## Intégrations — état

| Intégration | État |
|-------------|------|
| PostgreSQL / Prisma | Opérationnel si `DATABASE_URL` + `db push` |
| Auth (NextAuth) | Opérationnel si `AUTH_SECRET` |
| Stripe dons | **Préparé** — actif seulement avec clés + projets en base |
| Stripe livres | Conservé (module livres) |
| Resend / e-mails | **Préparé** — log console si clé absente |
| Cartographie | **Non** — adresse non confirmée |
| Bannière cookies | **Non** — aucun traceur non essentiel |
| Don mensuel | **Désactivé** jusqu’à `NEXT_PUBLIC_DONATION_MONTHLY=true` + config Stripe |

## À fournir avant mise en ligne

- [ ] Logo officiel (remplacer la signature typographique si souhaité)
- [ ] Photos autorisées (consentement, notamment mineurs) + crédits
- [ ] E-mail, téléphone, adresse postale validés
- [ ] Liens réseaux sociaux officiels
- [ ] Statut juridique, n° d’enregistrement, responsable de publication, hébergeur
- [ ] Mot de la présidence / équipe / gouvernance (si publication)
- [ ] Critères officiels d’aide / bourses
- [ ] Rapports d’activité / financiers validés
- [ ] Accès prestataire de paiement compatible Maurice + devises
- [ ] Confirmation éligibilité fiscale / reçus (si applicable)
- [ ] Textes légaux validés par un conseil
- [ ] Comptes admin + procédure de traitement des demandes

## Vérifications réalisées (développement)

- Build TypeScript / Next (à relancer après `prisma db push` local)
- Liens de navigation principale
- Formulaires : erreurs Zod, honeypot, confirmation post-persistance
- Page don sans Stripe : message d’indisponibilité
- Pas d’indexation admin / espace donateur dans `robots.ts`

## Tests recommandés avant prod

- Soumission réelle de chaque formulaire avec BDD
- Accès refusé à `/admin/demandes` pour un USER
- Webhook Stripe (don) en mode test explicite
- Clavier + lecteur d’écran sur formulaires
- Mobile / tablette / desktop
