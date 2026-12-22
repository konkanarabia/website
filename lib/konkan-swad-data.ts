export interface RestaurantMenuItem {
  name: string;
  price: string;
}

export interface RestaurantMenuCategory {
  title: string;
  note?: string;
  items: RestaurantMenuItem[];
}

export interface RestaurantMenuGroup {
  id: 'main-course' | 'breakfast-bites-beverages';
  label: string;
  subtitle: string;
  categories: RestaurantMenuCategory[];
}

export interface RestaurantMenuCardImage {
  id: string;
  title: string;
  subtitle: string;
  src: string;
  alt: string;
}

export const KONKAN_SWAD_BANNER_IMAGE = '/restaurants/konkan-swad/konkan-swad-banner.webp';

export const KONKAN_SWAD_IMAGES = [
  '/restaurants/konkan-swad/special-fish-thali.webp',
  '/restaurants/konkan-swad/surmai-kingfish-fry.webp',
  '/restaurants/konkan-swad/prawns-curry.webp',
  '/restaurants/konkan-swad/crab-xacuti.webp',
  '/restaurants/konkan-swad/coastal-seafood-feast.webp',
] as const;

export const KONKAN_SWAD_MENU_CARDS: readonly RestaurantMenuCardImage[] = [
  {
    id: 'main-course-menu',
    title: 'Konkan & Indian Main Course',
    subtitle: 'Malvani & Goan Curries, Seafood Fry, Special Thalis, North Indian & Takeaway',
    src: '/restaurants/konkan-swad/menu-main-course.webp',
    alt: 'Konkan Swad printed menu card — Konkan and Indian Main Course at La Casa Royale, Devbag Sangam Beach',
  },
  {
    id: 'breakfast-bites-menu',
    title: 'Breakfast • Bites • Beverages',
    subtitle: 'Breakfast / Nashta, Evening Snacks, Starters, Salads, Drinks & Desserts',
    src: '/restaurants/konkan-swad/menu-breakfast-bites-beverages.webp',
    alt: 'Konkan Swad printed menu card — Breakfast, Bites and Beverages at La Casa Royale, Devbag Sangam Beach',
  },
];

export const KONKAN_SWAD_MENU_GROUPS: readonly RestaurantMenuGroup[] = [
  {
    id: 'main-course',
    label: 'Konkan & Indian Main Course',
    subtitle: 'At La Casa Royale • Devbag Sangam Beach',
    categories: [
      {
        title: 'Authentic Malvani / Goan Curry & Gravy',
        items: [
          { name: 'King Fish Curry (Isvan / Surmai)', price: '₹440/-' },
          { name: 'Mackerel / Bangda Curry', price: '₹320/-' },
          { name: 'Pomfret / Paplet Curry', price: '₹500/-' },
          { name: 'Prawns Curry', price: '₹440/-' },
          { name: 'Prawns Xacuti / Shagoti', price: '₹500/-' },
          { name: 'Crab Xacuti / Shagoti', price: '₹570/-' },
          { name: 'Chicken Xacuti', price: '₹380/-' },
        ],
      },
      {
        title: 'Seafood Fry',
        note: 'As per size and available market price.',
        items: [
          { name: 'King Fish / Iswan / Surmai Rawa / Masala Fry', price: 'Market Price' },
          { name: 'Pomfret / Paplet Rawa / Masala Fry', price: 'Market Price' },
          { name: 'Mackerel / Bangda Rawa / Masala Fry', price: 'Market Price' },
          { name: 'Prawns Rawa / Masala Fry', price: 'Market Price' },
          { name: 'Oyster Rawa / Masala Fry', price: 'Market Price' },
        ],
      },
      {
        title: 'Konkan Swaad • Special Thali',
        note: 'Fish selection and availability may vary.',
        items: [
          { name: 'King Fish Thali', price: 'Market Price' },
          { name: 'Pomfret / Paplet Thali', price: 'Market Price' },
          { name: 'Bangda / Mackerel Thali', price: 'Market Price' },
          { name: 'Prawns Thali', price: 'Market Price' },
          { name: 'Chicken Xacuti Shagoti Thali', price: '₹440/-' },
          { name: 'Crab / Kurle Thali', price: '₹500/-' },
        ],
      },
      {
        title: 'Rice / Roti / Chapati',
        items: [
          { name: 'Plain Rice', price: '₹130/-' },
          { name: 'Jeera Rice', price: '₹190/-' },
          { name: 'Veg Biryani', price: '₹380/-' },
          { name: 'Chicken Biryani', price: '₹440/-' },
          { name: 'Chapati', price: '₹20/-' },
          { name: 'Rice Roti', price: '₹30/-' },
        ],
      },
      {
        title: 'North Indian Cuisine • Vegetarian',
        items: [
          { name: 'Veg Kolhapuri', price: '₹380/-' },
          { name: 'Paneer Butter Masala', price: '₹380/-' },
          { name: 'Green Peas Masala', price: '₹320/-' },
          { name: 'Aloo Gobi', price: '₹320/-' },
          { name: 'Dal Fry / Dal Tadka', price: '₹320/-' },
          { name: 'Mutter Paneer Masala', price: '₹380/-' },
        ],
      },
      {
        title: 'North Indian Cuisine • Non-Vegetarian',
        items: [
          { name: 'Chicken Kolhapuri', price: '₹380/-' },
          { name: 'Butter Chicken', price: '₹440/-' },
          { name: 'Chicken Korma', price: '₹380/-' },
          { name: 'Prawns Masala', price: '₹440/-' },
          { name: 'King Fish Masala', price: '₹440/-' },
          { name: 'Egg / Anda Masala', price: '₹320/-' },
        ],
      },
      {
        title: 'Konkan Swaad • Homemade Takeaway',
        note: 'Homemade items available for takeaway by order only.',
        items: [
          { name: 'Kokam Sharbat / Squash', price: 'By Order' },
          { name: 'Kokam Juice / Agal', price: 'By Order' },
          { name: 'Mango Pulp', price: 'By Order' },
          { name: 'Kairi Panhe / Raw Mango Squash', price: 'By Order' },
          { name: 'Amla / Gooseberry Squash / Sharbat', price: 'By Order' },
        ],
      },
    ],
  },
  {
    id: 'breakfast-bites-beverages',
    label: 'Breakfast • Bites • Beverages',
    subtitle: 'Fresh coastal flavours • Warm hospitality • A taste of Konkan',
    categories: [
      {
        title: 'Breakfast / Nashta',
        items: [
          { name: 'Sheera', price: '₹70/-' },
          { name: 'Upma', price: '₹70/-' },
          { name: 'Poha', price: '₹70/-' },
          { name: 'Ghavne Chatni', price: '₹100/-' },
          { name: 'Amboli, Usal, Chatni', price: '₹120/-' },
          { name: 'Bread Omelette', price: '₹100/-' },
          { name: 'Egg Bhurji Bread', price: '₹100/-' },
          { name: 'Boiled Egg (2 pcs)', price: '₹40/-' },
          { name: 'Idli, Sambar, Chatni', price: '₹120/-' },
          { name: 'Puri Usal / Bhaji', price: '₹100/-' },
        ],
      },
      {
        title: 'Hot & Cold Drinks / Beverages',
        items: [
          { name: 'Black Tea', price: '₹20/-' },
          { name: 'Masala Tea', price: '₹40/-' },
          { name: 'Hot Chocolate', price: '₹80/-' },
          { name: 'Lemon Soda', price: '₹70/-' },
          { name: 'Kokam Sharbat', price: '₹70/-' },
          { name: 'Kokam Soda', price: '₹70/-' },
          { name: 'Soft Drinks', price: '₹80/-' },
        ],
      },
      {
        title: 'Evening Snacks / Time Pass',
        items: [
          { name: 'Batata Wada Pav (2 pc)', price: '₹70/-' },
          { name: 'Onion Pakoda / Kanda Bhaji', price: '₹70/-' },
          { name: 'Aloo / Mix Veg Pakoda', price: '₹70/-' },
          { name: 'French Fries', price: '₹100/-' },
          { name: 'Spicy French Fries', price: '₹120/-' },
          { name: 'Mirchi / Chili Pakoda', price: '₹70/-' },
        ],
      },
      {
        title: 'Starters / Appetizers',
        items: [
          { name: 'Chilly Chicken', price: '₹380/-' },
          { name: 'Chicken 65', price: '₹380/-' },
          { name: 'Chicken Dry Fry', price: '₹320/-' },
          { name: 'Calamari / Squid Fry', price: '₹320/-' },
          { name: 'Prawns Fry', price: '₹440/-' },
          { name: 'Paneer Chilly', price: '₹320/-' },
          { name: 'Chilly Gobi', price: '₹250/-' },
        ],
      },
      {
        title: 'Sweet Dish / Dessert',
        note: 'Desserts prepared by order.',
        items: [
          { name: 'Shrikhand', price: 'By Order' },
          { name: 'Amrakhand', price: 'By Order' },
          { name: 'Kheer', price: 'By Order' },
          { name: 'Dondas / Cucumber Cake', price: 'By Order' },
        ],
      },
      {
        title: 'Salad & Side Items',
        items: [
          { name: 'Green Salad', price: '₹130/-' },
          { name: 'Masala Papad', price: '₹70/-' },
          { name: 'Sol Kadhi', price: '₹70/-' },
          { name: 'Butter Milk', price: '₹100/-' },
        ],
      },
    ],
  },
];

export const KONKAN_SWAD_DETAILS_HTML = [
  '<h3>Authentic Malvani &amp; Goan Seafood at La Casa Royale</h3>',
  '<p><strong>Konkan Swad — The Taste Of Konkan</strong> is KonkanArabia Hospitality Group’s signature coastal dining restaurant located at <strong>La Casa Royale, Devbag Sangam Beach</strong>, Malvan. Crafted for families, couples, and resort guests, the kitchen celebrates fresh daily catch, roasted coastal spices, and warm Konkani hospitality.</p>',
  '<h3>Dining Highlights</h3>',
  '<ul>',
  '<li><strong>Malvani &amp; Goan Curries:</strong> King Fish (Surmai), Pomfret (Paplet), Bangda, Prawns &amp; Crab Xacuti / Shagoti prepared with traditional coconut-kokum masalas.</li>',
  '<li><strong>Signature Thalis &amp; Seafood Fry:</strong> Crispy rawa &amp; masala fried Surmai, Pomfret, Mackerel, Prawns, and Oysters alongside complete coastal thalis with steaming rice and chilled Sol Kadhi.</li>',
  '<li><strong>All-Day Comfort Dining:</strong> From Ghavne Chatni, Amboli-Usal, and masala chai breakfasts to evening snacks, appetizers, and North Indian vegetarian &amp; non-vegetarian classics.</li>',
  '<li><strong>Homemade Coastal Takeaways:</strong> Kokam Sharbat, Kokam Agal, Mango Pulp, Kairi Panhe, and traditional desserts prepared fresh by order.</li>',
  '</ul>',
].join('');

export const KONKAN_SWAD_PRICING_SUMMARY = [
  { type: 'King Fish / Pomfret / Bangda / Prawns Thali', price: 'Market Price' },
  { type: 'Chicken Xacuti Shagoti Thali', price: '₹440/-' },
  { type: 'Crab / Kurle Thali', price: '₹500/-' },
  { type: 'King Fish Curry (Isvan / Surmai)', price: '₹440/-' },
  { type: 'Pomfret / Paplet Curry', price: '₹500/-' },
  { type: 'Crab Xacuti / Shagoti', price: '₹570/-' },
  { type: 'Prawns Curry / Prawns Fry', price: '₹440/-' },
  { type: 'Seafood Rawa / Masala Fry', price: 'Market Price' },
  { type: 'Breakfast / Nashta', price: 'From ₹40/-' },
  { type: 'Sol Kadhi', price: '₹70/-' },
] as const;

export const KONKAN_SWAD_WHY_CHOOSE_US = [
  {
    iconType: 'Sparkles',
    title: 'Fresh Daily Coastal Catch',
    description:
      'King Fish (Surmai), Pomfret, Mackerel, Prawns, Crab, and Oysters cooked to order in classic rawa fry, masala fry, and coastal curries.',
  },
  {
    iconType: 'ShieldCheck',
    title: 'Authentic Malvani & Goan Recipes',
    description:
      'Traditional Xacuti / Shagoti gravies, chilled Sol Kadhi, Ghavne, and Amboli-Usal crafted with regional spices.',
  },
  {
    iconType: 'Clock',
    title: 'Breakfast, Lunch & Dinner',
    description:
      'All-day resort dining covering Konkani breakfast, evening bites, seafood thalis, North Indian favorites, and beverages.',
  },
  {
    iconType: 'Shield',
    title: 'Inside 3-Star Resort Setting',
    description:
      'Located at La Casa Royale near Devbag Sangam Beach with comfortable family and group dining managed by KonkanArabia.',
  },
] as const;

export const KONKAN_SWAD_AVAILABILITY_NOTES =
  'Market Price and By Order items are quoted at ordering. Fish selection and availability may vary by daily catch. Homemade takeaway squashes and desserts are prepared by order.';
