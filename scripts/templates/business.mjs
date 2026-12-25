import { t, n, U, img, address, geo, hours, person, org, offer } from './helpers.mjs';

const local = (slug, type, title, extra = {}) => t(slug, title, `A ${title.toLowerCase()} with a physical location.`, `Home or location page of a ${title.toLowerCase()}.`,
  n(type, { name: `Example ${title}`, image: img, url: `${U}/`, telephone: '+1-217-555-0100', address: address(), geo: geo(), openingHoursSpecification: hours(), priceRange: '$$', ...extra }));

export const organizations = [
  t('organization', 'Organization', 'A company or other organisation.', 'Home or about page.', n('Organization', { name: 'Example Company', url: `${U}/`, logo: `${U}/logo.png`, description: 'What the company does, in one sentence.', sameAs: ['https://www.linkedin.com/company/example'], contactPoint: n('ContactPoint', { telephone: '+1-217-555-0100', contactType: 'customer service', email: 'support@example.com' }) })),
  t('organization-full', 'Organization with legal details', 'Organisation with identifiers and address.', 'About page of a registered business.', n('Organization', { name: 'Example Company', legalName: 'Example Company LLC', url: `${U}/`, logo: `${U}/logo.png`, address: address(), foundingDate: '2015-04-01', vatID: 'GB123456789', numberOfEmployees: n('QuantitativeValue', { value: 25 }) })),
  t('corporation', 'Corporation', 'A registered corporation.', 'Investor or about page.', n('Corporation', { name: 'Example Corp', url: `${U}/`, logo: `${U}/logo.png`, tickerSymbol: 'NYSE:EXM' })),
  t('ngo', 'Non-profit (NGO)', 'A non-governmental organisation.', 'Charity or NGO home page.', n('NGO', { name: 'Example Foundation', url: `${U}/`, logo: `${U}/logo.png`, areaServed: 'United States', sameAs: ['https://www.linkedin.com/company/example-foundation'] })),
  t('educational-organization', 'Educational organization', 'A school, college or training body.', 'Institution home page.', n('EducationalOrganization', { name: 'Example Institute', url: `${U}/`, address: address(), telephone: '+1-217-555-0100' })),
  t('government-organization', 'Government organization', 'A public body.', 'Department home page.', n('GovernmentOrganization', { name: 'Example City Department', url: `${U}/`, address: address() })),
  t('online-business', 'Online business', 'A business that operates only online.', 'Home page of a web-only company.', n('OnlineBusiness', { name: 'Example Online', url: `${U}/`, logo: `${U}/logo.png`, email: 'hello@example.com' })),
  t('online-store', 'Online store', 'A web shop with a return policy.', 'Home or returns page of a shop.', n('OnlineStore', { name: 'Example Shop', url: `${U}/`, logo: `${U}/logo.png`, hasMerchantReturnPolicy: n('MerchantReturnPolicy', { applicableCountry: 'US', returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow', merchantReturnDays: 30, returnMethod: 'https://schema.org/ReturnByMail', returnFees: 'https://schema.org/FreeReturn' }) })),
  t('music-group', 'Music group', 'A band or ensemble.', 'Artist home page.', n('MusicGroup', { name: 'Example Band', url: `${U}/`, genre: 'Folk', member: person() })),
  t('sports-team', 'Sports team', 'A sports team.', 'Team page.', n('SportsTeam', { name: 'Example Rovers', sport: 'Football', url: `${U}/`, coach: person('Alex Coach') })),
  t('airline', 'Airline', 'An airline.', 'Airline home page.', n('Airline', { name: 'Example Air', url: `${U}/`, iataCode: 'XX', logo: `${U}/logo.png` })),
  t('consortium', 'Consortium', 'A group of member organisations.', 'Alliance or association page.', n('Consortium', { name: 'Example Alliance', url: `${U}/`, member: [org('First Member'), org('Second Member')] })),
];

export const localBusinesses = [
  local('local-business', 'LocalBusiness', 'Business'), local('restaurant', 'Restaurant', 'Restaurant', { servesCuisine: 'Italian', hasMenu: `${U}/menu/`, acceptsReservations: true }),
  local('bakery', 'Bakery', 'Bakery'), local('cafe', 'CafeOrCoffeeShop', 'Cafe'), local('bar', 'BarOrPub', 'Bar'), local('fast-food', 'FastFoodRestaurant', 'Fast food restaurant'),
  local('dentist', 'Dentist', 'Dentist'), local('medical-clinic', 'MedicalClinic', 'Medical clinic'), local('pharmacy', 'Pharmacy', 'Pharmacy'), local('veterinary', ['VeterinaryCare', 'LocalBusiness'], 'Veterinary clinic'),
  local('legal-service', 'LegalService', 'Law firm'), local('accounting', 'AccountingService', 'Accountant'), local('real-estate-agent', 'RealEstateAgent', 'Real estate agency'), local('insurance-agency', 'InsuranceAgency', 'Insurance agency'), local('travel-agency', 'TravelAgency', 'Travel agency'),
  local('plumber', 'Plumber', 'Plumber'), local('electrician', 'Electrician', 'Electrician'), local('roofing', 'RoofingContractor', 'Roofing contractor'), local('locksmith', 'Locksmith', 'Locksmith'), local('moving-company', 'MovingCompany', 'Moving company'),
  local('auto-repair', 'AutoRepair', 'Car repair shop'), local('auto-dealer', 'AutoDealer', 'Car dealer'), local('beauty-salon', 'BeautySalon', 'Beauty salon'), local('hair-salon', 'HairSalon', 'Hair salon'), local('gym', 'ExerciseGym', 'Gym'),
  local('clothing-store', 'ClothingStore', 'Clothing shop'), local('electronics-store', 'ElectronicsStore', 'Electronics shop'), local('furniture-store', 'FurnitureStore', 'Furniture shop'), local('grocery-store', 'GroceryStore', 'Grocery shop'), local('book-store', 'BookStore', 'Bookshop'),
  local('child-care', 'ChildCare', 'Childcare centre'),
];
