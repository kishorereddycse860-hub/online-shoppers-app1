# ShopSense - Online Shoppers Purchase Intention Prediction

A demo online store that predicts whether a shopping session ends in a purchase, using a Logistic Regression model that runs in the browser.

## Pages
- `index.html` - home page (problem statement, cart summary, about the developer)
- `products.html` - products, search, categories and filters
- `product.html` - product details (Add to Cart / Buy Now)
- `cart.html` - cart
- `payment.html` - address and payment (Cash on Delivery, UPI, Card) - demo only
- `login.html` - login page (first page for everyone)
- `owner.html` - owner dashboard: orders, accept with delivery date, live visitors with prediction
- `my-orders.html` - customer order tracking
- `predictor.html` - customer purchase predictor (owner only)

## Logins (demo only)
- Owner: username `owner`, password `owner` - owner dashboard (orders, live visitors, predictor)
- Customer: any name with password `user@1` - store, cart, payment, My Orders
- Open the owner and the customer in two windows of the same browser, using the same link.

## Run / Deploy
1. Put `model.json` (made by `model/export_model.py` in Colab) inside the `model/` folder.
2. Upload everything to a GitHub repo, then Settings > Pages > Branch `main` / root.

## Author
Kishore Reddy Gayam - [GitHub](https://github.com/kishorereddycse860-hub) | [LinkedIn](https://www.linkedin.com/in/kishore-reddy-gayam-867254316) | kishorereddycse860@gmail.com
