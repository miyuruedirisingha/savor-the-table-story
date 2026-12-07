import heroImg from "@/assets/hero.jpg";
import aboutImg from "@/assets/about-chef.jpg";
import specialImg from "@/assets/special.jpg";
import chickenImg from "@/assets/menu-chicken.jpg";
import burgerImg from "@/assets/menu-burger.jpg";
import pastaImg from "@/assets/menu-pasta.jpg";
import wingsImg from "@/assets/menu-wings.jpg";
import lavaImg from "@/assets/menu-lava.jpg";
import smoothieImg from "@/assets/menu-smoothie.jpg";
import interiorImg from "@/assets/gallery-interior.jpg";
import chefsImg from "@/assets/gallery-chefs.jpg";
import diningImg from "@/assets/gallery-dining.jpg";
import dessertImg from "@/assets/gallery-dessert.jpg";
import dishImg from "@/assets/gallery-dish.jpg";

export const images = { hero: heroImg, about: aboutImg, special: specialImg };

export const navItems = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "menu", label: "Menu" },
  { id: "gallery", label: "Gallery" },
  { id: "reviews", label: "Reviews" },
  { id: "contact", label: "Contact" },
] as const;

export const menuCategories = ["All", "Starters", "Main Courses", "Desserts", "Drinks"] as const;
export type MenuCategory = Exclude<(typeof menuCategories)[number], "All">;

export interface MenuItem {
  name: string;
  description: string;
  price: number;
  category: MenuCategory;
  image: string;
}

export const menuItems: MenuItem[] = [
  {
    name: "Grilled Chicken Steak",
    description: "Tender grilled chicken served with seasonal vegetables and creamy sauce.",
    price: 18,
    category: "Main Courses",
    image: chickenImg,
  },
  {
    name: "Classic Beef Burger",
    description: "Juicy beef patty with fresh lettuce, cheese, tomato, and signature sauce.",
    price: 15,
    category: "Main Courses",
    image: burgerImg,
  },
  {
    name: "Creamy Mushroom Pasta",
    description: "Fresh pasta tossed with creamy mushroom sauce and parmesan.",
    price: 16,
    category: "Main Courses",
    image: pastaImg,
  },
  {
    name: "Crispy Chicken Wings",
    description: "Golden crispy chicken wings served with a special dipping sauce.",
    price: 10,
    category: "Starters",
    image: wingsImg,
  },
  {
    name: "Chocolate Lava Cake",
    description: "Warm chocolate cake with a rich molten center.",
    price: 8,
    category: "Desserts",
    image: lavaImg,
  },
  {
    name: "Fresh Strawberry Smoothie",
    description: "Fresh strawberries blended into a refreshing smoothie.",
    price: 6,
    category: "Drinks",
    image: smoothieImg,
  },
];

export function filterMenu(items: MenuItem[], category: (typeof menuCategories)[number]) {
  return category === "All" ? items : items.filter((item) => item.category === category);
}

export interface GalleryImage {
  src: string;
  alt: string;
  caption: string;
  /** Tailwind span classes for the mosaic layout */
  span: string;
}

export const galleryImages: GalleryImage[] = [
  {
    src: interiorImg,
    alt: "Warmly lit SAVOR dining room with brass pendant lights and cream chairs",
    caption: "The dining room",
    span: "col-span-2",
  },
  {
    src: chefsImg,
    alt: "Chefs cooking over open flames in the SAVOR kitchen",
    caption: "Fire in the kitchen",
    span: "row-span-2",
  },
  {
    src: dessertImg,
    alt: "Vanilla panna cotta with berry coulis, edible flowers and gold leaf",
    caption: "Panna cotta, berries & gold",
    span: "row-span-2",
  },
  {
    src: dishImg,
    alt: "Seared scallops on pea purée with microgreens",
    caption: "Seared scallops",
    span: "",
  },
  {
    src: lavaImg,
    alt: "Chocolate lava cake with molten center and fresh berries",
    caption: "Chocolate lava cake",
    span: "",
  },
  {
    src: diningImg,
    alt: "Guests raising a toast by candlelight",
    caption: "Evenings to remember",
    span: "col-span-2",
  },
  {
    src: specialImg,
    alt: "Chef's selection of salmon, truffle risotto and roasted vegetables",
    caption: "The chef's selection",
    span: "col-span-2",
  },
];

export const reviews = [
  {
    quote:
      "The food was absolutely delicious, and the atmosphere was wonderful. Definitely coming back!",
    name: "Sarah M.",
  },
  {
    quote:
      "Excellent service, beautiful presentation, and amazing flavors. A fantastic dining experience.",
    name: "James R.",
  },
  {
    quote: "One of the best restaurant experiences I've had. Everything was perfect!",
    name: "Emily K.",
  },
];

export const restaurantLocation = "Badulla, Sri Lanka";

const mapsQuery = encodeURIComponent("NO:6 meda idiya , badulla");

export const contactInfo = {
  address: "NO:6 meda idiya , badulla",
  phone: "+94 776298873",
  phoneHref: "tel:+94776298873",
  email: "amiyuru2@gmail.com",
  mapsUrl: `https://www.google.com/maps/search/?api=1&query=${mapsQuery}`,
  mapsEmbed: `https://www.google.com/maps?q=${mapsQuery}&output=embed`,
};

export const openingHours = [
  { days: "Monday – Friday", hours: "10:00 AM – 11:00 PM (last table booking at 8:00 PM)" },
  { days: "Saturday – Sunday", hours: "11:00 AM – 11:00 PM (last table booking at 8:00 PM)" },
];

export const socialLinks: Array<{
  name: "Instagram" | "Facebook" | "TikTok";
  href: string;
}> = [];
