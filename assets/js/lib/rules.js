// Google Search rules, taken from Google Search Central. This is not Google's own test.
export const RULES_VERSION = '2026-12-25';
const G = 'https://developers.google.com/search/docs/appearance/structured-data/';
const UPDATES = 'https://developers.google.com/search/updates';
export const STATUS = { supported: 'Supported search feature', restricted: 'Restricted search feature', retired: 'Retired or no longer documented', vocabulary: 'Schema.org only' };

// required/recommended entries use dots for nested properties and | for "one of".
const rule = (id, name, types, status, page, required, recommended, note = '') =>
  ({ id, name, types, status, url: page.startsWith('http') ? page : G + page, required, recommended, note, verified: RULES_VERSION });

export const RULES = [
  rule('article', 'Article', ['Article', 'NewsArticle', 'BlogPosting'], 'supported', 'article', [], ['author', 'author.name', 'author.url', 'datePublished', 'dateModified', 'headline', 'image']),
  rule('breadcrumb', 'Breadcrumb', ['BreadcrumbList'], 'supported', 'breadcrumb', ['itemListElement', 'itemListElement.position', 'itemListElement.name|itemListElement.item.name'], [], 'Needs at least two items. The last item may omit "item".'),
  rule('carousel', 'Carousel list', ['ItemList'], 'restricted', 'carousel', ['itemListElement', 'itemListElement.position', 'itemListElement.url|itemListElement.item.url'], [], 'Only with a supported item type.'),
  rule('course', 'Course list', ['Course'], 'supported', 'course', ['name', 'description'], ['provider'], 'List at least three courses.'),
  rule('dataset', 'Dataset', ['Dataset'], 'restricted', 'dataset', ['name', 'description'], ['creator', 'license', 'distribution'], 'Used by Dataset Search.'),
  rule('forum', 'Discussion forum', ['DiscussionForumPosting', 'SocialMediaPosting'], 'supported', 'discussion-forum', ['author', 'author.name', 'datePublished', 'text|image|video'], ['author.url', 'comment', 'url', 'interactionStatistic']),
  rule('quiz', 'Education Q&A', ['Quiz'], 'restricted', 'education-qa', ['hasPart'], ['about', 'educationalAlignment'], 'Availability is limited; check the documentation.'),
  rule('employer-rating', 'Employer rating', ['EmployerAggregateRating'], 'supported', 'employer-rating', ['itemReviewed', 'ratingValue', 'ratingCount|reviewCount'], ['bestRating', 'worstRating']),
  rule('event', 'Event', ['Event'], 'supported', 'event', ['name', 'startDate', 'location', 'location.address'], ['description', 'endDate', 'eventStatus', 'image', 'offers', 'organizer'], 'Online-only events do not qualify.'),
  rule('factcheck', 'Fact check', ['ClaimReview'], 'retired', 'factcheck', ['claimReviewed', 'reviewRating', 'url'], ['author'], 'Google says it is phasing out this markup in Search.'),
  rule('image', 'Image licence', ['ImageObject'], 'supported', 'image-license-metadata', ['contentUrl', 'creator|creditText|copyrightNotice|license'], ['acquireLicensePage']),
  rule('job', 'Job posting', ['JobPosting'], 'supported', 'job-posting', ['title', 'description', 'datePosted', 'hiringOrganization', 'jobLocation|jobLocationType'], ['baseSalary', 'employmentType', 'identifier', 'validThrough', 'directApply'], 'Availability varies by country. Remove closed jobs.'),
  rule('local', 'Local business', ['LocalBusiness'], 'supported', 'local-business', ['name', 'address'], ['telephone', 'url', 'geo', 'openingHoursSpecification', 'priceRange']),
  rule('math', 'Math solver', ['MathSolver'], 'restricted', 'math-solvers', ['potentialAction', 'url', 'usageInfo', 'learningResourceType'], ['inLanguage', 'assesses']),
  rule('movie', 'Movie carousel', ['Movie'], 'restricted', 'movie', ['name', 'image'], ['dateCreated', 'director'], 'Carousel is mobile only.'),
  rule('organization', 'Organization details', ['Organization'], 'supported', 'organization', [], ['name', 'url', 'logo', 'sameAs', 'address', 'telephone', 'description']),
  rule('profile', 'Profile page', ['ProfilePage'], 'supported', 'profile-page', ['mainEntity', 'mainEntity.name'], ['dateCreated', 'dateModified']),
  rule('product', 'Product snippet', ['Product'], 'supported', 'product-snippet', ['name', 'offers|review|aggregateRating'], ['image'], 'Merchant listings need more; see the merchant listing page.'),
  rule('variants', 'Product variants', ['ProductGroup'], 'supported', 'product-variants', ['name'], ['productGroupID', 'variesBy', 'hasVariant']),
  rule('qa', 'Q&A page', ['QAPage'], 'supported', 'qapage', ['mainEntity', 'mainEntity.name', 'mainEntity.answerCount', 'mainEntity.acceptedAnswer|mainEntity.suggestedAnswer'], [], 'Only for pages where users can submit answers.'),
  rule('recipe', 'Recipe', ['Recipe'], 'supported', 'recipe', ['name', 'image'], ['author', 'datePublished', 'description', 'prepTime', 'cookTime', 'totalTime', 'recipeIngredient', 'recipeInstructions', 'recipeYield']),
  rule('review', 'Review snippet', ['Review'], 'supported', 'review-snippet', ['author', 'itemReviewed', 'reviewRating.ratingValue'], ['datePublished'], 'Self-serving reviews of your own business are not eligible.'),
  rule('rating', 'Aggregate rating snippet', ['AggregateRating'], 'supported', 'review-snippet', ['itemReviewed', 'ratingValue', 'ratingCount|reviewCount'], ['bestRating', 'worstRating'], 'Ratings must be real and visible on the page.'),
  rule('software', 'Software app', ['SoftwareApplication'], 'supported', 'software-app', ['name', 'offers.price', 'aggregateRating|review'], ['applicationCategory', 'operatingSystem']),
  rule('speakable', 'Speakable', ['SpeakableSpecification'], 'restricted', 'speakable', ['cssSelector|xpath'], [], 'Beta, for news in limited places.'),
  rule('vacation', 'Vacation rental', ['VacationRental'], 'restricted', 'vacation-rental', ['name', 'identifier', 'image', 'latitude', 'longitude', 'containsPlace'], ['address'], 'Needs Google partner access.'),
  rule('video', 'Video', ['VideoObject'], 'supported', 'video', ['name', 'thumbnailUrl', 'uploadDate'], ['description', 'duration', 'contentUrl|embedUrl']),
  rule('sitename', 'Site name', ['WebSite'], 'supported', 'https://developers.google.com/search/docs/appearance/site-names', ['name', 'url'], ['alternateName'], 'Use on the home page only.'),
  rule('book', 'Book actions', ['Book'], 'restricted', 'book', ['name', 'author', 'url', 'workExample'], ['sameAs'], 'Limited to approved providers.'),
  rule('faq', 'FAQ rich result', ['FAQPage'], 'retired', UPDATES, [], [], 'Google no longer documents FAQ rich results for general sites. The markup is still valid Schema.org.'),
  rule('howto', 'How-to rich result', ['HowTo'], 'retired', UPDATES, [], [], 'Google removed How-to rich results.'),
  rule('claim-course', 'Course info', ['CourseInstance'], 'retired', UPDATES, [], [], 'The course info feature is no longer documented.'),
  rule('occupation', 'Estimated salary', ['Occupation'], 'retired', UPDATES, [], [], 'The estimated salary feature is no longer documented.'),
];
