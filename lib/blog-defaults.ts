import { VERIFIED_GALLERY_PHOTOS, VERIFIED_NEWS_UPDATES } from '@/lib/corporate-data';

export interface DefaultContentPost {
  slug: string;
  postType: 'blog' | 'news' | 'press';
  category: string;
  title: string;
  excerpt: string;
  contentHtml: string;
  imageUrl: string;
  href?: string;
  linkLabel?: string;
  badgeDate?: string;
  isPublished: boolean;
}

export const DEFAULT_BLOG_POSTS: DefaultContentPost[] = [
  {
    slug: 'exploring-malvan-devbag-konkan-coastline',
    postType: 'blog',
    category: 'Coastal Travel Guide',
    title: 'Exploring Malvan, Devbag & the Untouched Konkan Coastline',
    excerpt:
      'From coastal forts and calm Tarkarli–Devbag waters to authentic Malvani hospitality, plan your coastal stay with verified resort and transfer options.',
    contentHtml:
      '<p>From coastal forts and calm Tarkarli–Devbag waters to authentic Malvani hospitality, plan your coastal stay with verified resort and transfer options.</p>',
    imageUrl: '/destinations/domestic/Konkan.webp',
    href: '/destinations',
    linkLabel: 'Browse Domestic Destinations',
    isPublished: true,
  },
  {
    slug: 'pednecar-mopa-dabolim-goa-transfers',
    postType: 'blog',
    category: 'Mobility & Transfers',
    title: 'Navigating North & South Goa: MOPA & Dabolim Transfers via PedneCar',
    excerpt:
      'Understand airport arrival options, chauffeur-driven Toyota Rumion 7-seater MUVs, and yellow-plate Goa sightseeing routes.',
    contentHtml:
      '<p>Understand airport arrival options, chauffeur-driven Toyota Rumion 7-seater MUVs, and yellow-plate Goa sightseeing routes.</p>',
    imageUrl: '/vehicles/pednecar-toyota-rumion.jpg',
    href: '/pednecar',
    linkLabel: 'Explore PedneCar Goa Fleet',
    isPublished: true,
  },
  {
    slug: 'india-dubai-holiday-packaging-visa-readiness',
    postType: 'blog',
    category: 'UAE & International',
    title: 'Bridging India & Dubai: Holiday Packaging & Visa Readiness',
    excerpt:
      'How coordinated offices in Vashi (Navi Mumbai) and Al Barsha 1 (Dubai) streamline curated Dubai group, family, and corporate travel.',
    contentHtml:
      '<p>How coordinated offices in Vashi (Navi Mumbai) and Al Barsha 1 (Dubai) streamline curated Dubai group, family, and corporate travel.</p>',
    imageUrl: '/destinations/international/Dubai-1.webp',
    href: '/visas',
    linkLabel: 'View Visa Services',
    isPublished: true,
  },
  {
    slug: 'mumbai-to-malabar-food-express-culinary-heritage',
    postType: 'blog',
    category: 'Culinary Heritage',
    title: 'From Mumbai CST to Malabar: The Culinary Inspiration Behind Our Franchise',
    excerpt:
      'Discover how West Coast rail & maritime flavors unite across Mumbai to Malabar Food Express and Konkan Swad concepts.',
    contentHtml:
      '<p>Discover how West Coast rail & maritime flavors unite across Mumbai to Malabar Food Express and Konkan Swad concepts.</p>',
    imageUrl: '/services/franchise/mumbai-to-malabar-food-express-journey-t.webp',
    href: '/franchise',
    linkLabel: 'Explore Culinary Franchise',
    isPublished: true,
  },
];

export const DEFAULT_NEWS_POSTS: DefaultContentPost[] = VERIFIED_NEWS_UPDATES.map((item) => ({
  slug: item.id,
  postType: 'news',
  category: item.category,
  title: item.title,
  excerpt: item.summary,
  contentHtml: `<p>${item.summary}</p>`,
  imageUrl: item.image,
  href: item.href,
  linkLabel: 'Explore Division',
  badgeDate: item.date,
  isPublished: true,
}));

export const DEFAULT_CONTENT_POSTS: DefaultContentPost[] = [
  ...DEFAULT_BLOG_POSTS,
  ...DEFAULT_NEWS_POSTS,
];

export const DEFAULT_GALLERY_PHOTO_RECORDS = VERIFIED_GALLERY_PHOTOS.map((photo) => ({
  defaultId: photo.id,
  title: photo.title,
  category: photo.category,
  location: photo.location,
  imageUrl: photo.src,
  caption: photo.caption,
  isActive: true,
}));
