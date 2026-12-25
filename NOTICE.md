# Third-party material

`data/vocabulary.json` (and its copy in `extension/lib/`) is a trimmed version of the Schema.org vocabulary from https://schema.org/docs/developers.html. It was reduced to type, property and enumeration names, their relations and shortened descriptions. It is licensed under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/), as set out in the [Schema.org terms](https://schema.org/docs/terms.html), not under the MIT licence of this project.

Regenerate it with `node scripts/vocab.mjs <schemaorg-current-https.jsonld>`.
