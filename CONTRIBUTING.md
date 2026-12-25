# Contributing

1. Open an issue first for large changes.
2. Branch from `main`.
3. Edit the sources in `scripts/` or `assets/`, never the generated HTML, `data/templates.json` or `examples/`.
4. Run `npm run build`, `npm test` and `npm run check`.
5. Open a pull request and say what you tested.

A new template goes in `scripts/templates/`. It must validate with no errors, use only example data such as `example.com`, and not repeat an existing one.

A change to a Google rule in `assets/js/lib/rules.js` needs the official page and the date you read it.

The five JSON files in the repository root are the original templates. Keep their names, as others may link to them.
