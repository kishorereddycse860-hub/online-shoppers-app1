// products-data.js : sample products for the store (prices in Rupees)
// To use your own photo, set  img: "images/products/name.jpg"  for that product.

const CATEGORIES = ["Electronics", "Fashion", "Home & Kitchen", "Beauty", "Sports & Fitness", "Books & Stationery"];

const PRODUCTS = [
  // ----- Electronics -----
  { id: 1, name: "Wireless Bluetooth Headphones", category: "Electronics", brand: "SoundWave", price: 1999, mrp: 3499, rating: 4.4, reviews: 2150, emoji: "🎧", color: "linear-gradient(135deg,#dbe7ff,#b9ccff)", img: null, stock: 25,
    desc: "Over-ear wireless headphones with deep bass and a comfortable fit for all-day listening.",
    features: ["30 hours battery life", "Bluetooth 5.3", "Built-in microphone", "Foldable design"] },
  { id: 2, name: "Smart Watch with Heart Rate Monitor", category: "Electronics", brand: "TechNova", price: 2499, mrp: 4999, rating: 4.2, reviews: 980, emoji: "⌚", color: "linear-gradient(135deg,#e2f7ec,#b8ecd0)", img: null, stock: 18,
    desc: "Fitness smart watch that tracks steps, sleep and heart rate, with notifications on your wrist.",
    features: ["1.7 inch display", "7 day battery", "Water resistant", "20+ sports modes"] },
  { id: 3, name: "Portable Power Bank 20000mAh", category: "Electronics", brand: "ChargeMax", price: 1299, mrp: 1999, rating: 4.5, reviews: 3420, emoji: "🔋", color: "linear-gradient(135deg,#fff1d6,#ffdca1)", img: null, stock: 40,
    desc: "High capacity power bank with fast charging for phones, tablets and earbuds.",
    features: ["20000 mAh capacity", "22.5W fast charging", "Dual USB output", "Type-C input"] },
  { id: 4, name: "Bluetooth Speaker", category: "Electronics", brand: "SoundWave", price: 1499, mrp: 2599, rating: 4.3, reviews: 1760, emoji: "🔊", color: "linear-gradient(135deg,#f0e1ff,#d9b8ff)", img: null, stock: 30,
    desc: "Compact speaker with powerful sound and a splash proof body, perfect for trips.",
    features: ["12 hours playtime", "IPX6 splash proof", "Stereo pairing", "Built-in mic"] },

  // ----- Fashion -----
  { id: 5, name: "Men's Cotton Casual T-Shirt", category: "Fashion", brand: "UrbanFit", price: 499, mrp: 999, rating: 4.1, reviews: 5210, emoji: "👕", color: "linear-gradient(135deg,#ffe0e0,#ffbcbc)", img: null, stock: 60,
    desc: "Soft breathable cotton t-shirt with a regular fit, easy to wear every day.",
    features: ["100% cotton", "Regular fit", "Machine washable", "Sizes S to XXL"] },
  { id: 6, name: "Women's Floral Kurti", category: "Fashion", brand: "Ethnica", price: 799, mrp: 1599, rating: 4.3, reviews: 2890, emoji: "👗", color: "linear-gradient(135deg,#ffe4f1,#ffbfdd)", img: null, stock: 35,
    desc: "Elegant printed kurti with a comfortable cut, suitable for office and festive wear.",
    features: ["Rayon fabric", "Three quarter sleeves", "Printed design", "Sizes S to XL"] },
  { id: 7, name: "Running Sports Shoes", category: "Fashion", brand: "StrideX", price: 1799, mrp: 3299, rating: 4.4, reviews: 4100, emoji: "👟", color: "linear-gradient(135deg,#dff3ff,#b4e0ff)", img: null, stock: 22,
    desc: "Lightweight running shoes with cushioned soles and a breathable mesh upper.",
    features: ["Breathable mesh", "Cushioned sole", "Anti-slip grip", "Sizes 6 to 11"] },
  { id: 8, name: "Unisex Backpack 30L", category: "Fashion", brand: "UrbanFit", price: 999, mrp: 1899, rating: 4.2, reviews: 3330, emoji: "🎒", color: "linear-gradient(135deg,#e9f0d8,#cfe0a6)", img: null, stock: 28,
    desc: "Spacious backpack with a laptop compartment, ideal for college and travel.",
    features: ["30 litre capacity", "Fits 15.6 inch laptop", "Water resistant", "Padded straps"] },

  // ----- Home & Kitchen -----
  { id: 9, name: "Non-Stick Cookware Set (3 pcs)", category: "Home & Kitchen", brand: "HomeChef", price: 1599, mrp: 2999, rating: 4.3, reviews: 1890, emoji: "🍳", color: "linear-gradient(135deg,#ffe9d6,#ffd0a8)", img: null, stock: 15,
    desc: "Durable non-stick cookware set for everyday cooking with even heat spread.",
    features: ["3 piece set", "Induction base", "Cool touch handles", "PFOA free coating"] },
  { id: 10, name: "Electric Kettle 1.5L", category: "Home & Kitchen", brand: "HomeChef", price: 799, mrp: 1399, rating: 4.2, reviews: 2640, emoji: "☕", color: "linear-gradient(135deg,#fdeed9,#f7d9a8)", img: null, stock: 45,
    desc: "Stainless steel electric kettle that boils water fast, with auto shut-off.",
    features: ["1.5 litre capacity", "Auto shut-off", "Stainless steel", "1500W power"] },
  { id: 11, name: "LED Study Table Lamp", category: "Home & Kitchen", brand: "BrightHome", price: 599, mrp: 1099, rating: 4.4, reviews: 1520, emoji: "💡", color: "linear-gradient(135deg,#fffbd6,#fff09a)", img: null, stock: 50,
    desc: "Rechargeable LED lamp with three brightness levels and an eye-care light.",
    features: ["3 brightness modes", "Rechargeable", "Flexible neck", "Touch control"] },
  { id: 12, name: "Cotton Double Bedsheet Set", category: "Home & Kitchen", brand: "SoftNest", price: 899, mrp: 1799, rating: 4.1, reviews: 2210, emoji: "🛏️", color: "linear-gradient(135deg,#e3e9ff,#c5d0ff)", img: null, stock: 32,
    desc: "Soft cotton bedsheet with two pillow covers and a long-lasting printed design.",
    features: ["Double bed size", "2 pillow covers", "Pure cotton", "Colour fast"] },

  // ----- Beauty -----
  { id: 13, name: "Vitamin C Face Serum", category: "Beauty", brand: "GlowLab", price: 449, mrp: 799, rating: 4.3, reviews: 3870, emoji: "🧴", color: "linear-gradient(135deg,#fff0d1,#ffd98a)", img: null, stock: 70,
    desc: "Lightweight face serum that helps brighten skin and reduce dark spots.",
    features: ["30 ml bottle", "For all skin types", "Dermatologically tested", "Paraben free"] },
  { id: 14, name: "Matte Lipstick Set (4 shades)", category: "Beauty", brand: "ColorPop Co", price: 599, mrp: 1199, rating: 4.0, reviews: 2450, emoji: "💄", color: "linear-gradient(135deg,#ffdce6,#ffb3c8)", img: null, stock: 55,
    desc: "Long lasting matte lipsticks in four popular shades with a smooth finish.",
    features: ["4 shades", "Long lasting", "Smudge proof", "Vitamin E enriched"] },
  { id: 15, name: "Herbal Hair Oil 200ml", category: "Beauty", brand: "NatureRoot", price: 249, mrp: 399, rating: 4.4, reviews: 4980, emoji: "🌿", color: "linear-gradient(135deg,#dff5dc,#b5e6ae)", img: null, stock: 80,
    desc: "Ayurvedic hair oil made with natural herbs to nourish the scalp and reduce hair fall.",
    features: ["200 ml", "Natural herbs", "No mineral oil", "Suitable for daily use"] },
  { id: 16, name: "Men's Grooming Kit", category: "Beauty", brand: "GlowLab", price: 1099, mrp: 1999, rating: 4.2, reviews: 1230, emoji: "🪒", color: "linear-gradient(135deg,#e1e6ee,#c3cbda)", img: null, stock: 26,
    desc: "Complete grooming kit with trimmer, comb and accessories for daily care.",
    features: ["Cordless trimmer", "60 min runtime", "4 comb lengths", "USB charging"] },

  // ----- Sports & Fitness -----
  { id: 17, name: "Yoga Mat 6mm", category: "Sports & Fitness", brand: "FitLife", price: 549, mrp: 999, rating: 4.3, reviews: 2760, emoji: "🧘", color: "linear-gradient(135deg,#e6dcff,#cbb9ff)", img: null, stock: 48,
    desc: "Anti-slip yoga mat with good cushioning for yoga, stretching and floor exercises.",
    features: ["6 mm thick", "Anti-slip surface", "Lightweight", "Carry strap included"] },
  { id: 18, name: "Adjustable Dumbbell Set 10kg", category: "Sports & Fitness", brand: "FitLife", price: 1899, mrp: 3199, rating: 4.4, reviews: 1640, emoji: "🏋️", color: "linear-gradient(135deg,#dde3ee,#b9c3d6)", img: null, stock: 14,
    desc: "Adjustable dumbbell set for home workouts, with easy to change weight plates.",
    features: ["10 kg total", "Adjustable plates", "Anti-rust coating", "Comfort grip"] },
  { id: 19, name: "Cricket Bat (Kashmir Willow)", category: "Sports & Fitness", brand: "StrideX", price: 1299, mrp: 2299, rating: 4.1, reviews: 870, emoji: "🏏", color: "linear-gradient(135deg,#f6e8d2,#e8cfa4)", img: null, stock: 20,
    desc: "Well balanced Kashmir willow bat, great for tennis ball and leather ball practice.",
    features: ["Kashmir willow", "Full size", "Cane handle", "Grip included"] },
  { id: 20, name: "Stainless Steel Water Bottle 1L", category: "Sports & Fitness", brand: "FitLife", price: 399, mrp: 699, rating: 4.5, reviews: 6120, emoji: "🧊", color: "linear-gradient(135deg,#d9f4f7,#aee6ec)", img: null, stock: 90,
    desc: "Insulated steel bottle that keeps drinks cold for 24 hours and hot for 12 hours.",
    features: ["1 litre", "Keeps cold 24 hrs", "Leak proof lid", "BPA free"] },

  // ----- Books & Stationery -----
  { id: 21, name: "Python Programming for Beginners", category: "Books & Stationery", brand: "CodePress", price: 349, mrp: 599, rating: 4.5, reviews: 2980, emoji: "📘", color: "linear-gradient(135deg,#d9e8ff,#aecbff)", img: null, stock: 60,
    desc: "Step by step guide to learn Python from basics, with practice problems in each chapter.",
    features: ["350 pages", "Practice problems", "Beginner friendly", "Paperback"] },
  { id: 22, name: "Data Structures Made Easy", category: "Books & Stationery", brand: "CodePress", price: 429, mrp: 749, rating: 4.4, reviews: 1870, emoji: "📗", color: "linear-gradient(135deg,#dcf3dc,#b0e3b0)", img: null, stock: 42,
    desc: "Clear explanations of arrays, trees, graphs and algorithms with worked examples.",
    features: ["420 pages", "Worked examples", "Interview questions", "Paperback"] },
  { id: 23, name: "Premium Notebook Pack (5 pcs)", category: "Books & Stationery", brand: "PaperCraft", price: 299, mrp: 499, rating: 4.2, reviews: 3340, emoji: "📓", color: "linear-gradient(135deg,#ffe8cc,#ffcf99)", img: null, stock: 100,
    desc: "Set of five ruled notebooks with thick pages, ideal for classes and notes.",
    features: ["5 notebooks", "200 pages each", "Ruled pages", "Strong binding"] },
  { id: 24, name: "Gel Pen Set (20 colours)", category: "Books & Stationery", brand: "PaperCraft", price: 199, mrp: 349, rating: 4.3, reviews: 2150, emoji: "🖊️", color: "linear-gradient(135deg,#ffe0f5,#ffbdea)", img: null, stock: 120,
    desc: "Smooth writing gel pens in 20 bright colours for notes, diagrams and journaling.",
    features: ["20 colours", "0.5 mm tip", "Quick drying ink", "Comfort grip"] }
];

const BRANDS = [...new Set(PRODUCTS.map(p => p.brand))].sort();

// ----- small helpers used by all pages -----
function formatINR(n) { return "₹" + n.toLocaleString("en-IN"); }
function getProduct(id) { return PRODUCTS.find(p => p.id === Number(id)); }
function discountPercent(p) { return Math.round((1 - p.price / p.mrp) * 100); }
function starText(r) { return "★".repeat(Math.round(r)) + "☆".repeat(5 - Math.round(r)) + " " + r.toFixed(1); }
