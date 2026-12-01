# Kanak Rajak: portfolio website

A single-page portfolio built around a 3D exploded view of a 4x4. Each assembly is one chapter: Frame (education), Engine (skills), Wheels (Vehicle Factory Jabalpur), Body (Ordnance Factory Khamaria), Drivetrain (Indian Railways Workshop) and Cabin (ergonomic table project). At the end the vehicle reassembles and drives off.

Plain HTML, CSS and JavaScript. No build step and nothing to install.

## Running it

Double-click `index.html`. You need to be online, because Three.js, GSAP, Lenis and the Geist font load from public CDNs.

## Project structure

```
index.html            page content
css/
  base.css            colours, fonts, reset
  buttons.css
  layout.css          top bar, chapter navigation, hero, sections, footer
  cards.css           chapter cards and their contents
  gauges.css          skill dials
  viewer.css          3D stage, part labels, tooltip
js/
  main.js             starts everything
  utils.js            shared helpers
  ui/                 scrolling, chapter tracking, gauges, theme, copy button
  vehicle/            the 3D model, one file per assembly
  viewer/             lights, camera keyframes, labels, controls, render loop
```

## Editing the content

Text is in `index.html`:

- **Chapters:** find the section ids `top`, `parts`, `edu`, `skills`, `vfj`, `ofk`, `rail-ws`, `project`, `contact`.
- **Skill gauges:** set `data-level` to `basic`, `working` or `advanced`.
- **Resume link:** search for `drive.google.com`. It appears three times. Share the file as "Anyone with the link can view".
- **Email:** search for `mailto:` and change both the link and the visible address.

Elsewhere:

- **Colours and fonts:** the variables at the top of `css/base.css`.
- **Camera angles and what each chapter highlights:** `js/viewer/keyframes.js`.
- **Vehicle colours:** `js/vehicle/materials.js`.
- **Text shown when a part is clicked:** the `title` and `description` next to each part in `js/vehicle/`. In `wheels.js` they are the last two arguments to `describe()`.

## Publishing

Upload the whole folder, including `css/` and `js/`.

- **Netlify:** drag the folder onto app.netlify.com/drop.
- **Vercel:** create a project from the folder or repository. No framework preset or build command is needed.
- **GitHub Pages:** push the folder to a repository and turn on Pages in its settings.
