# Abhi Hanchate’s academic website

This repository publishes [abhishekhanchate.github.io](https://abhishekhanchate.github.io/) from the root of `main` with GitHub Pages. The site uses HTML and the shared stylesheet in `assets/css/custom.css`. GitHub Pages serves these files directly.

## Preview changes

Run `python3 -m http.server 8000` from the repository root and open [localhost:8000](http://localhost:8000/). Check the page you changed at a phone and desktop width, including any article links and in-page anchors.

- Add recent news and selected work to `index.html`. Add the full citation with a stable anchor in `publications.html`.
- Update role dates, awards, and teaching details on the corresponding pages. The homepage links to those pages.
- Replace the public CV at `assets/Abhishek_Hanchate_CV.pdf` to keep existing links working. Update the date in `cv.html` at the same time.
- If you add a page, include its canonical URL in `sitemap.xml` and add it to the navigation where relevant.

Check the Pages deployment after merging, then open the live page and the CV download.

## Design assets

- The site serves Geist locally under the [SIL Open Font License](assets/fonts/OFL.txt).
- The homepage and Research use figures from the research manuscripts. The cybersecurity panels are figures 1 and 8 from the CIRP STC-O keynote draft.
- Organization marks identify affiliations. The University, NTU, COEP, and SME marks come from their respective websites. The original site supplied the TEES, Crider Foods, American Airlines, MIT, and LinkedIn artwork. The other profile marks come from [Simple Icons](https://simpleicons.org/). The Athletics and INFORMS marks come from Wikimedia Commons.
- `assets/theme-init.js` applies the saved theme before the page renders. `assets/site.js` handles the theme controls, research navigation, and publication search.

- The collaborator graph reads its data from the paper lists in `side-quests.html`. Add or change a collaboration by editing those lists. The graph displays six people at a time and the directory links to every included record.
- `visitors.html` embeds the existing Flag Counter map for counter `dHyB`. A compact version loads from the footer on other pages.
