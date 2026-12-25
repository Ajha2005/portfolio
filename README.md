# Portfolio

Personal site of Abhavya Jha. Plain HTML, CSS and JavaScript with no build step.

    python3 -m http.server 8000

- `js/content.js`: projects, skills, scores and milestones. Most text edits happen here; the opening, research and about text is in `index.html`.
- `js/shapes.js`: the 3D forms. Every form is the same cloud of points rearranged, and the last few percent are always the bright blue ones.
- `js/scene.js`: WebGL drawing, scroll morphing and labels.
- `js/main.js`: page behaviour and buttons.

Dark for everyone. Colours are at the top of `css/site.css`. Shows still forms when reduced motion is on. Fonts are Funnel Display and Funnel Sans (SIL Open Font License, see `fonts/licenses`).

Vercel deploys every push to `main`. The first version of the site is on the `version-1` branch.
