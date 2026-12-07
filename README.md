# Code Flani — website

Static marketing site for Code Flani, a Nairobi web studio building fast, secure
static websites for small businesses.

No build step, no framework. Plain HTML, one shared stylesheet, one small script.
Deploy the folder as-is to Netlify (drag and drop or Git), or any static host.

## Structure

```
index.html                 Home
work.html                  Portfolio grid (filters)
packages.html              Pricing + add-ons + package FAQ
process.html               How we work + why static
faq.html                   Full FAQ (with FAQPage JSON-LD)
case-studies.html          Case study index
case-studies/*.html        Two long-form articles
contact.html               Single "start a project" form (Netlify Forms)
thanks.html                Form success page
terms.html, privacy.html   Legal
404.html                   Custom not-found page
css/styles.css             Design tokens + all components
js/main.js                 Header state, mobile menu, quote modal, scroll-to-top, reveals, work filters
img/work/*.jpg             Optimised 1000px project screenshots
favicon.svg, apple-touch-icon.png, og-image.jpg
netlify.toml               Redirects (old URLs) + cache/security headers
robots.txt, sitemap.xml
```

## Editing

- Colours, spacing, type, radii: CSS custom properties at the top of `css/styles.css`.
- Every page repeats the same header/footer markup. When you change nav or contact
  details, update all `.html` files (search for `site-header` / `site-footer`).
- Project cards live in `work.html`; the `data-cat` attribute drives the filters
  (`salon`, `photography`, `portfolio`, `business`).
- Pricing appears in `index.html` (preview) and `packages.html` (full). Keep them in sync.

## Contact form

`contact.html` posts to Netlify Forms with the form name `project`, a hidden
`form-name` input, a honeypot (`bot-field`), and a redirect to `thanks.html`.
Submissions appear under **Forms → project** in the Netlify dashboard.

"Get a quote" buttons on other pages open the same form in a modal. The modal
fetches the form markup from `contact.html`, so the static form remains the
single source of truth for Netlify form detection. If JavaScript is unavailable,
those buttons simply link to `contact.html` as before.

## Deploy checklist

1. Point `codeflani.pro` at the Netlify site.
2. Confirm the `project` form is detected after the first deploy and add a
   notification email/WhatsApp integration in Netlify.
3. Submit `sitemap.xml` in Google Search Console.
4. Test the old URLs (`/portfolio.html`, `/website-intake.html`, …) redirect
   correctly — see `netlify.toml`.
5. Run Lighthouse at 360px and 1440px; target 90+ performance, accessibility, SEO.

## Notes

- The five multi-megabyte demo-site exports were removed. Portfolio cards now use
  optimised screenshots and link to the live sites where available.
- `og-image.jpg` is 1200×630 for social previews. Replace it if branding changes.
