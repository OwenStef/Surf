# Sandbar surf forecast

Compares 4 free wave models, 3 wind models, the US National Weather Service, NOAA tides and NOAA buoys for surf spots, with a cam where one can legally be shown.

- **Live page:** https://owenstef.github.io/Surf/
- **Add a spot:** add one line to `LIST` in `places.mjs`, and a line to `CAMS` if it has a cam. Run `npm test` to check it.
- **Refresh:** GitHub Actions refreshes forecasts on a schedule and buoy readings hourly. No AI calls are used.
- **Height record:** each refresh saves the app's surf height next to the Weather Service's in `data/heights.json` on the live site, for about two months, plus what each model said 3 and 6 days ahead. It is used to correct spots that run high or low.
- **Height corrections:** `tuning.mjs` holds them. They come from a backtest on 64 NOAA buoys, Scripps (CDIP) nearshore wave records at the California spots, and past Weather Service surf forecasts, over 10 Nov to 24 Dec 2026 and 1 Jul to 14 Aug 2026. The data and scripts are in `backtest/` on the branch `claude/project-thread-96bkqx`. These records are close to the beach but are not measured surf.
- **Run it at home:** install Node 20 or newer, then `npm start`.
- **Windy cams:** save a free Windy Webcams key as the Actions secret `WINDY_API_KEY`. It is used only during the refresh.

Open-Meteo is free for non-commercial use, up to about 10,000 calls a day. A spot costs about 6 calls per refresh.

The Bay Area refreshes every 3 hours, the rest of California every 6, and other coasts daily. That uses about 3,000 of the 10,000 calls.
