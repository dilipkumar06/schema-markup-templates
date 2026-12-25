# Schema Markup Toolkit

Free, open-source tools for writing and checking structured data. No account, no server: it runs in your browser.

Need this done for you? [Message me on LinkedIn](https://www.linkedin.com/in/dilipkumar06/).

Live site: https://dilipkumar06.github.io/schema-markup-templates/

![Generator](docs/screenshots/generator.png)

[Documentation](https://dilipkumar06.github.io/schema-markup-templates/pages/docs.html) · [Contributing](CONTRIBUTING.md)

## What it does

- **Generator**: forms built from 143 templates, with required and recommended hints. Empty fields are never output.
- **Validator**: JSON syntax, JSON-LD structure, Schema.org vocabulary, property fit, value types and Google rules.
- **Extractor**: JSON-LD, Microdata and RDFa from pasted or uploaded HTML.
- **Graph builder**: entities connected by `@id` in one `@graph`.
- **Bulk generator**: CSV or JSON rows to markup, with row errors, duplicates and ZIP download.
- **Comparison**, **saved projects** and **reports** (PDF, CSV, JSON, Markdown, HTML, print).
- Command line validator, browser extension and WordPress module.

![Validator](docs/screenshots/validator.png)

## Templates

Organisations, local businesses, products and e-commerce, articles, websites and navigation, people, events, education, jobs, travel, software, services, reviews and media. Each has a page with properties, expected value types, nested entities, references and Google status.

The original files still work as before: [article.json](article.json), [breadcrumb.json](breadcrumb.json), [local-business.json](local-business.json), [organization.json](organization.json) and [product.json](product.json). Replace every example value, keep only what is true and visible on the page, and put it inside:

```html
<script type="application/ld+json"></script>
```

## Run it

Needs Node.js 22 or newer. There are no dependencies to install.

```bash
git clone https://github.com/dilipkumar06/schema-markup-templates.git
cd schema-markup-templates
npm run build
npm run serve
```

Validate files from the command line:

```bash
node bin/schema-validate.mjs page.html data.json
```

## How validation works

An **error** means the data is wrong or a required Google property is missing. A **warning** means it is probably not what you meant. A **notice** is advice. Vocabulary validity and Google eligibility are reported separately, and each Google rule carries the page it came from and the date it was read (see `data/google-rules.json`).

## Limits

- This is not Google's Rich Results Test and can disagree with it.
- Valid markup does not guarantee a rich result or any ranking change.
- It cannot know whether values are true or visible on the page.
- Custom JSON-LD contexts, type aliases and expansion are not processed.
- Pages cannot be fetched by address. Paste the source or use the extension.
- The WordPress module has not been tested on a WordPress site.

## Platforms

Guides for WordPress, WooCommerce, Shopify, Magento, Wix, Webflow, Squarespace, Next.js, React, Vue, Angular, HTML and PHP are on the site under Platform guides.

## Development

| Path | Contents |
|---|---|
| `scripts/templates/` | Template sources |
| `scripts/build.mjs` | Generates the pages and data |
| `assets/js/lib/` | Validator and other logic, usable without the site |
| `assets/js/pages/` | Page scripts |
| `extension/`, `integrations/` | Extension, WordPress module, CI example |

Run `npm test` and `npm run check` before a pull request. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Deployment

Every push to `main` deploys the site with GitHub Actions. In a fork, first open Settings, Pages and set Source to **GitHub Actions**. For a custom domain, set it there and build with `SITE_URL=https://your.domain/`.

## Roadmap

- Test the WordPress module on real sites.
- Review Google rules regularly.
- Test more browsers.

## References

- [Schema.org](https://schema.org/)
- [Google Search Central: structured data](https://developers.google.com/search/docs/appearance/structured-data/intro-structured-data)
- [JSON-LD 1.1](https://www.w3.org/TR/json-ld11/)

## Licence

MIT, except the Schema.org vocabulary data, which is CC BY-SA. See [NOTICE.md](NOTICE.md).

## Author and services

**Dilip Kumar**, SEO & Website Optimization Specialist, 6+ years in SEO. [LinkedIn](https://www.linkedin.com/in/dilipkumar06/) · [GitHub](https://github.com/dilipkumar06/)

Need help implementing structured data correctly? I take on schema markup work. Services include technical and on-page SEO, WordPress, WooCommerce and e-commerce SEO, Core Web Vitals and speed optimization, structured data, SEO audits, crawling and indexing, website migration, local SEO, consulting and ongoing maintenance.

[Discuss your project on LinkedIn](https://www.linkedin.com/in/dilipkumar06/) or read about the [services](https://dilipkumar06.github.io/schema-markup-templates/pages/services.html). Stuck using this toolkit? [Open an issue](https://github.com/dilipkumar06/schema-markup-templates/issues); that is free.

## Related open-source projects

- [Core Web Vitals Toolkit](https://github.com/dilipkumar06/core-web-vitals-checklist) ([live app](https://dilipkumar06.github.io/core-web-vitals-checklist/))
- [WordPress SEO Toolkit](https://github.com/dilipkumar06/wordpress-seo-checklist) ([live app](https://dilipkumar06.github.io/wordpress-seo-checklist/))
