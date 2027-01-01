# ShopSense — Online Shoppers Purchase Intention Prediction

Academic demo online store with the original Logistic Regression model running in the browser. Secure Google login and shared cloud orders are prepared on this branch; they require a real Firebase project before deployment.

## Architecture
- Static HTML/CSS/JS on existing GitHub Pages URL.
- Firebase Authentication with Google and per-browser-tab sessions.
- Firestore orders use the authenticated UID; the customer sees only their own orders and an authorized owner sees all.
- Realtime subscriptions synchronize new orders and status changes across devices.
- Owner privileges require an administrator-created document in `admins/{Firebase UID}`; clients cannot grant themselves owner access.
- Visitor analytics for the existing ML predictor is optional and limited to opted-in signed-in account activity.
- Cart stays device-local, separated by Firebase UID. Old localStorage orders are not silently migrated.
- No real payment or fulfillment. The demo asks for fictional delivery info and no payment credentials; pricing is a simulated client catalog, not production commerce.

## One-time Firebase provisioning (project administrator)
1. Open Firebase Console and select/create a project under the intended owner's account. Use no paid services.
2. Register a Web App and set its public SDK config in `js/firebase-config.js` (never use a service-account key).
3. In Authentication > Sign-in method, enable Google and select a support email. Under Settings > Authorized domains, add `kishorereddycse860-hub.github.io`.
4. Create a Standard edition Firestore database in a suitable region, using production/locked-down rules. Publish the exact `firestore.rules` **before** connecting the public app.
5. Sign in to the configured preview once with the intended owner Google account. In Firebase Authentication > Users, copy that user's UID and verify the account. In the Firebase Console, create document `admins/<UID>` (a field `role: "owner"` is fine). Do not let customers create this document. Sign out and sign in again.
6. Test on separate accounts/devices: A customer places a fictional order; owner sees it, accepts, sets delivery date, customer sees update; second customer cannot read the first order and cannot access owner functions. Verify unauthenticated reads/writes denied; run rules test suite. Review quota and privacy before publishing.
7. Preserve existing Pages main/root deployment by merging only after configuration and tests pass.

No public deployment claimed until these steps are verified. Firebase web config is public by design; rules enforce access. The model artifacts remain unchanged.

## Pages
Home, products, product details, cart, demo checkout, Google login, customer orders, owner dashboard and ML predictor.

## Author
Kishore Reddy Gayam — [GitHub](https://github.com/kishorereddycse860-hub).
