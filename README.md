# Kerala Trip Map

An installable, offline route map of a four-day Kerala trip: Trivandrum, Kovalam, Varkala and Munroe Island.

- 19 numbered stops with day plans, distances and a checklist
- Roads, railway, lakes, beaches and villages, all stored in the app
- About 2,800 useful places: food, petrol, ATMs, hospitals, toilets, sights and more
- **My location** follows you on the map using the phone's GPS, with or without a network
- Five photos for each of the 59 places, saved for offline use (about 15 MB)
- Opens where you left it: same day, stop, map position and open panel
- **Route only** button that hides cafés, clinics, shops, petrol pumps and small streets
- Works without internet after the first visit

**Install:** open the site, then use the *Install app* button (Android, desktop) or Safari → Share → *Add to Home Screen* (iPhone).

## Files

| File | What it is |
| --- | --- |
| `index.html` | The app and the trip plan |
| `map-data.js` | Map data, extracted on 30 December 2026 |
| `photos.js`, `photos/` | Photos, captions and credits |
| `map-layer.js` | Draws the map details |
| `pwa.js`, `sw.js`, `manifest.webmanifest` | Install, offline copy and updates |

After any change, raise `VERSION` in `sw.js`, or installed copies keep the old files.

## Credits

Photos are from Wikimedia Commons. Each author and licence is listed in `photos.js` and shown in the app.

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), available under the [ODbL](https://opendatacommons.org/licenses/odbl/1-0/). Routing by [OSRM](https://project-osrm.org/).
