# Configuration PayPal et messagerie

## PayPal (sandbox puis live)

1. Créer une app REST dans [PayPal Developer](https://developer.paypal.com/).
2. Copier **Client ID** et **Secret** (sandbox) dans `PAYPAL_CLIENT_ID` / `PAYPAL_CLIENT_SECRET`.
3. `PAYPAL_MODE=sandbox` et `NEXT_PUBLIC_PAYPAL_CLIENT_ID` (même Client ID sandbox).
4. Créer un webhook pointant vers `https://VOTRE_DOMAINE/api/donations/paypal/webhook`.
5. Événements recommandés :
   - `PAYMENT.CAPTURE.COMPLETED`
   - `PAYMENT.CAPTURE.REFUNDED`
   - `BILLING.SUBSCRIPTION.ACTIVATED`
   - `BILLING.SUBSCRIPTION.CANCELLED`
   - `BILLING.SUBSCRIPTION.SUSPENDED`
   - `BILLING.SUBSCRIPTION.EXPIRED`
   - `BILLING.SUBSCRIPTION.UPDATED`
   - `PAYMENT.SALE.COMPLETED`
6. Copier l’**Webhook ID** dans `PAYPAL_WEBHOOK_ID` (vérification de signature).
7. Tester don ponctuel + abonnement + webhook (y compris événement dupliqué).
8. Passer en live **uniquement** après validation du compte bénéficiaire : nouveaux identifiants live, `PAYPAL_MODE=live`, nouveau webhook live.

### Montants

- Suggérés ponctuels : 10 / 25 / 50 €
- Mensuels : 5 / 10 / 20 €
- Montant libre mensuel : `NEXT_PUBLIC_DONATION_MONTHLY_CUSTOM=true` seulement si validé (crée des plans PayPal réutilisés par montant)

Changer les montants suggérés **ne modifie pas** les abonnements déjà actifs.

### Important

- Le retour navigateur ne suffit pas : capture / statut vérifiés côté serveur.
- Secrets jamais exposés au navigateur ni dans les journaux.
- Sandbox et production séparés en base (`environment`).

## Messagerie

La boîte `info@fondationhassenjiagoo.com` **n’est pas créée par le code**. Chez le fournisseur :

1. Créer la boîte / alias.
2. Demander et publier les enregistrements DNS fournis : **MX, SPF, DKIM, DMARC** (valeurs du fournisseur uniquement — ne pas inventer).
3. Configurer Resend (ou équivalent) : `RESEND_API_KEY`, `RESEND_FROM` avec cette adresse **après** vérification du domaine.
4. Dans le dashboard (**Coordonnées**), l’état d’envoi reflète la config ; cocher mentalement « boîte créée » une fois fait côté fournisseur.

L’adresse peut être affichée publiquement avant l’envoi transactionnel ; ne l’utiliser comme expéditeur qu’après activation.
