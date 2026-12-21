# Yashwant Singh Thakur — Portfolio

A responsive portfolio focused on data science, machine learning, and AI.

## Preview and deploy

Open `index.html` in a browser or serve this directory with a static web server.
No installation or build is required. Publish the repository root using GitHub Pages
or another static host. Google Fonts is optional, with system font fallbacks.

## Editing

- `index.html`: introduction, about, education, contact, and metadata.
- `data.js`: project details, skills, experience, and certifications.
- `app.js`: project presentation, repository links, filtering, and mobile navigation.
- `styles.css`: responsive design and reduced-motion support.
- `Resume YST.pdf`: existing résumé, preserved with the redesign.

Content reviewed against the public GitHub portfolio and project documentation on
19 December 2026. Project graphics are illustrative, not measured results. Deepfake
detection is an ongoing team project. Gaming project details retain the attribution
provided in its repository documentation. No unverified live-demo links or model
performance metrics are included.

## Verification

Run `node --check app.js` and `node --check data.js`.
The redesign was checked in a desktop browser and at a 390-pixel mobile width,
including project filtering, expandable details, and mobile navigation.

## Local review

Run `python -m http.server 8000 --bind 127.0.0.1` from the root and visit http://127.0.0.1:8000. Select a project filter, expand a card and follow its repository link. Repeat at a narrow viewport with keyboard navigation.

Run `node --test tests/assets.test.mjs` to check local page resources. CI also syntax-checks both scripts. A future browser test should cover keyboard navigation, reduced motion and responsive layout.
