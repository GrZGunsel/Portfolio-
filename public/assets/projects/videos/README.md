# Project promo videos

One promo per project. Name each file after the project id in `src/data/projects.ts`,
then add a `video` entry to that project, for example:

    video: { src: '/assets/projects/videos/gym-app.mp4' },

Optional extras: `webm` (a smaller VP9/AV1 copy, tried first) and `poster` (defaults to the project's `preview` image).

| id              | frame   | file                  |
| --------------- | ------- | --------------------- |
| layacut         | desktop | layacut.mp4           |
| gym-app         | phone   | gym-app.mp4           |
| task-management | desktop | task-management.mp4   |
| retailer-app    | phone   | retailer-app.mp4      |
| sasto-loan      | desktop | sasto-loan.mp4        |
| lumbini         | desktop | lumbini.mp4           |
| m3ta            | phone   | m3ta.mp4              |

## Export settings

- Desktop projects: 16:10, 1920x1200 (or 1440x900). Phone projects: 430x932 ratio, e.g. 860x1864.
- Keep the important part at the top of the frame: tiles crop from the bottom.
- H.264 MP4, no audio track (the tile plays muted), 24-30 fps, 15-45 s, seamless loop if possible.
- Aim for under 6 MB each. Example:
  `ffmpeg -i in.mov -an -vf "scale=1920:-2" -c:v libx264 -crf 26 -preset slow -pix_fmt yuv420p -movflags +faststart out.mp4`
