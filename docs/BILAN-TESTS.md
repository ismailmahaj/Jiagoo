# Bilan des tests

| Contrôle | Statut | Notes |
|----------|--------|-------|
| `/livres` sans 500 (état vide / erreur utile) | Code prêt | try/catch + empty state ; déployer `db push` pour tables Book |
| Nav + hero « Faire un don » | Code prêt | CTA unique desktop/mobile (breakpoint lg aligné) |
| Coordonnées / ASBL / BCE | Code prêt | Affichées contact, footer, mentions, fondation |
| Remplacement « Bourses » publics | Code prêt | `aides-scolaires` + redirections |
| Notes préparatoires retirées des pages majeures | Code prêt | Mentions / confidentialité / fondation / actions |
| Don ponctuel sandbox | À faire opérateur | Requiert clés PayPal sandbox |
| Abonnement mensuel sandbox | À faire opérateur | Idem + plans |
| Montant libre mensuel | Désactivé par défaut | Activer `NEXT_PUBLIC_DONATION_MONTHLY_CUSTOM` si validé |
| Résiliation PayPal | Code prêt | Lien signé + admin |
| Webhook signature invalide → 401 | Code prêt | |
| Webhook dupliqué sans double compta | Code prêt | `eventId` unique |
| Pas de « Don reçu » sans vérif serveur | Code prêt | Page retour capture/getOrder |
| CMS draft / publish / restore | Code prêt | Après import + db push |
| Permissions serveur | Code prêt | middleware + guards API |
| Formulaires → demandes admin | Existant | Module demandes |
| Séparation sandbox / live | Code prêt | Champ `environment` |
| Mobile / contraste | À vérifier UI | Charte navy/gold conservée |

Les tests PayPal live et e-mail DNS restent **bloqués** tant que les accès externes ne sont pas fournis.
