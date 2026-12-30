# Bobby was here / Bobby var her

A 3D browser game about Bobby, a brown Field Spaniel on his evening round of a Norwegian neighbourhood. Sniff out the messages on lamp posts and trees, answer them the only way a dog can, resist the ladies, fend off the Evil Cat, get away from Mons (a sweet, confused grey cat who is in love with Bobby and steals his time), and be home for dinner before the other dogs in the neighbourhood eat it.

In Norwegian by default, with English one click away.

## Run it

The game is plain HTML and JavaScript modules, with no build step. It needs a web server, since browsers block modules opened from disk:

    npx serve .

## Controls

| Key | Action |
|---|---|
| Arrows or WASD | Walk |
| Shift | Run |
| Space (hold) | Sniff |
| E (hold) | Mark, or lift a leg at the cat |
| B | Bark |
| P | Pause |
| M | Sound |

## Files

| File | What it holds |
|---|---|
| `index.html` | Page, styles and on-screen display |
| `js/main.js` | Rules, characters, camera and controls |
| `js/dog.js` | How the dogs and the cat are sculpted, furred and animated |
| `js/world.js` | The neighbourhood, weather, water and sky |
| `js/audio.js` | Music and sound effects |
| `js/text.js` | Norwegian text and language choice |
| `staticwebapp.config.json` | Settings for Azure Static Web Apps |

Third-party: [three.js](https://threejs.org) 0.170.0 (MIT) and the fonts Knewave, Grandstander and Overpass. Their licences are beside the files.
