# sanyujakharwandikar.github.io

Personal portfolio of Sanyuja Kharwandikar, live at <https://sanyujakharwandikar.github.io/>.

Plain HTML and CSS with no build step. GitHub Pages serves it straight from the `main` branch.

## Pages

- `index.html`: about, news and contact links
- `projects.html`: projects, with the simulation videos
- `cv.html`: the full CV

## Editing

- `style.css` holds the styles. Theme colours are CSS variables at the top. Dark is the default, and the sun/moon button switches to light (the choice is remembered).
- `assets/site.js` runs the theme toggle and plays looping videos only while they are on screen.
- `assets/video/` holds the clips (H.264 MP4) and their poster frames.

To add a news item, copy a `<tr>` in the `news` table in `index.html`.

To add a video, encode it small and web-friendly, then add a `<figure class="clip">` block like the existing ones:

```sh
ffmpeg -i input.webm -an -vf "scale=960:-2,fps=30,format=yuv420p" \
  -c:v libx264 -crf 26 -preset slow -movflags +faststart assets/video/name.mp4
ffmpeg -ss 2 -i assets/video/name.mp4 -frames:v 1 -q:v 4 assets/video/name.jpg
```

To preview locally, open `index.html` in a browser. To publish a change, commit and push to `main`; the site updates within a minute or two.
