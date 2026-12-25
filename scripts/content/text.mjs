export const FAQ = [
  ['Will valid markup get me a rich result?', 'Not necessarily. Google decides what to show. Valid markup that meets the requirements only makes a page eligible.'],
  ['Is this the same as the Rich Results Test?', 'No. These are independent checks based on the Schema.org vocabulary and Google documentation. Use Google\'s test as well.'],
  ['Why is my FAQ or HowTo markup marked as retired?', 'Google no longer shows or documents those rich results for general sites. The vocabulary itself is still valid.'],
  ['Where are my projects stored?', 'In this browser only. Export them to back up or move them.'],
  ['Why can I not extract from a URL?', 'Browsers block reading other websites from a page, and this project runs no server. Paste the page source, or use the browser extension.'],
  ['Why is an optional property missing from my output?', 'Fields you leave empty are removed, so nothing is published that you did not enter.'],
  ['Can I use the validator in my build?', 'Yes. Run the command line tool or import the library. See Documentation.'],
];
export const changelogHTML = `<h2>1.1.1</h2><ul><li>Enquiry form: the button stays off until the page is ready. Before, pressing it on a slow connection could put the details you typed in the page address.</li><li>Buttons that need page data stay off until it has loaded, instead of ignoring the first press.</li><li>Reports: text pasted while the page is loading is kept.</li><li>New link preview images that name the tool.</li><li>More space between links in lists, so they are easier to tap.</li><li>Generator: loads with less work, because property suggestions are created when you use them.</li></ul><h2>1.1.0</h2><ul><li>Footer and cross-links name the Dilip Kumar SEO Tools family.</li><li>Result pages link to the enquiry page and LinkedIn.</li><li>Services page lists common problems and what you receive.</li></ul>
<h2>1.0.0</h2><p>First toolkit release. The five original templates became part of a library with a generator, validator, extractor, graph builder, bulk generator, comparison, projects and reports.</p>`;
