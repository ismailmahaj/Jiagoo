# Guide utilisateur — Dashboard

Accès : `/admin` après connexion. Aucune inscription publique.

## Rôles

| Rôle | Droits |
|------|--------|
| OWNER / ADMIN | Tout |
| EDITOR | Contenus, médias |
| MANAGER | Demandes / messages |
| FINANCE | Dons, abonnements, exports |

Les contrôles sont appliqués côté serveur.

## Tableau de bord

- Dons ponctuels **encaissés** (statut COMPLETED, environnement courant uniquement)
- Versements mensuels **reçus** (paiements d’abonnement)
- Abonnements **actifs** et engagement mensuel associé (prévision ≠ encaissé)
- Derniers paiements, file de demandes, état PayPal / e-mail / stockage

## Contenu

1. **Pages & contenu** — importer, éditer blocs, brouillon, prévisualiser (`/preview/…`), publier, restaurer
2. Bouton **Modifier cette page** sur le site public (admins connectés)
3. **Médiathèque** — import image/PDF, alt, droits ; pas de pièces confidentielles
4. **Coordonnées & SEO** — état messagerie / PayPal / langues

## Finance

- Filtres par statut, export CSV (anti-formule)
- Résiliation abonnement avec confirmation (appel PayPal réel)
- Ne jamais mélanger sandbox et live

## Demandes

Messages contact, aide, bénévolat, partenariats : statuts et traitement dans **Messages & demandes**.
