export const U = 'https://www.example.com';
export const n = (type, props = {}) => ({ '@type': type, ...props });
export const img = `${U}/images/photo.jpg`;
export const address = () => n('PostalAddress', { streetAddress: '1 Example Street', addressLocality: 'Springfield', addressRegion: 'IL', postalCode: '62701', addressCountry: 'US' });
export const geo = () => n('GeoCoordinates', { latitude: 39.7817, longitude: -89.6501 });
export const hours = () => n('OpeningHoursSpecification', { dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '09:00', closes: '17:00' });
export const person = (name = 'Jane Example') => n('Person', { name, url: `${U}/about/jane/` });
export const org = (name = 'Example Company') => n('Organization', { name, url: `${U}/` });
export const publisher = () => n('Organization', { name: 'Example Publisher', logo: n('ImageObject', { url: `${U}/logo.png` }) });
export const offer = (price = '19.00') => n('Offer', { price, priceCurrency: 'USD', availability: 'https://schema.org/InStock', url: `${U}/buy/` });
export const place = () => n('Place', { name: 'Example Hall', address: address() });
export const rating = () => n('Rating', { ratingValue: 4, bestRating: 5, worstRating: 1 });
export const listItems = (names) => names.map((name, i) => n('ListItem', { position: i + 1, name, item: `${U}/${i ? `${name.toLowerCase().replace(/\W+/g, '-')}/` : ''}` }));
// [slug, category, title, description, use case, example]
export const t = (slug, title, description, use, example) => ({ slug, title, description, use, example: { '@context': 'https://schema.org', ...example } });
