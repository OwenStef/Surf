Tests behind the live correction in `tuning.mjs` (`LIVE` and `NEAR`), 10 Nov to 24 Dec 2026. Kept on this branch only.
They use `core.py` and the data in `backtest/` on `claude/project-thread-96bkqx`, and expect everything under /tmp/bt.
- `live.py`: correction from raw buoy height, judged at the buoys. It helps there.
- `surf.py`: the same, judged at the beach against Scripps nearshore records. It does not help.
- `map.py`, `pull.py`: match spots to Scripps (CDIP MOP) points and download their hourly nowcast. `map0.py`, imported by `pull.py`, is the top of `map.py`, up to `def meta`.
- `mt.py`, `cal.py`: correction from that nowcast, its fade, and each spot's factor.
