# Sandbar surf forecast

Compares 4 free wave models, 3 wind models, the US National Weather Service, NOAA tides and NOAA buoys for surf spots, with a cam where one can legally be shown.

- **Live page:** https://owenstef.github.io/Surf/
- **Add a spot:** add one line to `LIST` in `places.mjs`, and a line to `CAMS` if it has a cam. Run `npm test` to check it.
- **Refresh:** GitHub Actions fetches forecasts 4 times a day and buoy readings hourly. No AI calls are used.
- **Run it at home:** install Node 20 or newer, then `npm start`.
- **Windy cams:** save a free Windy Webcams key as the Actions secret `WINDY_API_KEY`. It is used only during the refresh.

Open-Meteo is free for non-commercial use, up to about 10,000 calls a day. A spot costs about 6 calls per refresh.
