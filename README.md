# Abhavya Jha's portfolio

One illustrated page you dig through, from a field at sunset down to a crystal cave. Plain HTML, CSS and JavaScript with no build step and no dependencies.

## Run it

```
python3 -m http.server 8000
```

Then open http://localhost:8000. Any static host works: point it at this folder.

## Change it

| To change | Edit |
|---|---|
| Projects, skills, timeline, research steps | `js/content.js` |
| Intro, research text, contact links | `index.html` |
| Colours of the sky and the soil | `PAL` and `SOIL` at the top of `js/world.js` |
| Project illustrations | `js/art.js` |

A new project needs an entry in `finds` and a drawing with the same `art` name in `js/art.js`.

The other files: `digger.js` draws the robot guide, `puzzle.js` is the root puzzle, `codecraft.js` is the small campus map, `dirt.js` is the sand over each project.

Fonts are Bagel Fat One and Onest, both under the Open Font License (see `fonts/licenses`).
