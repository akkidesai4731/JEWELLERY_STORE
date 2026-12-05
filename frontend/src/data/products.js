// Temporary frontend catalogue. Later, this array will come from GET /api/products.
export const products = [
  {
    id: "royal-heritage-necklace",
    name: "Royal Heritage Necklace",
    category: "Necklaces",
    price: 185000,
    oldPrice: 210000,
    discount: 12,
    metal: "22K Gold",
    purity: "22K",
    weight: "32.5 g",
    description: "A timeless handcrafted necklace inspired by traditional Indian artistry, finished with intricate gold detailing and rich red accents.",
    image: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=1000&q=85",
    images: [
      "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=1000&q=85",
      "https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=1000&q=85",
      "https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=1000&q=85"
    ],
    featured: true
  },
  {
    id: "classic-diamond-earrings",
    name: "Classic Diamond Earrings",
    category: "Earrings",
    price: 85000,
    oldPrice: 100000,
    discount: 15,
    metal: "18K Gold",
    purity: "18K",
    weight: "8.2 g",
    description: "Elegant diamond-inspired drop earrings designed to add a graceful finish to celebrations and special occasions.",
    image: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=1000&q=85",
    images: [
      "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=1000&q=85",
      "https://images.unsplash.com/photo-1630019852942-f89202989a59?auto=format&fit=crop&w=1000&q=85"
    ],
    featured: true
  },
  {
    id: "temple-gold-ring",
    name: "Temple Gold Ring",
    category: "Rings",
    price: 45000,
    oldPrice: 50000,
    discount: 10,
    metal: "22K Gold",
    purity: "22K",
    weight: "6.1 g",
    description: "A statement ring with heritage-inspired detailing and a warm antique-gold finish.",
    image: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=1000&q=85",
    images: [
      "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=1000&q=85",
      "https://images.unsplash.com/photo-1603561596112-0a132b757442?auto=format&fit=crop&w=1000&q=85"
    ],
    featured: true
  },
  {
    id: "pearl-drop-earrings",
    name: "Pearl Drop Earrings",
    category: "Earrings",
    price: 32000,
    oldPrice: 36000,
    discount: 11,
    metal: "18K Gold",
    purity: "18K",
    weight: "4.8 g",
    description: "Soft pearl details meet a delicate gold setting in this versatile pair for day and evening wear.",
    image: "https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=1000&q=85",
    images: [
      "https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=1000&q=85",
      "https://images.unsplash.com/photo-1630019852942-f89202989a59?auto=format&fit=crop&w=1000&q=85"
    ],
    featured: true
  },
  {
    id: "diamond-pendant-set",
    name: "Diamond Pendant Set",
    category: "Necklaces",
    price: 125000,
    oldPrice: 140000,
    discount: 11,
    metal: "18K Gold",
    purity: "18K",
    weight: "18.0 g",
    description: "A refined pendant set with a delicate silhouette, made for gifting and memorable occasions.",
    image: "https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=1000&q=85",
    images: ["https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=1000&q=85"],
    featured: false
  },
  {
    id: "pearl-necklace",
    name: "Pearl Necklace",
    category: "Necklaces",
    price: 72000,
    oldPrice: 80000,
    discount: 10,
    metal: "18K Gold",
    purity: "18K",
    weight: "14.2 g",
    description: "A classic pearl necklace with understated detailing for timeless styling.",
    image: "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=1000&q=85",
    images: ["https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=1000&q=85"],
    featured: false
  },
  {
    id: "gold-bangle-set",
    name: "Gold Bangle Set",
    category: "Bangles",
    price: 65000,
    oldPrice: 72000,
    discount: 10,
    metal: "22K Gold",
    purity: "22K",
    weight: "12.7 g",
    description: "A coordinated bangle set with detailed goldwork, designed to complement festive and traditional looks.",
    image: "https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=1000&q=85",
    images: ["https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=1000&q=85"],
    featured: false
  },
  {
    id: "everyday-gold-bracelet",
    name: "Everyday Gold Bracelet",
    category: "Bracelets",
    price: 28000,
    oldPrice: 31000,
    discount: 10,
    metal: "18K Gold",
    purity: "18K",
    weight: "5.3 g",
    description: "A minimal bracelet that layers beautifully with your everyday jewellery.",
    image: "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=1000&q=85",
    images: ["https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=1000&q=85"],
    featured: false
  }
];

export const categories = [
  { name: "Necklaces", image: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=600&q=80" },
  { name: "Earrings", image: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=600&q=80" },
  { name: "Rings", image: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=600&q=80" },
  { name: "Bracelets", image: "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=600&q=80" },
  { name: "Bangles", image: "https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=600&q=80" },
  { name: "Mangalsutra", image: "https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=600&q=80" }
];

export const formatPrice = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(amount);
