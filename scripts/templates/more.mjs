import { t, n, U, img, person, org, offer, rating, place, address, geo, publisher } from './helpers.mjs';

const event = (slug, type, title, extra = {}) => t(slug, title, `${title} with date and venue.`, `${title} page.`,
  n(type, { name: `Example ${title.toLowerCase()}`, startDate: '2027-03-15T18:00:00+00:00', endDate: '2027-03-15T21:00:00+00:00', eventStatus: 'https://schema.org/EventScheduled', eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode', location: place(), image: [img], description: 'What happens at the event.', organizer: org(), offers: offer('25.00'), ...extra }));

export const events = [
  event('event', 'Event', 'Event'), event('business-event', 'BusinessEvent', 'Conference'), event('music-event', 'MusicEvent', 'Concert', { performer: n('MusicGroup', { name: 'Example Band' }) }),
  event('sports-event', 'SportsEvent', 'Match', { competitor: [n('SportsTeam', { name: 'Home Team' }), n('SportsTeam', { name: 'Away Team' })] }), event('theater-event', 'TheaterEvent', 'Theatre show'), event('festival', 'Festival', 'Festival'),
  event('exhibition', 'ExhibitionEvent', 'Exhibition'), event('food-event', 'FoodEvent', 'Food event'), event('education-event', 'EducationEvent', 'Workshop'),
  t('online-event', 'Online event', 'An event held online.', 'Webinar page. Google event results require a physical place.', n('Event', { name: 'Example webinar', startDate: '2027-03-15T18:00:00+00:00', eventAttendanceMode: 'https://schema.org/OnlineEventAttendanceMode', location: n('VirtualLocation', { url: `${U}/webinar/` }), organizer: org() })),
];

export const education = [
  t('course', 'Course', 'A course and its provider.', 'Course page, inside a list of at least three for Google.', n('Course', { name: 'Example Course', description: 'What students learn.', provider: org('Example Institute'), offers: n('Offer', { category: 'Paid', price: '99.00', priceCurrency: 'USD' }), hasCourseInstance: n('CourseInstance', { courseMode: 'Online', courseWorkload: 'PT10H' }) })),
  t('course-list', 'Course list', 'List of course pages.', 'Catalogue page.', n('ItemList', { itemListElement: [1, 2, 3].map((i) => n('ListItem', { position: i, url: `${U}/course-${i}/` })) })),
  t('learning-resource', 'Learning resource', 'A lesson or study material.', 'Educational content.', n('LearningResource', { name: 'Example lesson', learningResourceType: 'Lesson plan', educationalLevel: 'Beginner', url: `${U}/lesson/`, inLanguage: 'en' })),
  t('quiz', 'Practice quiz', 'Questions with answers for learning.', 'Education Q&A pages.', n('Quiz', { about: n('Thing', { name: 'Basic algebra' }), hasPart: [n('Question', { eduQuestionType: 'Flashcard', text: 'What is 2 + 2?', acceptedAnswer: n('Answer', { text: '4' }) })] })),
  t('math-solver', 'Math solver', 'A tool that solves maths problems.', 'Calculator pages.', n(['MathSolver', 'LearningResource'], { url: `${U}/solver/`, usageInfo: `${U}/privacy/`, learningResourceType: 'Math solver', potentialAction: n('SolveMathAction', { target: `${U}/solve?q={math_expression_string}`, 'mathExpression-input': 'required name=math_expression_string' }) })),
  t('credential', 'Certification', 'A certificate or credential.', 'Certification page.', n('EducationalOccupationalCredential', { name: 'Example Certificate', credentialCategory: 'certificate', recognizedBy: org('Example Board') })),
  t('education-program', 'Study programme', 'A multi-course programme.', 'Programme page.', n('EducationalOccupationalProgram', { name: 'Example Diploma', provider: org('Example Institute'), timeToComplete: 'P1Y', occupationalCategory: 'Web development' })),
];

const job = (slug, title, extra) => t(slug, title, 'A single open position.', 'The page of that job only. Remove when the job closes.',
  n('JobPosting', { title: 'Example Job Title', description: '<p>Duties, requirements and benefits.</p>', datePosted: '2026-12-01', validThrough: '2027-01-31T23:59', employmentType: 'FULL_TIME', hiringOrganization: n('Organization', { name: 'Example Company', sameAs: `${U}/` }), ...extra }));
export const jobs = [
  job('job-posting', 'Job posting', { jobLocation: n('Place', { address: address() }), baseSalary: n('MonetaryAmount', { currency: 'USD', value: n('QuantitativeValue', { value: 50000, unitText: 'YEAR' }) }) }),
  job('job-posting-remote', 'Remote job posting', { jobLocationType: 'TELECOMMUTE', applicantLocationRequirements: n('Country', { name: 'USA' }), jobLocation: n('Place', { address: n('PostalAddress', { addressCountry: 'US' }) }) }),
  t('employer-rating', 'Employer rating', 'Aggregate rating of an employer.', 'Job site rating pages with real user ratings.', n('EmployerAggregateRating', { itemReviewed: org(), ratingValue: 4.1, ratingCount: 120, reviewCount: 45 })),
  t('occupation', 'Occupation', 'A kind of job and its pay.', 'Career guide pages.', n('Occupation', { name: 'Web developer', estimatedSalary: n('MonetaryAmountDistribution', { name: 'base', currency: 'USD', median: 70000 }), occupationLocation: n('Country', { name: 'USA' }) })),
];

const lodging = (slug, type, title, extra = {}) => t(slug, title, `${title} with address.`, `${title} page.`,
  n(type, { name: `Example ${title}`, url: `${U}/`, image: img, address: address(), geo: geo(), telephone: '+1-217-555-0100', ...extra }));
export const travel = [
  lodging('hotel', 'Hotel', 'Hotel', { starRating: n('Rating', { ratingValue: 3 }), checkinTime: '15:00', checkoutTime: '11:00' }), lodging('bed-and-breakfast', 'BedAndBreakfast', 'Bed and breakfast'), lodging('resort', 'Resort', 'Resort'), lodging('campground', 'Campground', 'Campground'),
  t('vacation-rental', 'Vacation rental', 'A rental property listing.', 'Requires Google partner access for the search feature.', n('VacationRental', { name: 'Example Cottage', identifier: 'COT-1', image: [img], latitude: 39.7817, longitude: -89.6501, address: address(), containsPlace: n('Accommodation', { occupancy: n('QuantitativeValue', { value: 4 }), numberOfBedrooms: 2 }) })),
  t('tourist-attraction', 'Tourist attraction', 'A place visitors go to.', 'Attraction page.', n('TouristAttraction', { name: 'Example Gardens', description: 'What visitors can see.', address: address(), geo: geo(), isAccessibleForFree: true })),
  t('tourist-trip', 'Tour', 'A trip with stops.', 'Tour page.', n('TouristTrip', { name: 'Example City Walk', description: 'A two hour walk.', provider: org(), offers: offer('15.00') })),
  t('museum', 'Museum', 'A museum.', 'Visitor page.', n('Museum', { name: 'Example Museum', address: address(), url: `${U}/` })),
  t('flight', 'Flight', 'A scheduled flight.', 'Flight information page.', n('Flight', { flightNumber: 'XX100', provider: n('Airline', { name: 'Example Air', iataCode: 'XX' }), departureAirport: n('Airport', { name: 'Origin Airport', iataCode: 'AAA' }), arrivalAirport: n('Airport', { name: 'Destination Airport', iataCode: 'BBB' }), departureTime: '2027-03-15T08:00:00+00:00' })),
];

const app = (slug, type, title, category) => t(slug, title, `${title} with price.`, `${title} landing page. Google needs a real rating or review too.`,
  n(type, { name: `Example ${title}`, operatingSystem: type === 'WebApplication' ? 'Any' : 'Android', applicationCategory: category, offers: n('Offer', { price: '0', priceCurrency: 'USD' }), aggregateRating: n('AggregateRating', { ratingValue: 4.5, ratingCount: 200 }) }));
export const software = [
  app('software-application', 'SoftwareApplication', 'Software application', 'BusinessApplication'), app('mobile-app', 'MobileApplication', 'Mobile app', 'UtilitiesApplication'), app('web-app', 'WebApplication', 'Web app', 'BusinessApplication'),
  t('video-game', 'Video game', 'A game.', 'Game page.', n(['VideoGame', 'SoftwareApplication'], { name: 'Example Game', gamePlatform: 'PC', genre: 'Puzzle', applicationCategory: 'GameApplication', offers: offer('9.99'), aggregateRating: n('AggregateRating', { ratingValue: 4.2, ratingCount: 50 }) })),
  t('source-code', 'Source code', 'A code repository.', 'Open-source project page.', n('SoftwareSourceCode', { name: 'Example library', codeRepository: 'https://github.com/example/library', programmingLanguage: 'JavaScript', license: 'https://opensource.org/licenses/MIT' })),
];

export const reviews = [
  t('review', 'Review', 'One review of something.', 'A review you wrote or collected, not about your own business.', n('Review', { itemReviewed: n('Product', { name: 'Reviewed Product' }), reviewRating: rating(), author: person(), datePublished: '2026-01-15', reviewBody: 'The review text shown on the page.' })),
  t('aggregate-rating', 'Aggregate rating', 'Average of many ratings.', 'Where the ratings are visible on the page.', n('AggregateRating', { itemReviewed: n('Product', { name: 'Reviewed Product' }), ratingValue: 4.3, ratingCount: 57 })),
  t('critic-review', 'Critic review of a book', 'An editorial review.', 'Publisher review pages.', n('Review', { itemReviewed: n('Book', { name: 'Example Book', author: person() }), author: person('Alex Critic'), publisher: publisher(), reviewRating: rating() })),
  t('employer-review', 'Product review with pros and cons', 'Editorial review listing pros and cons.', 'Expert product reviews.', n('Product', { name: 'Reviewed Product', review: n('Review', { author: person(), positiveNotes: n('ItemList', { itemListElement: [n('ListItem', { position: 1, name: 'Easy to set up' })] }), negativeNotes: n('ItemList', { itemListElement: [n('ListItem', { position: 1, name: 'Short battery life' })] }) }) })),
  t('claim-review', 'Fact check', 'A check of a claim. Google is phasing this out.', 'Fact-checking articles.', n('ClaimReview', { claimReviewed: 'The claim being checked.', url: `${U}/fact-check/`, author: org('Example Checkers'), reviewRating: n('Rating', { ratingValue: 1, bestRating: 5, alternateName: 'False' }) })),
];

const work = (slug, type, title, props) => t(slug, title, `${title} details.`, `${title} page.`, n(type, { name: `Example ${title.toLowerCase()}`, ...props }));
export const media = [
  t('video', 'Video', 'A video on a page.', 'Watch page.', n('VideoObject', { name: 'Example video', description: 'What the video shows.', thumbnailUrl: [img], uploadDate: '2026-01-15T09:00:00+00:00', duration: 'PT2M30S', contentUrl: `${U}/video.mp4`, embedUrl: `${U}/embed/1` })),
  t('video-clips', 'Video with key moments', 'Video split into named clips.', 'Long videos.', n('VideoObject', { name: 'Example tutorial', thumbnailUrl: img, uploadDate: '2026-01-15T09:00:00+00:00', hasPart: [n('Clip', { name: 'Introduction', startOffset: 0, endOffset: 30, url: `${U}/video?t=0` })] })),
  t('live-video', 'Live stream', 'A live broadcast.', 'Live event video.', n('VideoObject', { name: 'Example live stream', thumbnailUrl: img, uploadDate: '2027-03-15T18:00:00+00:00', publication: n('BroadcastEvent', { isLiveBroadcast: true, startDate: '2027-03-15T18:00:00+00:00', endDate: '2027-03-15T19:00:00+00:00' }) })),
  t('image-license', 'Image licence', 'Licence and credit for an image.', 'Photo pages.', n('ImageObject', { contentUrl: img, license: `${U}/license/`, acquireLicensePage: `${U}/buy-license/`, creditText: 'Example Studio', creator: person(), copyrightNotice: 'Example Studio' })),
  t('recipe', 'Recipe', 'A recipe with steps.', 'Recipe page.', n('Recipe', { name: 'Example soup', image: [img], author: person(), datePublished: '2026-01-15', description: 'A short description.', prepTime: 'PT10M', cookTime: 'PT20M', totalTime: 'PT30M', recipeYield: '4 servings', recipeCategory: 'Dinner', recipeCuisine: 'French', keywords: 'soup', nutrition: n('NutritionInformation', { calories: '220 calories' }), recipeIngredient: ['2 onions', '1 litre stock'], recipeInstructions: [n('HowToStep', { text: 'Chop the onions.' }), n('HowToStep', { text: 'Simmer in the stock.' })] })),
  t('how-to', 'How-to', 'Step by step instructions.', 'Guides. No Google rich result.', n('HowTo', { name: 'How to replace a filter', step: [n('HowToStep', { text: 'Switch the unit off.' }), n('HowToStep', { text: 'Pull out the old filter.' })] })),
  t('book', 'Book', 'A book with an edition.', 'Book page. Google book actions have limited access.', n('Book', { name: 'Example Book', author: person(), url: `${U}/book/`, workExample: n('Book', { isbn: '9783161484100', bookFormat: 'https://schema.org/Paperback', inLanguage: 'en' }) })),
  t('movie', 'Movie', 'A film.', 'Film pages in a list.', n('Movie', { name: 'Example Film', image: img, dateCreated: '2026-01-15', director: person('Alex Director') })),
  t('dataset', 'Dataset', 'A downloadable set of data.', 'Data pages, found through Dataset Search.', n('Dataset', { name: 'Example rainfall data', description: 'Daily rainfall readings for one town over ten years, one row per day.', license: 'https://creativecommons.org/licenses/by/4.0/', creator: org(), distribution: n('DataDownload', { encodingFormat: 'CSV', contentUrl: `${U}/data.csv` }) })),
  work('music-recording', 'MusicRecording', 'Song', { byArtist: n('MusicGroup', { name: 'Example Band' }), duration: 'PT3M20S' }),
  work('music-album', 'MusicAlbum', 'Album', { byArtist: n('MusicGroup', { name: 'Example Band' }), numTracks: 10 }),
  work('podcast-series', 'PodcastSeries', 'Podcast', { url: `${U}/podcast/`, webFeed: `${U}/feed.xml`, author: person() }),
  work('podcast-episode', 'PodcastEpisode', 'Podcast episode', { url: `${U}/podcast/1`, datePublished: '2026-01-15', partOfSeries: n('PodcastSeries', { name: 'Example Podcast' }) }),
  work('tv-series', 'TVSeries', 'TV series', { numberOfSeasons: 2, director: person('Alex Director') }),
  work('photograph', 'Photograph', 'Photograph', { image: img, creator: person(), dateCreated: '2026-01-15' }),
  work('creative-work', 'CreativeWork', 'Creative work', { author: person(), datePublished: '2026-01-15', license: `${U}/license/` }),
];
