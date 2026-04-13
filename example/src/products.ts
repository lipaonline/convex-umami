export interface Product {
  slug: string;
  name: string;
  price: number;
  category: string;
  emoji: string;
  description: string;
}

export const products: Product[] = [
  {
    slug: "convex-rubber-duck",
    name: "Convex Rubber Duck",
    price: 12,
    category: "convex",
    emoji: "\ud83e\udd86",
    description:
      "Debug your reactive queries the old-fashioned way. This rubber duck understands mutations, actions, and will silently judge your schema design.",
  },
  {
    slug: "bunny-speed-socks",
    name: "Bunny Speed Socks",
    price: 18,
    category: "bunny",
    emoji: "\ud83e\udde6",
    description:
      "Feel the speed of 114+ PoPs on your feet. Guaranteed to make your deploys feel faster. Edge-cached comfort, zero latency warmth.",
  },
  {
    slug: "zernio-megaphone",
    name: "Zernio Megaphone",
    price: 29,
    category: "zernio",
    emoji: "\ud83d\udce3",
    description:
      "Amplify your social presence across 14 platforms simultaneously. Warning: neighbors may ask you to schedule your posts for quieter hours.",
  },
  {
    slug: "realtime-hoodie",
    name: "Realtime Hoodie",
    price: 49,
    category: "convex",
    emoji: "\ud83e\udde5",
    description:
      "Updates its color reactively based on your deployment status. Green when live, red when something's broken. Pairs well with coffee and late nights.",
  },
  {
    slug: "cdn-sunglasses",
    name: "CDN Sunglasses",
    price: 35,
    category: "bunny",
    emoji: "\ud83d\udd76\ufe0f",
    description:
      "See the world through edge nodes. Everything looks closer, faster, and cached for 30 days. UV protection included, CORS headers not included.",
  },
  {
    slug: "analytics-crystal-ball",
    name: "Analytics Crystal Ball",
    price: 42,
    category: "zernio",
    emoji: "\ud83d\udd2e",
    description:
      "Predicts your next viral post with 0% accuracy but 100% confidence. Tracks impressions, engagement, and existential doubt about your content strategy.",
  },
];

export function getProduct(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}
