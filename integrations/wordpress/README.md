# WordPress module

Adds a box to posts and pages where you paste JSON-LD for that page. It is printed only on that page.

Status: written to WordPress coding practice but **not yet tested on a WordPress site**. Try it on a staging copy first.

## Install

Copy the `schema-toolkit` folder into `wp-content/plugins/` and activate it.

## Notes

- Only users with `unfiltered_html` (normally administrators and editors) can save markup.
- Invalid JSON, or a context other than schema.org, is never printed.
- It warns when a common SEO plugin or WooCommerce is active. It does not change their output.
