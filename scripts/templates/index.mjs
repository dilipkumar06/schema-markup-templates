import { organizations, localBusinesses } from './business.mjs';
import { products, services } from './commerce.mjs';
import { articles, website, people } from './content.mjs';
import { events, education, jobs, travel, software, reviews, media } from './more.mjs';

export const CATEGORIES = [
  ['organizations', 'Organizations', organizations], ['local', 'Local businesses', localBusinesses], ['products', 'Products and e-commerce', products],
  ['articles', 'Articles and publishing', articles], ['website', 'Websites and navigation', website], ['people', 'People and profiles', people],
  ['events', 'Events', events], ['education', 'Education', education], ['jobs', 'Jobs and recruitment', jobs], ['travel', 'Travel and hospitality', travel],
  ['software', 'Software and applications', software], ['services', 'Services', services], ['reviews', 'Reviews and ratings', reviews], ['media', 'Media and creative works', media],
];
export const templates = () => CATEGORIES.flatMap(([category, categoryName, list]) => list.map((x) => ({ ...x, category, categoryName, type: [].concat(x.example['@type'])[0] })));
