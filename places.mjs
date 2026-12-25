// Hard-coded surf spots. To add one, add a line here, and a cam line in CAMS below.
// name | lat | lon | offshore lat,lon for the wave models | faces (degrees, looking out to sea) | swell window from-to
//   | exposure (1 = open beach, lower = sheltered) | NOAA tide station | NDBC buoys, nearest first | Weather Service zone (SRF office/zone)
//   | side of the zone (W or S, where the forecast lists both) | best tide (any, low, mid, high)
const LIST = {
  'california|California|America/Los_Angeles|West coast': `
Ocean Beach, San Francisco|37.7550|-122.5150|37.75,-122.62|265|180-330|1|9414275|46237,46026|MTR/CAZ509|W|mid
Cowells, Santa Cruz|36.9615|-122.0245|36.90,-122.05|165|160-310|0.45|9413745|46236,46092,46042|MTR/CAZ529|S|low
Malibu Surfrider|34.0345|-118.6780|33.86,-118.68|160|150-285|0.6|9410840|46268,46221,46025|LOX/CAZ362|S|mid
Huntington Beach Pier|33.6550|-118.0050|33.60,-118.06|215|160-290|0.8|9410580|46253,46256,46222|SGX/CAZ552|S|mid
Oceanside Pier|33.1940|-117.3860|33.17,-117.46|240|180-310|0.75|9410230|46224,46275,46266|SGX/CAZ043|W|mid`,
};

// Cams: spot id | type | YouTube video id, Windy webcam id, image address or page address | owner | owner's page | what it shows | date checked
// Types: youtube (plays in the page), windy (plays in the page, needs WINDY_API_KEY), image (a still), link (opens the owner's site).
// Only list a cam after watching it. A spot with no line shows the nearest spot's cam, labeled with its distance.
const CAMS = `
ocean-beach-san-francisco|youtube|N3irgVz1MB0|Josh The Non Alcoholic|https://www.youtube.com/@JoshTheNonAlcoholic/live|Live video of Kelly's Cove, the north end of Ocean Beach|2026-12-25
cowells-santa-cruz|image|https://cmgp-coastcam.s3-us-west-2.amazonaws.com/cameras/dreaminn/latest/c1_snap.jpg|US Geological Survey|https://www.usgs.gov/media/webcams/santa-cruz-cowells-beach|Photo of Cowells and the wharf, every 30 minutes in daylight|2026-12-25
cowells-santa-cruz|image|https://cmgp-coastcam.s3-us-west-2.amazonaws.com/cameras/dreaminn/latest/c2_snap.jpg|US Geological Survey|https://www.usgs.gov/media/webcams/santa-cruz-cowells-beach|Photo from Cowells toward Steamer Lane, every 30 minutes in daylight|2026-12-25
malibu-surfrider|link||HDOnTap|https://hdontap.com/stream/190972/malibu-point-live-surf-cam/about|Live video of Malibu Point, on the owner's site only|2026-12-25
malibu-surfrider|youtube|E0TZTmTK-Ws|LA Times Studios|https://www.youtube.com/@LATimesStudios/streams|Live video of a Malibu beach about 1 mile east of Surfrider|2026-12-25
huntington-beach-pier|youtube|mhQjsLBfOoY|City of Huntington Beach|https://www.youtube.com/@cityofhb/streams|Live video from Huntington Beach Pier|2026-12-25
oceanside-pier|youtube|cvP_F-c2Upw|San Diego Web Cam|https://www.youtube.com/@SanDiegoWebCam/streams|Live video of Oceanside Pier and beach|2026-12-25
`;

// Wave models, by Open-Meteo name.
export const MODELS = [
  { id: 'ncep_gfswave016', name: 'NOAA', by: 'US, GFS Wave, 16 km' },
  { id: 'ecmwf_wam', name: 'ECMWF', by: 'Europe, WAM, 9 km' },
  { id: 'meteofrance_wave', name: 'Météo-France', by: 'France, MFWAM, 8 km' },
  { id: 'dwd_gwam', name: 'DWD', by: 'Germany, GWAM, 25 km' },
];
export const WINDS = [
  { id: 'gfs_seamless', name: 'NOAA wind', by: 'US, GFS and HRRR' },
  { id: 'ecmwf_ifs025', name: 'ECMWF wind', by: 'Europe, IFS' },
  { id: 'icon_seamless', name: 'DWD wind', by: 'Germany, ICON' },
];

export const slug = s => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const cams = CAMS.trim().split('\n').filter(Boolean).map(l => {
  const [spot, type, ref, owner, page, shows, checked] = l.split('|');
  return { spot, type, ref, owner, page, shows, checked };
});
export const REGIONS = Object.entries(LIST).map(([key, lines]) => {
  const [id, name, tz, area] = key.split('|');
  return { id, name, tz, area, spots: lines.trim().split('\n').map(l => {
    const [n, lat, lon, off, faces, window, exposure, tide, buoys, srf, side, best] = l.split('|'), sid = slug(n);
    return { id: sid, name: n, lat: +lat, lon: +lon, off: off.split(',').map(Number), faces: +faces, window: window.split('-').map(Number), exposure: +exposure,
      tide, buoys: buoys.split(','), office: srf.split('/')[0], zone: srf.split('/')[1], side, best, cams: cams.filter(c => c.spot === sid).map(({ spot, ...c }) => c) };
  }) };
});
