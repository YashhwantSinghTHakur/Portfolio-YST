# Yashwant Singh Thakur — Portfolio

A responsive professional portfolio built from the supplied resume.

## The important part: edit everything from one place

All portfolio content lives in **`data.js`**.

Change only that file to update:
- name, role, email, phone, location
- LinkedIn / GitHub / résumé path
- hero copy and CTAs
- quick facts
- about section
- recruiter / creator messaging
- skills
- projects and case-study details
- experience
- education
- certifications
- collaboration prompts
- footer content

The UI automatically renders from the data object.

## Files

- `index.html` — semantic page structure
- `styles.css` — responsive visual design + light/dark mode
- `app.js` — renders all content from `data.js`
- `data.js` — **single source of truth**
- `Resume YST.pdf` — downloadable résumé

## Add project links

Inside `data.js`, each project has:

```js
github: ""
```

Replace the empty string with the exact repository URL when available.

## Run locally

You can simply open `index.html`, or use VS Code Live Server.

## Deploy

Works well on GitHub Pages, Netlify, Cloudflare Pages, or Vercel as a static site.
