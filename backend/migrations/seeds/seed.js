/**
 * Seed script for NPMX Ecommerce
 * Run: node migrations/seeds/seed.js
 *
 * This inserts fashion mock data into Supabase.
 * Requires SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in config.env
 */
require("dotenv").config({ path: "./config/config.env" });
const { supabaseAdmin } = require("../../config/supabase");

const categories = [
  { name: "Women", slug: "women", description: "Women's fashion collection", sort_order: 1 },
  { name: "Men", slug: "men", description: "Men's fashion collection", sort_order: 2 },
  { name: "Accessories", slug: "accessories", description: "Fashion accessories", sort_order: 3 },
  { name: "Shoes", slug: "shoes", description: "Footwear for all", sort_order: 4 },
];

const subcategories = [
  { name: "Dresses", slug: "dresses", description: "Elegant dresses for every occasion", parent_slug: "women", sort_order: 1 },
  { name: "Tops & Blouses", slug: "tops-blouses", description: "Stylish tops and blouses", parent_slug: "women", sort_order: 2 },
  { name: "Jeans & Pants", slug: "women-jeans-pants", description: "Women's jeans and pants", parent_slug: "women", sort_order: 3 },
  { name: "Jackets & Coats", slug: "women-jackets", description: "Outerwear for women", parent_slug: "women", sort_order: 4 },
  { name: "T-Shirts", slug: "men-tshirts", description: "Casual and graphic tees", parent_slug: "men", sort_order: 1 },
  { name: "Shirts", slug: "men-shirts", description: "Formal and casual shirts", parent_slug: "men", sort_order: 2 },
  { name: "Jeans & Pants", slug: "men-jeans-pants", description: "Men's jeans and pants", parent_slug: "men", sort_order: 3 },
  { name: "Jackets & Coats", slug: "men-jackets", description: "Outerwear for men", parent_slug: "men", sort_order: 4 },
  { name: "Bags", slug: "bags", description: "Handbags, backpacks, and more", parent_slug: "accessories", sort_order: 1 },
  { name: "Jewelry", slug: "jewelry", description: "Rings, necklaces, bracelets", parent_slug: "accessories", sort_order: 2 },
  { name: "Watches", slug: "watches", description: "Luxury and casual watches", parent_slug: "accessories", sort_order: 3 },
  { name: "Sneakers", slug: "sneakers", description: "Casual sneakers", parent_slug: "shoes", sort_order: 1 },
  { name: "Heels", slug: "heels", description: "Elegant heels", parent_slug: "shoes", sort_order: 2 },
  { name: "Boots", slug: "boots", description: "Ankle and knee-high boots", parent_slug: "shoes", sort_order: 3 },
];

const products = [
  // Women - Dresses
  {
    name: "Floral Maxi Dress",
    slug: "floral-maxi-dress",
    description: "A beautiful floral print maxi dress perfect for summer outings. Made with lightweight, breathable fabric featuring a flattering A-line silhouette. Features adjustable spaghetti straps and a smocked bodice for a comfortable fit.",
    short_description: "Lightweight floral maxi dress with adjustable straps",
    sku: "WD-FMD-001",
    price: 89.99,
    discount_price: 69.99,
    cost_price: 35.0,
    stock_quantity: 45,
    category_slug: "dresses",
    brand: "NPMX Couture",
    tags: ["summer", "floral", "maxi", "casual"],
    is_featured: true,
    images: [
      { url: "https://images.unsplash.com/photo-1572804013427-4d7ca7268217?w=800", alt_text: "Floral Maxi Dress Front", is_primary: true },
      { url: "https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=800", alt_text: "Floral Maxi Dress Side" },
    ],
    variants: [
      { name: "S / Pink", sku: "WD-FMD-001-S-PNK", stock_quantity: 12, attributes: { size: "S", color: "Pink" } },
      { name: "M / Pink", sku: "WD-FMD-001-M-PNK", stock_quantity: 15, attributes: { size: "M", color: "Pink" } },
      { name: "L / Pink", sku: "WD-FMD-001-L-PNK", stock_quantity: 10, attributes: { size: "L", color: "Pink" } },
      { name: "M / Blue", sku: "WD-FMD-001-M-BLU", stock_quantity: 8, attributes: { size: "M", color: "Blue" } },
    ],
  },
  {
    name: "Little Black Dress",
    slug: "little-black-dress",
    description: "The timeless little black dress reimagined with a modern twist. Features a fitted bodice with a subtle sweetheart neckline and a flared skirt that falls just above the knee. Perfect for cocktail parties and evening events.",
    short_description: "Classic little black dress with a modern twist",
    sku: "WD-LBD-002",
    price: 129.99,
    discount_price: null,
    cost_price: 50.0,
    stock_quantity: 30,
    category_slug: "dresses",
    brand: "NPMX Couture",
    tags: ["classic", "evening", "cocktail", "black"],
    is_featured: true,
    images: [
      { url: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=800", alt_text: "Little Black Dress", is_primary: true },
    ],
    variants: [
      { name: "XS / Black", sku: "WD-LBD-002-XS", stock_quantity: 8, attributes: { size: "XS", color: "Black" } },
      { name: "S / Black", sku: "WD-LBD-002-S", stock_quantity: 10, attributes: { size: "S", color: "Black" } },
      { name: "M / Black", sku: "WD-LBD-002-M", stock_quantity: 7, attributes: { size: "M", color: "Black" } },
      { name: "L / Black", sku: "WD-LBD-002-L", stock_quantity: 5, attributes: { size: "L", color: "Black" } },
    ],
  },
  // Women - Tops
  {
    name: "Silk Camisole Top",
    slug: "silk-camisole-top",
    description: "Luxurious silk camisole in a versatile neutral tone. Features a V-neckline with delicate lace trim and adjustable straps. Can be dressed up or down for any occasion.",
    short_description: "Luxurious silk cami with lace trim",
    sku: "WT-SCT-001",
    price: 59.99,
    discount_price: 45.99,
    cost_price: 22.0,
    stock_quantity: 60,
    category_slug: "tops-blouses",
    brand: "NPMX Essentials",
    tags: ["silk", "camisole", "elegant", "versatile"],
    is_featured: false,
    images: [
      { url: "https://images.unsplash.com/photo-1564246544814-647aff343f40?w=800", alt_text: "Silk Camisole Top", is_primary: true },
    ],
    variants: [
      { name: "S / Cream", sku: "WT-SCT-001-S-CRM", stock_quantity: 20, attributes: { size: "S", color: "Cream" } },
      { name: "M / Cream", sku: "WT-SCT-001-M-CRM", stock_quantity: 20, attributes: { size: "M", color: "Cream" } },
      { name: "L / Cream", sku: "WT-SCT-001-L-CRM", stock_quantity: 20, attributes: { size: "L", color: "Cream" } },
    ],
  },
  // Women - Jeans
  {
    name: "High-Waist Skinny Jeans",
    slug: "high-waist-skinny-jeans",
    description: "Classic high-waisted skinny jeans in premium stretch denim. Features a comfortable high-rise fit that flatters your figure. Five-pocket styling with a zipper fly closure.",
    short_description: "Premium stretch high-waist skinny jeans",
    sku: "WJ-HSJ-001",
    price: 79.99,
    discount_price: null,
    cost_price: 30.0,
    stock_quantity: 50,
    category_slug: "women-jeans-pants",
    brand: "NPMX Denim",
    tags: ["jeans", "skinny", "high-waist", "denim"],
    is_featured: false,
    images: [
      { url: "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=800", alt_text: "High-Waist Skinny Jeans", is_primary: true },
    ],
    variants: [
      { name: "26 / Dark Blue", sku: "WJ-HSJ-001-26", stock_quantity: 12, attributes: { size: "26", color: "Dark Blue" } },
      { name: "28 / Dark Blue", sku: "WJ-HSJ-001-28", stock_quantity: 15, attributes: { size: "28", color: "Dark Blue" } },
      { name: "30 / Dark Blue", sku: "WJ-HSJ-001-30", stock_quantity: 13, attributes: { size: "30", color: "Dark Blue" } },
      { name: "32 / Dark Blue", sku: "WJ-HSJ-001-32", stock_quantity: 10, attributes: { size: "32", color: "Dark Blue" } },
    ],
  },
  // Men - T-Shirts
  {
    name: "Classic Crew Neck Tee",
    slug: "classic-crew-neck-tee",
    description: "Essential crew neck t-shirt made from 100% organic cotton. Features a relaxed fit with a soft-washed finish for all-day comfort. Ribbed crewneck maintains its shape wash after wash.",
    short_description: "100% organic cotton crew neck tee",
    sku: "MT-CNT-001",
    price: 29.99,
    discount_price: 24.99,
    cost_price: 10.0,
    stock_quantity: 100,
    category_slug: "men-tshirts",
    brand: "NPMX Basics",
    tags: ["basic", "cotton", "crew-neck", "casual"],
    is_featured: true,
    images: [
      { url: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800", alt_text: "Classic Crew Neck Tee White", is_primary: true },
      { url: "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=800", alt_text: "Classic Crew Neck Tee Black" },
    ],
    variants: [
      { name: "S / White", sku: "MT-CNT-001-S-WHT", stock_quantity: 20, attributes: { size: "S", color: "White" } },
      { name: "M / White", sku: "MT-CNT-001-M-WHT", stock_quantity: 25, attributes: { size: "M", color: "White" } },
      { name: "L / White", sku: "MT-CNT-001-L-WHT", stock_quantity: 20, attributes: { size: "L", color: "White" } },
      { name: "M / Black", sku: "MT-CNT-001-M-BLK", stock_quantity: 20, attributes: { size: "M", color: "Black" } },
      { name: "L / Black", sku: "MT-CNT-001-L-BLK", stock_quantity: 15, attributes: { size: "L", color: "Black" } },
    ],
  },
  // Men - Shirts
  {
    name: "Oxford Button-Down Shirt",
    slug: "oxford-button-down-shirt",
    description: "A timeless Oxford cloth button-down shirt in premium cotton. Features a classic collar, single chest pocket, and a slim fit that transitions effortlessly from office to weekend. Available in multiple colors.",
    short_description: "Premium Oxford cotton button-down shirt",
    sku: "MS-OBD-001",
    price: 69.99,
    discount_price: null,
    cost_price: 28.0,
    stock_quantity: 40,
    category_slug: "men-shirts",
    brand: "NPMX Classic",
    tags: ["oxford", "formal", "button-down", "cotton"],
    is_featured: true,
    images: [
      { url: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=800", alt_text: "Oxford Button-Down Shirt Blue", is_primary: true },
    ],
    variants: [
      { name: "S / Light Blue", sku: "MS-OBD-001-S-LBL", stock_quantity: 10, attributes: { size: "S", color: "Light Blue" } },
      { name: "M / Light Blue", sku: "MS-OBD-001-M-LBL", stock_quantity: 12, attributes: { size: "M", color: "Light Blue" } },
      { name: "L / Light Blue", sku: "MS-OBD-001-L-LBL", stock_quantity: 10, attributes: { size: "L", color: "Light Blue" } },
      { name: "M / White", sku: "MS-OBD-001-M-WHT", stock_quantity: 8, attributes: { size: "M", color: "White" } },
    ],
  },
  // Men - Jeans
  {
    name: "Slim Fit Chino Pants",
    slug: "slim-fit-chino-pants",
    description: "Versatile slim fit chino pants crafted from soft stretch cotton twill. Features a mid-rise waist, slash pockets, and a tapered leg for a modern silhouette. Perfect for smart-casual styling.",
    short_description: "Stretch cotton slim fit chinos",
    sku: "MJ-SFC-001",
    price: 59.99,
    discount_price: 49.99,
    cost_price: 24.0,
    stock_quantity: 55,
    category_slug: "men-jeans-pants",
    brand: "NPMX Classic",
    tags: ["chino", "slim-fit", "casual", "cotton"],
    is_featured: false,
    images: [
      { url: "https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=800", alt_text: "Slim Fit Chino Pants", is_primary: true },
    ],
    variants: [
      { name: "30 / Khaki", sku: "MJ-SFC-001-30-KHK", stock_quantity: 15, attributes: { size: "30", color: "Khaki" } },
      { name: "32 / Khaki", sku: "MJ-SFC-001-32-KHK", stock_quantity: 15, attributes: { size: "32", color: "Khaki" } },
      { name: "34 / Khaki", sku: "MJ-SFC-001-34-KHK", stock_quantity: 15, attributes: { size: "34", color: "Khaki" } },
      { name: "32 / Navy", sku: "MJ-SFC-001-32-NVY", stock_quantity: 10, attributes: { size: "32", color: "Navy" } },
    ],
  },
  // Men - Jackets
  {
    name: "Leather Biker Jacket",
    slug: "leather-biker-jacket",
    description: "Iconic leather biker jacket in genuine lambskin leather. Features asymmetric zip closure, snap-down lapels, zippered pockets, and quilted lining. A statement piece that gets better with age.",
    short_description: "Genuine lambskin leather biker jacket",
    sku: "MJ-LBJ-001",
    price: 299.99,
    discount_price: 249.99,
    cost_price: 120.0,
    stock_quantity: 15,
    category_slug: "men-jackets",
    brand: "NPMX Premium",
    tags: ["leather", "biker", "jacket", "premium"],
    is_featured: true,
    images: [
      { url: "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800", alt_text: "Leather Biker Jacket", is_primary: true },
    ],
    variants: [
      { name: "S / Black", sku: "MJ-LBJ-001-S-BLK", stock_quantity: 3, attributes: { size: "S", color: "Black" } },
      { name: "M / Black", sku: "MJ-LBJ-001-M-BLK", stock_quantity: 5, attributes: { size: "M", color: "Black" } },
      { name: "L / Black", sku: "MJ-LBJ-001-L-BLK", stock_quantity: 4, attributes: { size: "L", color: "Black" } },
      { name: "XL / Black", sku: "MJ-LBJ-001-XL-BLK", stock_quantity: 3, attributes: { size: "XL", color: "Black" } },
    ],
  },
  // Accessories - Bags
  {
    name: "Leather Tote Bag",
    slug: "leather-tote-bag",
    description: "Spacious leather tote bag crafted from full-grain vegetable-tanned leather. Features interior zip pocket, two slip pockets, and magnetic snap closure. Includes a detachable crossbody strap for versatile carrying.",
    short_description: "Full-grain leather tote with crossbody strap",
    sku: "AB-LTB-001",
    price: 189.99,
    discount_price: 159.99,
    cost_price: 65.0,
    stock_quantity: 25,
    category_slug: "bags",
    brand: "NPMX Luxe",
    tags: ["leather", "tote", "bag", "luxury"],
    is_featured: true,
    images: [
      { url: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800", alt_text: "Leather Tote Bag", is_primary: true },
    ],
    variants: [
      { name: "Tan", sku: "AB-LTB-001-TAN", stock_quantity: 10, attributes: { color: "Tan" } },
      { name: "Black", sku: "AB-LTB-001-BLK", stock_quantity: 10, attributes: { color: "Black" } },
      { name: "Brown", sku: "AB-LTB-001-BRN", stock_quantity: 5, attributes: { color: "Brown" } },
    ],
  },
  // Accessories - Watches
  {
    name: "Minimalist Watch",
    slug: "minimalist-watch",
    description: "Sleek minimalist watch with a 40mm stainless steel case and sapphire crystal glass. Features Japanese quartz movement, water-resistant to 50m, and an interchangeable genuine leather strap.",
    short_description: "40mm stainless steel minimalist watch",
    sku: "AW-MW-001",
    price: 149.99,
    discount_price: null,
    cost_price: 55.0,
    stock_quantity: 20,
    category_slug: "watches",
    brand: "NPMX Timepiece",
    tags: ["watch", "minimalist", "stainless-steel", "luxury"],
    is_featured: true,
    images: [
      { url: "https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=800", alt_text: "Minimalist Watch", is_primary: true },
    ],
    variants: [
      { name: "Silver / White Dial", sku: "AW-MW-001-SLV", stock_quantity: 8, attributes: { color: "Silver", dial: "White" } },
      { name: "Gold / Black Dial", sku: "AW-MW-001-GLD", stock_quantity: 7, attributes: { color: "Gold", dial: "Black" } },
      { name: "Rose Gold / Pink Dial", sku: "AW-MW-001-RSG", stock_quantity: 5, attributes: { color: "Rose Gold", dial: "Pink" } },
    ],
  },
  // Shoes - Sneakers
  {
    name: "Urban Runner Sneakers",
    slug: "urban-runner-sneakers",
    description: "Modern urban runner sneakers with a breathable mesh upper and chunky sole. Features memory foam insole for all-day comfort, durable rubber outsole with excellent grip, and reflective details for visibility.",
    short_description: "Breathable mesh urban runner with chunky sole",
    sku: "SS-URS-001",
    price: 109.99,
    discount_price: 89.99,
    cost_price: 40.0,
    stock_quantity: 35,
    category_slug: "sneakers",
    brand: "NPMX Sport",
    tags: ["sneakers", "running", "urban", "mesh"],
    is_featured: true,
    images: [
      { url: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800", alt_text: "Urban Runner Sneakers Red", is_primary: true },
      { url: "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=800", alt_text: "Urban Runner Sneakers Side" },
    ],
    variants: [
      { name: "US 8 / Red", sku: "SS-URS-001-8-RED", stock_quantity: 8, attributes: { size: "US 8", color: "Red" } },
      { name: "US 9 / Red", sku: "SS-URS-001-9-RED", stock_quantity: 10, attributes: { size: "US 9", color: "Red" } },
      { name: "US 10 / Red", sku: "SS-URS-001-10-RED", stock_quantity: 9, attributes: { size: "US 10", color: "Red" } },
      { name: "US 11 / Red", sku: "SS-URS-001-11-RED", stock_quantity: 8, attributes: { size: "US 11", color: "Red" } },
    ],
  },
  // Shoes - Boots
  {
    name: "Chelsea Ankle Boots",
    slug: "chelsea-ankle-boots",
    description: "Classic Chelsea ankle boots in premium suede with elastic side panels and a pull tab at the back. Features a comfortable block heel, cushioned insole, and durable Goodyear welt construction.",
    short_description: "Premium suede Chelsea boots with block heel",
    sku: "SB-CAB-001",
    price: 159.99,
    discount_price: 139.99,
    cost_price: 60.0,
    stock_quantity: 22,
    category_slug: "boots",
    brand: "NPMX Premium",
    tags: ["boots", "chelsea", "suede", "ankle"],
    is_featured: false,
    images: [
      { url: "https://images.unsplash.com/photo-1638247025967-b4e38f787b76?w=800", alt_text: "Chelsea Ankle Boots", is_primary: true },
    ],
    variants: [
      { name: "US 7 / Tan", sku: "SB-CAB-001-7-TAN", stock_quantity: 5, attributes: { size: "US 7", color: "Tan" } },
      { name: "US 8 / Tan", sku: "SB-CAB-001-8-TAN", stock_quantity: 6, attributes: { size: "US 8", color: "Tan" } },
      { name: "US 9 / Tan", sku: "SB-CAB-001-9-TAN", stock_quantity: 6, attributes: { size: "US 9", color: "Tan" } },
      { name: "US 10 / Tan", sku: "SB-CAB-001-10-TAN", stock_quantity: 5, attributes: { size: "US 10", color: "Tan" } },
    ],
  },
  // Accessories - Jewelry
  {
    name: "Gold Chain Necklace",
    slug: "gold-chain-necklace",
    description: "Elegant 18K gold-plated chain necklace with a modern link design. Features an adjustable length from 16 to 20 inches with a lobster claw clasp. Tarnish-resistant and hypoallergenic.",
    short_description: "18K gold-plated adjustable chain necklace",
    sku: "AJ-GCN-001",
    price: 49.99,
    discount_price: 39.99,
    cost_price: 15.0,
    stock_quantity: 40,
    category_slug: "jewelry",
    brand: "NPMX Luxe",
    tags: ["necklace", "gold", "chain", "jewelry"],
    is_featured: false,
    images: [
      { url: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=800", alt_text: "Gold Chain Necklace", is_primary: true },
    ],
    variants: [
      { name: "16 inch", sku: "AJ-GCN-001-16", stock_quantity: 15, attributes: { length: "16 inch" } },
      { name: "18 inch", sku: "AJ-GCN-001-18", stock_quantity: 15, attributes: { length: "18 inch" } },
      { name: "20 inch", sku: "AJ-GCN-001-20", stock_quantity: 10, attributes: { length: "20 inch" } },
    ],
  },
  // Women - Jackets
  {
    name: "Wool Blend Overcoat",
    slug: "wool-blend-overcoat",
    description: "Luxurious wool blend overcoat with a tailored fit. Features notched lapels, double-breasted button closure, side pockets, and a back vent. Fully lined with a satin interior for easy layering.",
    short_description: "Tailored wool blend double-breasted overcoat",
    sku: "WO-WBO-001",
    price: 249.99,
    discount_price: 199.99,
    cost_price: 90.0,
    stock_quantity: 18,
    category_slug: "women-jackets",
    brand: "NPMX Premium",
    tags: ["coat", "wool", "overcoat", "winter"],
    is_featured: false,
    images: [
      { url: "https://images.unsplash.com/photo-1539533113208-f6df8cc8b543?w=800", alt_text: "Wool Blend Overcoat", is_primary: true },
    ],
    variants: [
      { name: "S / Camel", sku: "WO-WBO-001-S-CML", stock_quantity: 5, attributes: { size: "S", color: "Camel" } },
      { name: "M / Camel", sku: "WO-WBO-001-M-CML", stock_quantity: 5, attributes: { size: "M", color: "Camel" } },
      { name: "L / Camel", sku: "WO-WBO-001-L-CML", stock_quantity: 4, attributes: { size: "L", color: "Camel" } },
      { name: "M / Black", sku: "WO-WBO-001-M-BLK", stock_quantity: 4, attributes: { size: "M", color: "Black" } },
    ],
  },
  // Shoes - Heels
  {
    name: "Pointed Toe Stiletto Heels",
    slug: "pointed-toe-stiletto-heels",
    description: "Sophisticated pointed toe stiletto heels in patent leather. Features a 4-inch heel height, cushioned insole, and non-slip rubber sole. The perfect statement shoe for special occasions.",
    short_description: "Patent leather pointed toe stilettos",
    sku: "SH-PTS-001",
    price: 119.99,
    discount_price: null,
    cost_price: 42.0,
    stock_quantity: 28,
    category_slug: "heels",
    brand: "NPMX Luxe",
    tags: ["heels", "stiletto", "patent", "formal"],
    is_featured: false,
    images: [
      { url: "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=800", alt_text: "Pointed Toe Stiletto Heels", is_primary: true },
    ],
    variants: [
      { name: "US 6 / Red", sku: "SH-PTS-001-6-RED", stock_quantity: 5, attributes: { size: "US 6", color: "Red" } },
      { name: "US 7 / Red", sku: "SH-PTS-001-7-RED", stock_quantity: 7, attributes: { size: "US 7", color: "Red" } },
      { name: "US 8 / Red", sku: "SH-PTS-001-8-RED", stock_quantity: 6, attributes: { size: "US 8", color: "Red" } },
      { name: "US 7 / Black", sku: "SH-PTS-001-7-BLK", stock_quantity: 5, attributes: { size: "US 7", color: "Black" } },
      { name: "US 8 / Black", sku: "SH-PTS-001-8-BLK", stock_quantity: 5, attributes: { size: "US 8", color: "Black" } },
    ],
  },
];

async function seed() {
  console.log("🌱 Starting seed...\n");

  try {
    // 1. Insert parent categories
    console.log("📁 Inserting categories...");
    const { data: insertedCategories, error: catError } = await supabaseAdmin
      .from("categories")
      .upsert(categories, { onConflict: "slug" })
      .select();

    if (catError) throw new Error(`Categories: ${catError.message}`);
    console.log(`   ✅ ${insertedCategories.length} parent categories inserted`);

    // 2. Insert subcategories
    const subCatData = subcategories.map((sub) => {
      const parent = insertedCategories.find((c) => c.slug === sub.parent_slug);
      const { parent_slug, ...rest } = sub;
      return { ...rest, parent_id: parent?.id || null };
    });

    const { data: insertedSubcats, error: subCatError } = await supabaseAdmin
      .from("categories")
      .upsert(subCatData, { onConflict: "slug" })
      .select();

    if (subCatError) throw new Error(`Subcategories: ${subCatError.message}`);
    console.log(`   ✅ ${insertedSubcats.length} subcategories inserted`);

    const allCategories = [...insertedCategories, ...insertedSubcats];

    // 3. Insert products with images and variants
    console.log("\n📦 Inserting products...");
    for (const product of products) {
      const category = allCategories.find((c) => c.slug === product.category_slug);
      const { images, variants, category_slug, ...productData } = product;
      productData.category_id = category?.id || null;

      const { data: insertedProduct, error: prodError } = await supabaseAdmin
        .from("products")
        .upsert(productData, { onConflict: "slug" })
        .select()
        .single();

      if (prodError) {
        console.error(`   ❌ Product "${product.name}": ${prodError.message}`);
        continue;
      }
      console.log(`   ✅ ${insertedProduct.name}`);

      // Insert images
      if (images?.length) {
        const imageData = images.map((img, idx) => ({
          product_id: insertedProduct.id,
          url: img.url,
          alt_text: img.alt_text,
          is_primary: img.is_primary || false,
          sort_order: idx,
        }));

        // Delete existing images first
        await supabaseAdmin.from("product_images").delete().eq("product_id", insertedProduct.id);
        const { error: imgError } = await supabaseAdmin.from("product_images").insert(imageData);
        if (imgError) console.error(`      ⚠️  Images: ${imgError.message}`);
        else console.log(`      📸 ${imageData.length} images`);
      }

      // Insert variants
      if (variants?.length) {
        const variantData = variants.map((v) => ({
          product_id: insertedProduct.id,
          name: v.name,
          sku: v.sku,
          stock_quantity: v.stock_quantity,
          attributes: v.attributes,
        }));

        // Delete existing variants first
        await supabaseAdmin.from("product_variants").delete().eq("product_id", insertedProduct.id);
        const { error: varError } = await supabaseAdmin.from("product_variants").insert(variantData);
        if (varError) console.error(`      ⚠️  Variants: ${varError.message}`);
        else console.log(`      🏷️  ${variantData.length} variants`);
      }
    }

    console.log("\n✅ Seed completed successfully!");
  } catch (error) {
    console.error("\n❌ Seed failed:", error.message);
    process.exit(1);
  }
}

seed();
