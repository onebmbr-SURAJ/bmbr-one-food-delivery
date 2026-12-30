import catBiryani from "@/assets/cat-biryani.jpg.asset.json";
import catBurger from "@/assets/cat-burger.jpg.asset.json";
import catChinese from "@/assets/cat-chinese.jpg.asset.json";
import catDesserts from "@/assets/cat-desserts.jpg.asset.json";
import catPizza from "@/assets/cat-pizza.jpg.asset.json";
import catThali from "@/assets/cat-thali.jpg.asset.json";
import restBiryani from "@/assets/rest-biryani.jpg.asset.json";
import restBurger from "@/assets/rest-burger.jpg.asset.json";
import restChinese from "@/assets/rest-chinese.jpg.asset.json";
import restDesserts from "@/assets/rest-desserts.jpg.asset.json";
import restPizza from "@/assets/rest-pizza.jpg.asset.json";
import restThali from "@/assets/rest-thali.jpg.asset.json";

export type Category = { id: string; name: string; image: string };

export type MenuItem = {
  id: string;
  name: string;
  description: string;
  price: number;
  veg: boolean;
  bestseller?: boolean;
};

export type Restaurant = {
  id: string;
  name: string;
  category: string;
  cuisines: string;
  area: string;
  image: string;
  rating: number;
  deliveryMins: number;
  priceForTwo: number;
  offer?: string;
  menu: MenuItem[];
};

export const LOCATIONS = [
  "Koramangala, Bengaluru",
  "Indiranagar, Bengaluru",
  "Andheri West, Mumbai",
  "Connaught Place, Delhi",
  "Banjara Hills, Hyderabad",
  "Salt Lake, Kolkata",
];

export const DEFAULT_LOCATION = "Koramangala, Bengaluru";

export const CATEGORIES: Category[] = [
  { id: "biryani", name: "Biryani", image: catBiryani.url },
  { id: "pizza", name: "Pizza", image: catPizza.url },
  { id: "burger", name: "Burger", image: catBurger.url },
  { id: "thali", name: "Thali", image: catThali.url },
  { id: "chinese", name: "Chinese", image: catChinese.url },
  { id: "desserts", name: "Desserts", image: catDesserts.url },
];

export const RESTAURANTS: Restaurant[] = [
  {
    id: "nawab-biryani-house",
    name: "Nawab Biryani House",
    category: "biryani",
    cuisines: "Biryani, Hyderabadi, Kebabs",
    area: "2.1 km",
    image: restBiryani.url,
    rating: 4.5,
    deliveryMins: 30,
    priceForTwo: 500,
    offer: "20% off up to ₹100",
    menu: [
      { id: "nb-1", name: "Hyderabadi Chicken Dum Biryani", description: "Long-grain basmati slow-cooked with chicken, saffron and whole spices.", price: 279, veg: false, bestseller: true },
      { id: "nb-2", name: "Mutton Biryani", description: "Tender mutton on the bone layered with fragrant rice and fried onions.", price: 369, veg: false },
      { id: "nb-3", name: "Paneer Biryani", description: "Marinated paneer cubes with mint, saffron rice and a boiled-onion raita.", price: 239, veg: true },
      { id: "nb-4", name: "Veg Dum Biryani", description: "Seasonal vegetables and basmati sealed and cooked on dum.", price: 199, veg: true, bestseller: true },
      { id: "nb-5", name: "Egg Biryani", description: "Two masala eggs tucked into spiced rice, served with salan.", price: 219, veg: false },
      { id: "nb-6", name: "Chicken 65", description: "Crispy fried chicken tossed with curry leaves and green chillies.", price: 229, veg: false },
      { id: "nb-7", name: "Double Ka Meetha", description: "Hyderabadi bread pudding with saffron milk and dry fruits.", price: 99, veg: true },
    ],
  },
  {
    id: "pizza-junction",
    name: "Pizza Junction",
    category: "pizza",
    cuisines: "Pizza, Italian, Garlic Bread",
    area: "1.4 km",
    image: restPizza.url,
    rating: 4.3,
    deliveryMins: 25,
    priceForTwo: 600,
    offer: "Free garlic bread above ₹499",
    menu: [
      { id: "pj-1", name: "Margherita", description: "Classic tomato sauce, mozzarella and fresh basil.", price: 199, veg: true },
      { id: "pj-2", name: "Paneer Tikka Pizza", description: "Tandoori paneer, capsicum, onion and a makhani base.", price: 329, veg: true, bestseller: true },
      { id: "pj-3", name: "Farmhouse", description: "Onion, capsicum, tomato, mushroom and sweet corn.", price: 299, veg: true },
      { id: "pj-4", name: "Chicken Tikka Pizza", description: "Smoky chicken tikka, red onion and coriander.", price: 379, veg: false, bestseller: true },
      { id: "pj-5", name: "Pepperoni", description: "Chicken pepperoni with extra mozzarella.", price: 399, veg: false },
      { id: "pj-6", name: "Cheesy Garlic Bread", description: "Four pieces baked with garlic butter and cheese.", price: 149, veg: true },
      { id: "pj-7", name: "Choco Lava Cake", description: "Warm chocolate cake with a molten centre.", price: 109, veg: true },
    ],
  },
  {
    id: "burger-adda",
    name: "Burger Adda",
    category: "burger",
    cuisines: "Burgers, Fries, Shakes",
    area: "0.9 km",
    image: restBurger.url,
    rating: 4.2,
    deliveryMins: 20,
    priceForTwo: 350,
    offer: "Flat ₹50 off",
    menu: [
      { id: "ba-1", name: "Aloo Tikki Burger", description: "Crispy potato patty, onion, tomato and mint mayo.", price: 89, veg: true, bestseller: true },
      { id: "ba-2", name: "Paneer Makhani Burger", description: "Grilled paneer slab with makhani sauce and lettuce.", price: 159, veg: true },
      { id: "ba-3", name: "Crispy Chicken Burger", description: "Fried chicken fillet, cheese slice and spicy mayo.", price: 179, veg: false, bestseller: true },
      { id: "ba-4", name: "Double Chicken Cheese Burger", description: "Two grilled chicken patties with double cheese.", price: 249, veg: false },
      { id: "ba-5", name: "Peri Peri Fries", description: "Skin-on fries dusted with peri peri masala.", price: 119, veg: true },
      { id: "ba-6", name: "Chicken Nuggets (6 pc)", description: "Golden nuggets with a tangy dip.", price: 149, veg: false },
      { id: "ba-7", name: "Cold Coffee", description: "Thick, chilled and lightly sweet.", price: 99, veg: true },
    ],
  },
  {
    id: "annapurna-thali",
    name: "Shree Annapurna Thali",
    category: "thali",
    cuisines: "North Indian, Thali, Pure Veg",
    area: "3.0 km",
    image: restThali.url,
    rating: 4.6,
    deliveryMins: 35,
    priceForTwo: 400,
    offer: "Pure veg kitchen",
    menu: [
      { id: "at-1", name: "Mini Thali", description: "Dal, one sabzi, rice, 2 rotis and salad.", price: 149, veg: true },
      { id: "at-2", name: "Special Punjabi Thali", description: "Dal makhani, paneer butter masala, jeera rice, 3 rotis, raita and gulab jamun.", price: 249, veg: true, bestseller: true },
      { id: "at-3", name: "Rajasthani Thali", description: "Dal baati churma, gatte ki sabzi, bajra roti and chaas.", price: 299, veg: true },
      { id: "at-4", name: "Gujarati Thali", description: "Kadhi, undhiyu, thepla, khichdi and shrikhand.", price: 269, veg: true },
      { id: "at-5", name: "Paneer Butter Masala", description: "Soft paneer in a rich tomato and cashew gravy.", price: 219, veg: true },
      { id: "at-6", name: "Butter Roti (2 pc)", description: "Whole-wheat rotis fresh off the tawa.", price: 40, veg: true },
      { id: "at-7", name: "Sweet Lassi", description: "Thick Punjabi lassi topped with malai.", price: 79, veg: true },
    ],
  },
  {
    id: "dragon-wok",
    name: "Dragon Wok",
    category: "chinese",
    cuisines: "Chinese, Indo-Chinese, Momos",
    area: "2.6 km",
    image: restChinese.url,
    rating: 4.1,
    deliveryMins: 28,
    priceForTwo: 450,
    offer: "Buy 1 get 1 on momos",
    menu: [
      { id: "dw-1", name: "Veg Hakka Noodles", description: "Wok-tossed noodles with crunchy vegetables.", price: 169, veg: true, bestseller: true },
      { id: "dw-2", name: "Chicken Hakka Noodles", description: "Noodles with shredded chicken and spring onion.", price: 199, veg: false },
      { id: "dw-3", name: "Gobi Manchurian", description: "Crispy cauliflower in a garlicky Manchurian sauce.", price: 179, veg: true },
      { id: "dw-4", name: "Chilli Chicken", description: "Fried chicken with capsicum, onion and green chilli.", price: 239, veg: false, bestseller: true },
      { id: "dw-5", name: "Veg Fried Rice", description: "Fragrant rice with vegetables and soy.", price: 159, veg: true },
      { id: "dw-6", name: "Chicken Momos (8 pc)", description: "Steamed dumplings with a fiery red chutney.", price: 149, veg: false },
      { id: "dw-7", name: "Veg Spring Rolls (4 pc)", description: "Crisp rolls filled with cabbage and carrot.", price: 139, veg: true },
    ],
  },
  {
    id: "mithai-and-more",
    name: "Mithai & More",
    category: "desserts",
    cuisines: "Desserts, Mithai, Ice Cream",
    area: "1.8 km",
    image: restDesserts.url,
    rating: 4.7,
    deliveryMins: 22,
    priceForTwo: 250,
    offer: "10% off on first order",
    menu: [
      { id: "mm-1", name: "Gulab Jamun (2 pc)", description: "Warm, soft and soaked in cardamom syrup.", price: 69, veg: true, bestseller: true },
      { id: "mm-2", name: "Rasmalai (2 pc)", description: "Chenna discs in chilled saffron milk.", price: 99, veg: true, bestseller: true },
      { id: "mm-3", name: "Gajar Ka Halwa", description: "Slow-cooked carrot halwa with ghee and nuts.", price: 119, veg: true },
      { id: "mm-4", name: "Kaju Katli (250 g)", description: "Thin cashew fudge with silver varq.", price: 289, veg: true },
      { id: "mm-5", name: "Chocolate Truffle Pastry", description: "Layered chocolate sponge with ganache. Contains egg.", price: 129, veg: false },
      { id: "mm-6", name: "Kesar Pista Kulfi", description: "Dense, creamy kulfi on a stick.", price: 79, veg: true },
      { id: "mm-7", name: "Brownie with Ice Cream", description: "Walnut brownie with vanilla ice cream. Contains egg.", price: 159, veg: false },
    ],
  },
];

export function getRestaurant(id: string): Restaurant | undefined {
  return RESTAURANTS.find((r) => r.id === id);
}

const ITEM_PRICES: Record<string, number> = Object.fromEntries(
  RESTAURANTS.flatMap((r) => r.menu.map((m) => [m.id, m.price] as const)),
);

export function priceOf(itemId: string): number {
  return ITEM_PRICES[itemId] ?? 0;
}

/** Restaurants matching a category and a search over restaurant names, cuisines and dishes. */
export function filterRestaurants(query: string, category: string | undefined): Restaurant[] {
  const q = query.trim().toLowerCase();
  return RESTAURANTS.filter((r) => {
    if (category && r.category !== category) return false;
    if (!q) return true;
    return (
      r.name.toLowerCase().includes(q) ||
      r.cuisines.toLowerCase().includes(q) ||
      r.menu.some((m) => m.name.toLowerCase().includes(q))
    );
  });
}

export function formatRupees(amount: number): string {
  return `₹${amount.toLocaleString("en-IN")}`;
}
