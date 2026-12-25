// Hard-coded surf spots. To add one, add a line here, and a cam line in CAMS below.
// name | lat | lon | offshore lat,lon for the wave models | faces (degrees, looking out to sea) | swell window from-to
//   | exposure (1 = open beach, lower = sheltered) | NOAA tide station | NDBC buoys, nearest first
//   | Weather Service office/surf forecast zone, plus /alert zone where it differs | best tide (any, low, mid, high)
const LIST = {
  'north|Northern California|America/Los_Angeles|California': `
South Beach, Crescent City|41.7380|-124.1560|41.66,-124.19|200|170-290|0.7|9419750|46027,46244|EKA/CAZ101|mid
Moonstone Beach, Trinidad|41.0290|-124.1120|41.00,-124.21|245|190-320|0.8|9419059|46244,46022,46027|EKA/CAZ103|mid
North Jetty, Humboldt|40.7700|-124.2250|40.80,-124.32|290|220-340|1|9418767|46244,46022|EKA/CAZ103|mid
Shelter Cove|40.0240|-124.0660|39.95,-124.08|190|170-300|0.6|9418024|46022,46014|EKA/CAZ104|mid
Point Arena|38.9145|-123.7110|38.90,-123.81|260|200-325|0.9|9416841|46014,46013|EKA/CAZ109|mid
Salmon Creek, Bodega Bay|38.3550|-123.0680|38.33,-123.17|255|190-325|1|9415625|46013,46214,46026|MTR/CAZ505|mid
Dillon Beach|38.2510|-122.9670|38.24,-123.07|265|210-320|0.8|9415625|46013,46214,46026|MTR/CAZ505|mid
Bolinas|37.9040|-122.6830|37.83,-122.67|170|160-290|0.45|9414958|46237,46026,46013|MTR/CAZ505|mid
Stinson Beach|37.8980|-122.6430|37.83,-122.69|210|170-290|0.6|9414958|46237,46026,46013|MTR/CAZ505|mid
Rodeo Beach, Marin|37.8310|-122.5380|37.78,-122.62|230|180-310|0.85|9414906|46237,46026,46013|MTR/CAZ505|mid`,
  'bay|San Francisco to Santa Cruz|America/Los_Angeles|California': `
Ocean Beach, San Francisco|37.7550|-122.5150|37.75,-122.62|265|180-330|1|9414275|46237,46026|MTR/CAZ509|mid
Pacifica Pier|37.6330|-122.4960|37.63,-122.60|265|190-325|0.9|9414275|46237,46026,46214|MTR/CAZ509|mid
Linda Mar, Pacifica|37.5965|-122.5035|37.62,-122.60|290|225-335|0.65|9414131|46237,46026,46042|MTR/CAZ509|mid
Montara|37.5470|-122.5150|37.53,-122.61|260|190-325|1|9414131|46237,46026,46042|MTR/CAZ509|mid
Mavericks|37.4920|-122.5010|37.46,-122.60|250|240-325|1.3|9414131|46237,46026,46042|MTR/CAZ509|low
Surfers Beach, Half Moon Bay|37.5025|-122.4720|37.43,-122.50|195|165-280|0.4|9414131|46237,46026,46042|MTR/CAZ509|mid
Waddell Creek|37.0940|-122.2780|37.05,-122.36|240|190-320|0.9|9413745|46042,46092,46236|MTR/CAZ509|mid
Scott Creek, Davenport|37.0400|-122.2310|36.99,-122.31|235|185-320|0.9|9413745|46042,46092,46236|MTR/CAZ509|low
Steamer Lane, Santa Cruz|36.9515|-122.0260|36.88,-121.98|155|160-315|0.65|9413745|46092,46236,46042|MTR/CAZ529|mid
Cowells, Santa Cruz|36.9615|-122.0245|36.90,-122.05|165|160-310|0.45|9413745|46236,46092,46042|MTR/CAZ529|low
Pleasure Point, Santa Cruz|36.9540|-121.9710|36.88,-121.95|170|160-310|0.55|9413745|46236,46092,46042|MTR/CAZ529|mid
Capitola|36.9710|-121.9520|36.89,-121.97|190|165-290|0.35|9413745|46236,46092,46042|MTR/CAZ529|low
Manresa Beach|36.9310|-121.8630|36.87,-121.93|225|185-290|0.75|9413745|46236,46092,46042|MTR/CAZ529|mid
Moss Landing|36.8080|-121.7900|36.81,-121.89|270|215-315|0.85|9413626|46236,46092,46042|MTR/CAZ530|mid`,
  'central|Monterey to Point Conception|America/Los_Angeles|California': `
Asilomar, Pacific Grove|36.6200|-121.9400|36.63,-122.04|280|215-335|0.95|9413375|46236,46092,46042|MTR/CAZ530|mid
Carmel Beach|36.5530|-121.9300|36.53,-122.02|250|200-300|0.7|9413375|46236,46092,46042|MTR/CAZ530|mid
Andrew Molera, Big Sur|36.2830|-121.8580|36.22,-121.92|220|170-300|0.7|9413375|46236,46092,46028|MTR/CAZ530|low
Sand Dollar Beach, Big Sur|35.9220|-121.4690|35.89,-121.56|250|190-315|0.8|9412802|46028|MTR/CAZ530|mid
Cayucos Pier|35.4490|-120.9070|35.38,-120.95|205|170-285|0.6|9412553|46215,46286,46011|LOX/CAZ340|mid
Morro Rock|35.3740|-120.8660|35.38,-120.96|275|220-320|0.9|9412110|46215,46286,46011|LOX/CAZ340|mid
Pismo Beach Pier|35.1390|-120.6430|35.12,-120.74|255|200-300|0.75|9412110|46286,46215,46011|LOX/CAZ340|mid
Jalama Beach|34.5110|-120.5020|34.47,-120.59|240|190-315|0.85|9411406|46054,46011,46053|LOX/CAZ349|mid`,
  'ventura|Santa Barbara and Ventura|America/Los_Angeles|California': `
Refugio|34.4620|-120.0700|34.38,-120.07|180|170-280|0.35|9411399|46053,46054,46251|LOX/CAZ349|low
Campus Point, Santa Barbara|34.4050|-119.8440|34.33,-119.84|175|170-285|0.4|9411340|46053,46054,46251|LOX/CAZ350|low
Leadbetter, Santa Barbara|34.4020|-119.7000|34.33,-119.67|165|165-285|0.35|9411340|46053,46251,46054|LOX/CAZ350|low
Rincon|34.3730|-119.4770|34.30,-119.52|205|170-295|0.5|9411340|46053,46251,46025|LOX/CAZ354|low
C Street, Ventura|34.2740|-119.3010|34.20,-119.35|210|175-295|0.55|9411189|46053,46025,46251|LOX/CAZ354|mid
Silver Strand, Oxnard|34.1530|-119.2210|34.10,-119.29|230|180-300|0.75|9411065|46025,46251,46053|LOX/CAZ354|mid
County Line|34.0520|-118.9600|33.98,-119.00|205|165-285|0.6|9411065|46025,46268,46221|LOX/CAZ354|mid`,
  'la|Los Angeles|America/Los_Angeles|California': `
Zuma Beach|34.0150|-118.8220|33.95,-118.88|215|170-280|0.7|9410840|46268,46221,46025|LOX/CAZ362|mid
Malibu Surfrider|34.0345|-118.6780|33.86,-118.68|160|150-285|0.6|9410840|46268,46221,46025|LOX/CAZ362|mid
Topanga|34.0380|-118.5830|33.96,-118.59|185|160-275|0.5|9410840|46268,46221,46256|LOX/CAZ362|low
Bay Street, Santa Monica|34.0040|-118.4920|33.96,-118.57|235|185-280|0.55|9410840|46268,46221,46256|LOX/CAZ364/CAZ366|mid
Venice Breakwater|33.9850|-118.4760|33.94,-118.55|235|185-285|0.6|9410840|46268,46221,46256|LOX/CAZ364/CAZ366|mid
El Porto|33.9020|-118.4220|33.87,-118.51|250|195-300|0.8|9410777|46268,46221,46256|LOX/CAZ364/CAZ366|mid
Manhattan Beach Pier|33.8840|-118.4130|33.85,-118.50|245|195-300|0.75|9410777|46221,46268,46256|LOX/CAZ364/CAZ366|mid
Hermosa Beach Pier|33.8620|-118.4020|33.83,-118.49|250|195-300|0.7|9410738|46221,46268,46256|LOX/CAZ364/CAZ366|mid
Redondo Breakwater|33.8500|-118.4010|33.85,-118.50|270|240-305|0.8|9410738|46221,46256,46268|LOX/CAZ364/CAZ366|mid
Torrance Beach|33.8140|-118.3920|33.82,-118.49|275|230-305|0.65|9410738|46256,46222,46221|LOX/CAZ364/CAZ366|mid`,
  'orange|Orange County|America/Los_Angeles|California': `
Seal Beach Pier|33.7370|-118.1070|33.67,-118.15|210|165-275|0.5|9410580|46256,46253,46222|SGX/CAZ552|mid
Bolsa Chica|33.6950|-118.0470|33.63,-118.11|220|165-285|0.7|9410580|46256,46253,46222|SGX/CAZ552|mid
Huntington Beach Pier|33.6550|-118.0050|33.60,-118.06|215|160-290|0.8|9410580|46253,46256,46222|SGX/CAZ552|mid
54th Street, Newport Beach|33.6240|-117.9410|33.55,-117.98|205|165-285|0.75|9410583|46253,46256,46285|SGX/CAZ552|mid
Blackies, Newport Beach|33.6090|-117.9310|33.55,-118.00|225|170-290|0.65|9410583|46253,46256,46285|SGX/CAZ552|mid
The Wedge, Newport Beach|33.5930|-117.8820|33.51,-117.90|190|150-240|1.1|9410580|46285,46253,46256|SGX/CAZ552|mid
Salt Creek, Dana Point|33.4760|-117.7230|33.42,-117.79|225|165-285|0.75|9410580|46285,46277,46275|SGX/CAZ552|mid
Doheny, Dana Point|33.4610|-117.6830|33.38,-117.71|195|160-260|0.45|9410580|46285,46277,46275|SGX/CAZ552|low
San Clemente Pier|33.4190|-117.6210|33.37,-117.69|230|170-290|0.7|9410580|46285,46277,46275|SGX/CAZ552|mid
T-Street, San Clemente|33.4150|-117.6170|33.36,-117.69|230|170-290|0.75|9410580|46285,46277,46275|SGX/CAZ552|mid
Lower Trestles|33.3820|-117.5890|33.32,-117.64|215|165-290|0.8|9410580|46277,46285,46275|SGX/CAZ043|mid
San Onofre|33.3720|-117.5670|33.31,-117.62|215|165-285|0.65|9410580|46277,46275,46285|SGX/CAZ043|low`,
  'sandiego|San Diego|America/Los_Angeles|California': `
Oceanside Pier|33.1940|-117.3860|33.17,-117.46|240|180-310|0.75|9410230|46224,46275,46266|SGX/CAZ043|mid
Tamarack, Carlsbad|33.1470|-117.3460|33.11,-117.43|245|180-305|0.7|9410230|46274,46224,46275|SGX/CAZ043|mid
Beacon's, Encinitas|33.0650|-117.3050|33.04,-117.40|255|185-310|0.7|9410230|46274,46266,46225|SGX/CAZ043|low
Swami's, Encinitas|33.0340|-117.2930|32.98,-117.36|225|180-305|0.75|9410230|46274,46266,46225|SGX/CAZ043|low
Cardiff Reef|33.0140|-117.2830|32.99,-117.37|250|185-305|0.7|9410230|46274,46266,46225|SGX/CAZ043|low
Del Mar|32.9590|-117.2690|32.95,-117.36|265|190-310|0.75|9410230|46266,46254,46225|SGX/CAZ043|mid
Black's Beach, La Jolla|32.8780|-117.2530|32.87,-117.35|265|190-315|0.95|9410230|46254,46266,46225|SGX/CAZ043|mid
La Jolla Shores|32.8570|-117.2570|32.88,-117.35|290|240-320|0.55|9410230|46254,46266,46225|SGX/CAZ043|mid
Windansea, La Jolla|32.8300|-117.2820|32.82,-117.38|265|190-310|0.8|9410230|46254,46266,46225|SGX/CAZ043|mid
Pacific Beach Pier, San Diego|32.7960|-117.2580|32.79,-117.35|265|185-310|0.75|9410230|46254,46266,46225|SGX/CAZ043|mid
Ocean Beach, San Diego|32.7490|-117.2530|32.76,-117.35|275|210-310|0.7|9410230|46254,46266,46258|SGX/CAZ043|mid
Sunset Cliffs, San Diego|32.7250|-117.2570|32.72,-117.35|265|185-310|0.8|9410230|46254,46258,46266|SGX/CAZ043|low
Coronado|32.6810|-117.1810|32.61,-117.22|205|165-280|0.5|9410230|46254,46232,46258|SGX/CAZ043|mid
Imperial Beach|32.5800|-117.1330|32.57,-117.23|265|185-300|0.75|9410120|46232,46254,46258|SGX/CAZ043|mid`,
};

// Cams: spot id | type | YouTube video id or channel:id (for owners who start a new stream each day), Windy webcam id, image address or page address | owner | owner's page | what it shows | date checked
// Types: youtube (plays in the page), windy (plays in the page, needs WINDY_API_KEY), image (a still), link (opens the owner's site).
// Only list a cam after watching it. A spot with no line shows the nearest spot's cam, labeled with its distance.
const CAMS = `
ocean-beach-san-francisco|youtube|channel:UCN-9g-8Tb-iD74qHtT-0nug|Josh The Non Alcoholic|https://www.youtube.com/@JoshTheNonAlcoholic/live|Live video of Kelly's Cove, the north end of Ocean Beach|2026-12-25
cowells-santa-cruz|image|https://cmgp-coastcam.s3-us-west-2.amazonaws.com/cameras/dreaminn/latest/c1_snap.jpg|US Geological Survey|https://www.usgs.gov/media/webcams/santa-cruz-cowells-beach|Photo of Cowells and the wharf, every 30 minutes in daylight|2026-12-25
cowells-santa-cruz|image|https://cmgp-coastcam.s3-us-west-2.amazonaws.com/cameras/dreaminn/latest/c2_snap.jpg|US Geological Survey|https://www.usgs.gov/media/webcams/santa-cruz-cowells-beach|Photo from Cowells toward Steamer Lane, every 30 minutes in daylight|2026-12-25
malibu-surfrider|link||HDOnTap|https://hdontap.com/stream/190972/malibu-point-live-surf-cam/about|Live video of Malibu Point, on the owner's site only|2026-12-25
malibu-surfrider|youtube|E0TZTmTK-Ws|LA Times Studios|https://www.youtube.com/@LATimesStudios/streams|Live video of a Malibu beach about 1 mile east of Surfrider|2026-12-25
huntington-beach-pier|youtube|mhQjsLBfOoY|City of Huntington Beach|https://www.youtube.com/@cityofhb/streams|Live video from Huntington Beach Pier|2026-12-25
oceanside-pier|youtube|cvP_F-c2Upw|San Diego Web Cam|https://www.youtube.com/@SanDiegoWebCam/streams|Live video of Oceanside Pier and beach|2026-12-25
pacifica-pier|youtube|4IxmhpXr8QI|Chamberlin Nature|https://www.youtube.com/@ChamberlinNature/streams|Live video of Pacifica Pier and Sharp Park Beach|2026-12-25
linda-mar-pacifica|youtube|TDcKozRHlKs|Linda Mar Beach Cam|https://www.youtube.com/@LindaMarBeachCam/streams|Live video of Linda Mar Beach|2026-12-25
salmon-creek-bodega-bay|youtube|_hb_VfeOVO4|Bodega Marine Laboratory|https://www.youtube.com/@BodegaMarineLab/streams|Nearby: live video of Horseshoe Cove, about 3 miles south|2026-12-25
campus-point-santa-barbara|youtube|9LPzrbyQ1dg|GRIT|https://www.youtube.com/@grit805/streams|Live video of Campus Point|2026-12-25
bay-street-santa-monica|youtube|v97JpT3ZA0w|explore.org|https://www.youtube.com/@ExploreBigSurfandBeaches/streams|Live video of Santa Monica Beach and Pier|2026-12-25
venice-breakwater|youtube|GBcHDAT_8H4|Venice Vive|https://www.youtube.com/@VeniceVive/streams|Live video of the surf and breakwater at Venice|2026-12-25
manhattan-beach-pier|youtube|tBEIYdw1HeM|The Surfers View|https://www.youtube.com/@TheSurfersView/streams|Live video of Manhattan Beach|2026-12-25
hermosa-beach-pier|youtube|IAWGJABOSoU|City of Hermosa Beach|https://www.youtube.com/@CityofHermosaBeach90254/streams|Live video of Hermosa Beach|2026-12-25
redondo-breakwater|youtube|TuVOKRP7IBA|City of Redondo Beach|https://www.youtube.com/@CityofRedondoBeachIT/streams|Nearby: live video south from Redondo Beach Pier|2026-12-25
torrance-beach|youtube|TuVOKRP7IBA|City of Redondo Beach|https://www.youtube.com/@CityofRedondoBeachIT/streams|Nearby: live video south from Redondo Beach Pier, toward Torrance|2026-12-25
beacon-s-encinitas|link||The Saylor Adventures|https://www.youtube.com/@The_Saylor_Adventures/streams|Daytime live video of Beacon's, on YouTube only|2026-12-25
del-mar|windy|1414089444|a Windy.com contributor|https://www.windy.com/webcams/1414089444|Recent images of Del Mar North Beach, half a mile north|2026-12-25
redondo-breakwater|windy|1481996596|a Windy.com contributor|https://www.windy.com/webcams/1481996596|Nearby: Topaz Jetty, about a mile south|2026-12-25
windansea-la-jolla|windy|1793909304|a Windy.com contributor|https://www.windy.com/webcams/1793909304|Nearby: the coast at Scripps Inn, a mile north|2026-12-25
rodeo-beach-marin|windy|1185292026|a Windy.com contributor|https://www.windy.com/webcams/1185292026|Nearby: Muir Beach, 3 miles northwest|2026-12-25
capitola|windy|1793912252|a Windy.com contributor|https://www.windy.com/webcams/1793912252|Nearby: Rio Del Mar Beach, 2.6 miles east|2026-12-25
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
    const [n, lat, lon, off, faces, window, exposure, tide, buoys, srf, best] = l.split('|'), sid = slug(n);
    return { id: sid, name: n, lat: +lat, lon: +lon, off: off.split(',').map(Number), faces: +faces, window: window.split('-').map(Number), exposure: +exposure,
      tide, buoys: buoys.split(','), office: srf.split('/')[0], zone: srf.split('/')[1], alertZone: srf.split('/')[2] || srf.split('/')[1], best, cams: cams.filter(c => c.spot === sid).map(({ spot, ...c }) => c) };
  }) };
});
