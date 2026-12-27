# Sandbar surf forecast

Compares 4 free wave models, 3 wind models, the US National Weather Service, NOAA tides and NOAA buoys for surf spots, with a cam where one can legally be shown.

- **Live page:** https://owenstef.github.io/Surf/
- **Add a spot:** add one line to `LIST` in `places.mjs`, and a line to `CAMS` if it has a cam. Run `npm test` to check it.
- **Checks:** `npm test` covers the forecast math and the widget. `npm run check-page` opens the page in a phone-size browser and tries to break it, using saved forecasts and a stand-in for accounts, so nothing real is touched. It needs Playwright (`npm i --no-save playwright && npx playwright install chromium`) and runs on GitHub after each push that changes the page.
- **Refresh:** GitHub Actions refreshes forecasts on a schedule and buoy readings hourly. No AI calls are used.
- **Height record:** each refresh saves the app's surf height next to the Weather Service's in `data/heights.json` on the live site, for about two months, plus what each model said 3 and 6 days ahead. It is used to correct spots that run high or low.
- **Height corrections:** `tuning.mjs` holds them. They come from a backtest on 64 NOAA buoys, Scripps (CDIP) nearshore wave records at the California spots, and past Weather Service surf forecasts, over 10 Nov to 24 Dec 2026 and 1 Jul to 14 Aug 2026. The data and scripts are in `backtest/` on the branch `claude/project-thread-96bkqx`. These records are close to the beach but are not measured surf.
- **Live correction:** every hour, the surf at most California spots moves toward the latest Scripps (CDIP) nearshore nowcast, which is worked out from live wave buoys. The change fades over about two days. `NEAR` and `LIVE` in `tuning.mjs` hold the points and strength. In the region files, `hours.surf` is corrected and `hours.raw` is not, and the height record uses the uncorrected value.
- **When a source fails:** a region with no wave or no wind data keeps its last forecast, and tides and alerts carry over. The refresh stops without publishing if a forecast that is online would disappear.
- **Your size range:** set on the Surf or Week screen and saved on the device. `hours.rest` is the wind and tide part of each hour's rating, and the page multiplies it by the size score.
- **Accounts:** optional, using Firebase Authentication (email and password) and Firestore, both on the free Spark plan. The project's `apiKey` and `projectId` go in `FB` in `public/index.html`; they are public by design. `firestore.rules` is what keeps each person's settings private, and it must match the Rules tab in the Firebase console. While `FB` is empty, the account link on the More screen is hidden. An account holds favorites, size range and sort order. Each device sends only what it changed since it last matched the account.
- **Widget page:** `#widget`, linked at the bottom of every screen. iPhone: a script for the free Scriptable app (`widget-core.js` plus `scriptable.js`). Android: `glance.html?region/spot`, a small card to show in a web page widget app such as AnyWidget. People with a paid Claude plan can copy a request instead, which describes the region files, so update `request()` in `public/index.html` if their fields change.
- **Weak signal:** `sw.js` keeps the last page and forecasts someone opened. It always asks the network first, and uses the saved copy only when there is no answer within 4 seconds.
- **Run it at home:** install Node 20 or newer, then `npm start`.
- **Windy cams:** save a free Windy Webcams key as the Actions secret `WINDY_API_KEY`. It is used only during the refresh.

Open-Meteo is free for non-commercial use, up to about 10,000 calls a day. A spot costs about 6 calls per refresh.

The Bay Area refreshes every 3 hours, the rest of California every 6, and other coasts every 3 days. That uses about 4,000 of the 10,000 calls. Alerts refresh hourly everywhere, and on the slower coasts so does the Weather Service surf forecast when it is over 12 hours old. Neither uses Open-Meteo.
