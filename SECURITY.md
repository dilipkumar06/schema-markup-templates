# Security

Report vulnerabilities privately with "Report a vulnerability" on the repository's Security tab. If that is not available, open an issue asking for a private contact, without details.

Include the page or file, the steps and the effect. Only the latest version is supported.

The site is static, with no backend and no runtime dependencies. Imported HTML and JSON are treated as untrusted: HTML is only tokenised, never rendered or run, text is written as text or escaped, files have size limits and imported projects are reduced to known fields. Pages set a content security policy.
