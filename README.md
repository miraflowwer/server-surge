# Server Surge

Offline arcade activity for CyberSecureU 2026. One presenter runs the game for up to 50 students in four clusters.

## Run the activity

1. Double-click `start-server-surge.command` on macOS or `start-server-surge.bat` on Windows. The launcher uses Python 3 and opens the presenter in your browser. Keep the local server window open.
2. In Presenter View, select **Open Projector Window** and move that window to the projector's extended display. Use **Fullscreen Projector**. If the browser needs a direct gesture, click inside the audience window or press **F** while it is focused. The browser’s own fullscreen control also works.
3. Start the pacing clock at 10:00 AM or let **Start Game** start it. Run the game from the presenter laptop. The audience window shows the stage and game buttons. The answer key stays on the laptop.

If Python is unavailable, open `index.html` directly and use **Open Projector Window** from that tab. Keep the presenter tab open and allow popups. The launcher is the recommended way to keep the game state across refreshes because browsers handle local-file storage differently.

## Keep the 10:00–10:25 slot

| Time | Activity |
| --- | --- |
| 10:00–10:03 | Explain the three rules and assign four clusters. Use the practice run if needed. |
| 10:03–10:11 | Round 1: Launch Day. Give each cluster one turn. |
| 10:11–10:20 | Round 2: Hacker Wave. Keep the takeaway to one sentence per wave. |
| 10:20–10:23 | Use Sudden Death if first place is tied, then reveal the four places. |
| 10:23–10:25 | Show the speaker handoff for Talk #2. |

When the wave clock hits zero, collect an answer and carry on. The session clock changes color at 5:00 and 2:00 remaining. If the room is running behind, use **Finish to Leaderboard** once clusters have had equal turns. **Reveal All** skips the individual rank steps.

- **1 / 2** select the current two choices. **T** pauses or resumes the wave clock and **R** resets it. **Z** undoes a stage action. **M** mutes sound.
- Click any cluster's score row to rename it or correct its banked score.
- In Sudden Death, get each tied cluster's answer before reading the takeaway. A single correct cluster wins. If several are correct, they advance. If all are wrong, they all retry. If the six fresh alerts run out with a tie, the remaining clusters share first place.
- Practice is available once per game. Undo can revisit the current clue to correct a host input.

## Engine tests

Run `node --test tests/test_engine.mjs` from this folder.

## Sprite art

The 13 PNGs in `assets/` were made with Codex’s built-in ImageGen, with `server-surge-slides/01-title.png` as the style reference and transparent backgrounds enabled.

**Shared prompt.** Create an isolated sprite for an offline arcade game. Match the reference server’s sharp stair-stepped black silhouette, isometric perspective, clean large cubes, bold near-flat color faces, and warm shading. Center a single tightly composed sprite on a truly transparent canvas. Leave clear transparent padding around every edge. Use thick `#1A1A1A` pixel-stepped outlines and opaque flat faces, except for the translucent shield barrier. Omit lettering, labels, numbers, backdrops, decorative sparks, cast shadows, ground surfaces, background boxes, gradients, soft halos, outer glows, and white fringes.

- `server-idle.png` — An orange-and-cream three-bay glowing isometric voxel server tower, nestled on off-white block clouds. Match the orange panels, gold lights and perspective of the reference server.
- `server-shield.png` — The orange-and-cream three-bay glowing voxel server tower and off-white block cloud base shown in the reference, protected by a crisp cool-teal translucent voxel shield barrier with hard teal edges. The tower remains fully readable behind the barrier.
- `server-overload.png` — The orange-and-cream three-bay glowing voxel server tower and off-white block cloud base shown in the reference, engulfed in chunky crimson, orange and gold pixel flames, with a few attached rising gray smoke cubes. Keep the server's front faces readable.
- `user-cube.png` — One single glowing golden-yellow isometric pixel-art cube with a white pixel person silhouette on its front face. No other objects.
- `cluster-1.png` — A compact two-bay mini isometric voxel server on a tiny off-white voxel cloud. Crimson-colored panels and crimson top, with yellow indicator lights and a cream side face.
- `cluster-2.png` — A compact two-bay mini isometric voxel server on a tiny off-white voxel cloud. Orange panels and orange top, with yellow indicator lights and a cream side face.
- `cluster-4.png` — A compact two-bay mini isometric voxel server on a tiny off-white voxel cloud. Cool teal panels and deep teal top, with warm white indicator lights and a pale mint side face.
- `icon-scale.png` — A single chunky isometric orange voxel lightning bolt with a warm gold lit face.
- `icon-heat.png` — A single red and gold voxel flame thermometer icon with a chunky hot red bulb.
- `icon-backup.png` — A single emerald green voxel shield with a large white checkmark, crisp stepped outline and dark green shaded side.
- `crown.png` — A single chunky three-point gold voxel crown with an emerald center gem and orange shaded side. Front facing, slightly visible thickness.
- `handoff-lock.png` — An off-white isometric voxel cloud supporting one prominent gold voxel padlock, and a smaller orange-and-gold checkmark shield beside it.
- `cluster-3.png` — Match the reference silhouette, voxel perspective, block clouds, and thick pixel outlines. Create a compact two-bay mini server with a distinctly golden-yellow body and top, gold-brown shadows, and black outlines. Keep red and orange off the server. Leave generous true-alpha padding around the warm white cloud base.
