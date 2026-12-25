import { t, n, U, img, person, org, publisher, offer, rating, place, listItems, address } from './helpers.mjs';

const article = (slug, type, title, use) => t(slug, title, `${title} with author and dates.`, use,
  n(type, { headline: 'Example headline', image: [img], datePublished: '2026-01-15T09:00:00+00:00', dateModified: '2026-01-20T10:00:00+00:00', author: [person()], publisher: publisher(), mainEntityOfPage: `${U}/article/` }));

export const articles = [
  article('article', 'Article', 'Article', 'Editorial page.'), article('news-article', 'NewsArticle', 'News article', 'News story.'), article('blog-posting', 'BlogPosting', 'Blog post', 'Blog entry.'),
  article('tech-article', 'TechArticle', 'Technical article', 'Developer or technical guide.'), article('report', 'Report', 'Report', 'Published research or report.'), article('scholarly-article', 'ScholarlyArticle', 'Scholarly article', 'Academic paper page.'),
  article('opinion', 'OpinionNewsArticle', 'Opinion piece', 'Clearly labelled opinion.'), article('analysis', 'AnalysisNewsArticle', 'News analysis', 'Interpretation of events.'),
  t('paywalled-article', 'Paywalled article', 'Marks which part needs a subscription.', 'Subscription content, so it is not seen as cloaking.', n('NewsArticle', { headline: 'Example headline', isAccessibleForFree: false, hasPart: n('WebPageElement', { isAccessibleForFree: false, cssSelector: '.paywall' }) })),
  t('discussion-forum', 'Forum post', 'A user post and replies.', 'Forum thread page.', n('DiscussionForumPosting', { headline: 'Example question', text: 'The text of the post.', url: `${U}/thread/1`, datePublished: '2026-01-15T09:00:00+00:00', author: person(), comment: n('Comment', { text: 'A reply.', datePublished: '2026-01-16T09:00:00+00:00', author: person('Sam Reply') }) })),
  t('social-post', 'Social media post', 'A short post.', 'Community feed item.', n('SocialMediaPosting', { text: 'The post text.', datePublished: '2026-01-15T09:00:00+00:00', author: person(), url: `${U}/post/1` })),
  t('speakable', 'Speakable sections', 'Marks text suited to being read aloud (news, beta).', 'News pages.', n('WebPage', { name: 'Example news page', speakable: n('SpeakableSpecification', { cssSelector: ['.headline', '.summary'] }), url: `${U}/news/` })),
];

export const website = [
  t('website', 'Website', 'The site name Google may show.', 'Home page only.', n('WebSite', { name: 'Example', alternateName: 'Example Co', url: `${U}/` })),
  t('webpage', 'Web page', 'A general page linked to its site.', 'Any page.', n('WebPage', { name: 'Example page', url: `${U}/page/`, description: 'What the page is about.', isPartOf: n('WebSite', { name: 'Example', url: `${U}/` }), inLanguage: 'en' })),
  t('about-page', 'About page', 'Page describing the organisation.', 'About page.', n('AboutPage', { name: 'About us', url: `${U}/about/`, mainEntity: org() })),
  t('contact-page', 'Contact page', 'Page with contact details.', 'Contact page.', n('ContactPage', { name: 'Contact', url: `${U}/contact/`, mainEntity: org() })),
  t('collection-page', 'Collection page', 'A category or archive page.', 'Category page.', n('CollectionPage', { name: 'Guides', url: `${U}/guides/`, hasPart: [n('Article', { headline: 'First guide', url: `${U}/guides/one/` })] })),
  t('faq-page', 'FAQ page', 'Questions with one answer each.', 'FAQ page. No Google rich result for most sites.', n('FAQPage', { mainEntity: [n('Question', { name: 'What is included?', acceptedAnswer: n('Answer', { text: 'The answer shown on the page.' }) })] })),
  t('qa-page', 'Question and answer page', 'One question with user answers.', 'Community Q&A.', n('QAPage', { mainEntity: n('Question', { name: 'How do I reset it?', text: 'Full question.', answerCount: 1, datePublished: '2026-01-15T09:00:00+00:00', author: person(), suggestedAnswer: n('Answer', { text: 'Hold the button for ten seconds.', url: `${U}/q/1#a1`, datePublished: '2026-01-16T09:00:00+00:00', author: person('Sam Reply'), upvoteCount: 3 }) }) })),
  t('breadcrumb', 'Breadcrumb', 'The path to the current page.', 'Any page below the home page.', n('BreadcrumbList', { itemListElement: listItems(['Home', 'Services', 'Audits']) })),
  t('item-list', 'Item list', 'An ordered list of pages.', 'Summary pages for carousels.', n('ItemList', { itemListElement: [n('ListItem', { position: 1, url: `${U}/one/` }), n('ListItem', { position: 2, url: `${U}/two/` })] })),
  t('site-navigation', 'Site navigation', 'Main menu links.', 'Menus. No Google feature.', n('SiteNavigationElement', { name: ['Home', 'Services'], url: [`${U}/`, `${U}/services/`] })),
];

export const people = [
  t('person', 'Person', 'A person.', 'Biography or team page.', n('Person', { name: 'Jane Example', jobTitle: 'Consultant', worksFor: org(), url: `${U}/about/jane/`, image: img, sameAs: ['https://www.linkedin.com/in/jane-example'] })),
  t('profile-page', 'Profile page', 'A page about one person or organisation.', 'Author or member profiles.', n('ProfilePage', { dateCreated: '2026-01-10T09:00:00+00:00', mainEntity: n('Person', { name: 'Jane Example', alternateName: 'jane', description: 'Short biography.', image: img, sameAs: ['https://github.com/jane-example'] }) })),
  t('author', 'Author profile', 'An author with topics they know.', 'Author page.', n('Person', { name: 'Jane Example', url: `${U}/authors/jane/`, knowsAbout: ['SEO', 'WordPress'], alumniOf: n('CollegeOrUniversity', { name: 'Example University' }) })),
  t('employee', 'Team member', 'A staff member.', 'Team page.', n('Person', { name: 'Sam Example', jobTitle: 'Developer', worksFor: org(), email: 'sam@example.com' })),
];
