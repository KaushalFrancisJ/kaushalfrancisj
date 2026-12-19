# Kaushal Francis J · Portfolio

The root `index.html` is a responsive, self-contained portfolio page. It includes a saved light/dark preference, project explorer, career highlights, expandable experience, professional links, email copying and a downloadable public résumé.

## Run locally

Open `index.html` in a browser. Keep `resume.pdf` in the same directory. Clipboard access may require HTTPS or localhost. If copying is unavailable, the page displays the email for manual copying.

## Verify and update

Run `node test-profile.cjs` to exercise the theme, project selection, keyboard controls and email copy with a simulated DOM. Run `python generate-resume.py` to regenerate `resume.pdf` after editing its content. The public résumé omits the phone number.

## Publish

GitHub Pages can serve the root of the `main` branch. Check the deployed page on desktop and mobile, including the résumé download and external project links.
