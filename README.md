# Milan Paudel: personal portfolio

Live site: <https://milanpaudel000.github.io/>

A fast, responsive one-page portfolio in plain HTML, CSS and JavaScript. There is nothing to install or build.

## Files

| File | What it is |
|---|---|
| `index.html` | All the text and sections. Search for `EDIT:` to find the parts to change. |
| `css/style.css` | Colours, layout and animations. The colours are at the top. |
| `js/main.js` | Menu, hero drawing and contact form. |
| `assets/images/` | Photo, favicon and the image shown when the link is shared. |
| `assets/fonts/` | The Archivo font (free, SIL Open Font License). |

## 1. Change something on the site

1. Open the file here on GitHub and click the pencil icon.
2. Make the change, then click **Commit changes**.
3. Wait a few minutes. The site updates by itself.

To change the photo, upload a new `profile.jpg` to `assets/images/`. A portrait photo of 800 x 1000 pixels or larger works best.

## 2. Add LinkedIn or project details

Both are in `index.html`. The LinkedIn line is hidden in the Contact section until you add your profile name. The Pine Script project still says "Full details coming soon".

## 3. How the site is published (free)

GitHub Pages publishes the `main` branch. To set it up again, or in another account:

1. Create a **Public** repository named `your-username.github.io`.
2. Upload everything in this project. `index.html` must be at the top level.
3. Open **Settings**, then **Pages**. Set **Source** to **Deploy from a branch**, choose `main` and `/ (root)`, then click **Save**.
4. Replace `milanpaudel000` with the new username in `index.html`, `robots.txt` and `sitemap.xml`.

## 4. Make the contact form send messages

GitHub Pages only hosts files, so the form cannot send email by itself. Until you connect a form service, it checks the message and opens it in the visitor's own email app or WhatsApp.

1. Create a free account at <https://formspree.io>. The free plan allowed 50 messages a month in December 2026.
2. Create a form and copy its address. It looks like `https://formspree.io/f/abcdwxyz`.
3. In `index.html`, find `data-endpoint=""` and paste the address between the quotes.
4. Commit the change, then send yourself a test message.

## Keep in mind

This repository and the website are public. Do not upload trading account logins, API keys or private EA source code.
