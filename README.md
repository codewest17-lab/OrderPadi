# OrderPadi

Mobile-friendly order management starter for Nigerian social-commerce vendors.

## Included
- Firebase email/password registration and sign-in
- Password reset
- Business workspace creation
- Firestore-backed order creation and listing
- Pending order tracking and paid-order revenue display
- Responsive dashboard and Naira formatting

## Firebase setup
This project is configured for the existing Firebase project `orderpadi-734c6`.
Enable Email/Password under Firebase Authentication and create a Firestore database.
Publish the Firestore security rules separately. Never use open public rules.

## Local setup
Install Node.js, then run:

```bash
npm install
npx wrangler dev
```

## Deploy to Cloudflare
```bash
npx wrangler login
npm run deploy
```

## Important limitations
This is a starter, not a production-ready payment system. Paystack checkout and webhook verification, secure payment confirmation, receipt generation, dispatch messaging, inventory workflows, full customer-management screens, and hardened production security rules are not yet implemented. Do not mark payments as paid based on client-side actions.