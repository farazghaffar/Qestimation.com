# Qestimation.com

One-page static site: full-width hero, contact form, footer, chat bubble and cookie banner.

- `index.html` – the page
- `assets/css/site.css`, `assets/js/site.js` – styles and behaviour
- `404.html` – sends old URLs to the home page

## Contact form

Set `data-endpoint` on `#contact-form` in `index.html` to a form service URL
(for example Formspree). Left empty, Send opens the visitor's email app addressed
to `data-email` (estimates@qestimation.com).

Preview locally: `python -m http.server 8766`
