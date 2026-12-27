// Hard-coded surf spots. To add one, add a line here, and a cam line in CAMS below.
// Regions: id | name | time zone | heading on the Regions screen | hours between refreshes.
// name | lat | lon | offshore lat,lon for the wave models | faces (degrees, looking out to sea) | swell window from-to
//   | exposure (1 = open beach, lower = sheltered) | NOAA tide station | NDBC buoys, nearest first
//   | Weather Service office/surf forecast zone, plus /alert zone where it differs | best tide (any, low, mid, high)
const LIST = {
  'bay|San Francisco Bay Area|America/Los_Angeles|California|3': `
Bolinas|37.9040|-122.6830|37.83,-122.67|170|160-290|0.45|9414958|46237,46026,46013|MTR/CAZ505|mid
Drakes Beach, Point Reyes|38.0270|-122.9610|37.94,-122.90|150|130-290|0.45|9415020|46026,46013,46237|MTR/CAZ505|mid
Point Reyes South Beach|38.0406|-122.9951|38.07,-123.11|285|205-330|1|9415020|46026,46013,46237|MTR/CAZ505|mid
Stinson Beach|37.8980|-122.6430|37.83,-122.69|210|170-290|0.6|9414958|46237,46026,46013|MTR/CAZ505|mid
Muir Beach|37.8590|-122.5765|37.79,-122.63|215|175-280|0.55|9414958|46237,46026,46013|MTR/CAZ505|mid
Rodeo Beach, Marin|37.8310|-122.5380|37.78,-122.62|230|180-310|0.85|9414275|46237,46026,46013|MTR/CAZ505|mid
Fort Point|37.8106|-122.4775|37.83,-122.57|285|235-290|0.35|9414275|46237,46026,46013|MTR/CAZ509|mid
Kelly's Cove, Ocean Beach|37.7785|-122.5145|37.78,-122.62|270|190-315|0.85|9414275|46237,46026,46214|MTR/CAZ509|low
Lincoln to Judah, Ocean Beach|37.7625|-122.5120|37.76,-122.61|268|185-325|1|9414275|46237,46026,46214|MTR/CAZ509|mid
Noriega to Taraval, Ocean Beach|37.7480|-122.5095|37.74,-122.61|265|180-330|1.05|9414275|46237,46026,46214|MTR/CAZ509|mid
Sloat, Ocean Beach|37.7345|-122.5075|37.72,-122.61|263|180-330|1|9414275|46237,46026,46214|MTR/CAZ509|mid
Fort Funston|37.7140|-122.5040|37.70,-122.60|260|180-328|0.95|9414275|46237,46026,46214|MTR/CAZ509|mid
Thornton Beach, Daly City|37.6960|-122.4990|37.68,-122.62|260|185-326|0.95|9414275|46237,46026,46214|MTR/CAZ509|mid
Manor Beach, Pacifica|37.6480|-122.4935|37.64,-122.61|265|190-325|0.95|9414275|46237,46026,46214|MTR/CAZ509|mid
Pacifica Pier|37.6330|-122.4960|37.63,-122.60|265|190-325|0.9|9414275|46237,46026,46214|MTR/CAZ509|mid
Rockaway Beach, Pacifica|37.6095|-122.4980|37.62,-122.60|275|215-325|0.85|9414275|46237,46026,46042|MTR/CAZ509|mid
Linda Mar, Pacifica|37.5965|-122.5035|37.62,-122.60|290|225-335|0.65|9414131|46237,46026,46042|MTR/CAZ509|mid
Gray Whale Cove|37.5650|-122.5155|37.54,-122.61|250|195-310|0.8|9414131|46237,46026,46042|MTR/CAZ509|mid
Montara|37.5470|-122.5150|37.53,-122.61|260|190-325|1|9414131|46237,46026,46042|MTR/CAZ509|mid
Mavericks|37.4920|-122.5010|37.46,-122.60|250|225-325|1.3|9414131|46237,46026,46042|MTR/CAZ509|low
Surfers Beach, Half Moon Bay|37.5025|-122.4720|37.43,-122.50|195|165-280|0.4|9414131|46237,46026,46042|MTR/CAZ509|mid
Dunes Beach, Half Moon Bay|37.4850|-122.4530|37.44,-122.56|245|190-305|0.75|9414131|46237,46026,46042|MTR/CAZ509|mid
Half Moon Bay State Beach|37.4680|-122.4465|37.45,-122.54|255|195-315|0.85|9414131|46237,46026,46042|MTR/CAZ509|mid
Martins Beach|37.3750|-122.4085|37.37,-122.53|265|195-320|0.9|9414131|46237,46042,46026|MTR/CAZ509|mid
San Gregorio|37.3230|-122.4030|37.31,-122.50|260|190-320|0.95|9414131|46237,46042,46026|MTR/CAZ509|mid
Pomponio Beach|37.2930|-122.4070|37.28,-122.52|260|190-320|0.95|9414131|46042,46237,46026|MTR/CAZ509|mid
Pescadero|37.2640|-122.4130|37.25,-122.51|260|190-320|0.95|9414131|46042,46237,46026|MTR/CAZ509|mid
Gazos Creek|37.1650|-122.3620|37.12,-122.47|245|190-315|0.9|9414131|46042,46237,46026|MTR/CAZ509|mid`,
  'santacruz|Santa Cruz|America/Los_Angeles|California|6': `
Waddell Creek|37.0940|-122.2780|37.05,-122.36|240|190-320|0.9|9413745|46042,46092,46236|MTR/CAZ509|mid
Scott Creek, Davenport|37.0400|-122.2310|36.99,-122.31|235|185-320|0.9|9413745|46042,46092,46236|MTR/CAZ509|low
Davenport Landing|37.0255|-122.2170|36.96,-122.30|225|190-315|0.85|9413745|46042,46092,46236|MTR/CAZ509|mid
Four Mile Beach, Santa Cruz|36.9660|-122.1230|36.88,-122.17|205|175-310|0.75|9413745|46236,46092,46042|MTR/CAZ529|mid
26th Avenue, Santa Cruz|36.9572|-121.9825|36.86,-122.00|190|165-300|0.5|9413745|46236,46092,46042|MTR/CAZ529|mid
Steamer Lane, Santa Cruz|36.9515|-122.0260|36.88,-121.98|155|160-315|0.65|9413745|46092,46236,46042|MTR/CAZ529|mid
Cowells, Santa Cruz|36.9615|-122.0245|36.90,-122.05|165|160-310|0.45|9413745|46236,46092,46042|MTR/CAZ529|low
Pleasure Point, Santa Cruz|36.9540|-121.9710|36.88,-121.95|170|160-310|0.55|9413745|46236,46092,46042|MTR/CAZ529|mid
Capitola|36.9710|-121.9520|36.89,-121.97|190|165-290|0.35|9413745|46236,46092,46042|MTR/CAZ529|low
Natural Bridges, Santa Cruz|36.9495|-122.0585|36.85,-122.07|185|170-310|0.8|9413745|46092,46236,46042|MTR/CAZ529|mid
Manresa Beach|36.9310|-121.8630|36.87,-121.93|225|185-290|0.75|9413745|46236,46092,46042|MTR/CAZ529|mid
Sunset State Beach, Watsonville|36.8870|-121.8330|36.84,-121.94|240|200-300|0.85|9413745|46236,46092,46042|MTR/CAZ529|mid
Moss Landing|36.8080|-121.7900|36.81,-121.89|270|215-315|0.85|9413626|46236,46092,46042|MTR/CAZ530|mid
Marina State Beach|36.6980|-121.8100|36.71,-121.93|280|235-315|0.85|9413450|46236,46092,46042|MTR/CAZ530|mid`,
  'north|Northern California|America/Los_Angeles|California|6': `
South Beach, Crescent City|41.7380|-124.1560|41.66,-124.19|200|170-290|0.7|9419750|46027,46244|EKA/CAZ101|mid
Camel Rock, Trinidad|41.0480|-124.1290|40.99,-124.23|235|190-315|0.8|9419059|46244,46022,46027|EKA/CAZ103|mid
Moonstone Beach, Trinidad|41.0290|-124.1120|41.00,-124.21|245|190-320|0.8|9419059|46244,46022,46027|EKA/CAZ103|mid
North Jetty, Humboldt|40.7700|-124.2250|40.80,-124.32|290|220-340|1|9418767|46244,46022|EKA/CAZ103|mid
Shelter Cove|40.0240|-124.0660|39.95,-124.08|190|170-300|0.6|9418024|46022,46014|EKA/CAZ104|mid
Virgin Creek, Fort Bragg|39.4720|-123.8050|39.48,-123.93|275|205-330|0.9|9417426|46014,46013,46022|EKA/CAZ109|mid
Big River, Mendocino|39.3020|-123.7930|39.29,-123.91|260|215-300|0.55|TWC0777|46014,46013,46214|EKA/CAZ109|mid
Point Arena|38.9145|-123.7110|38.90,-123.81|260|200-325|0.9|9416841|46014,46013|EKA/CAZ109|mid
Salmon Creek, Bodega Bay|38.3550|-123.0680|38.33,-123.17|255|190-325|1|9415625|46013,46214,46026|MTR/CAZ505|mid
Doran Beach, Bodega Bay|38.3130|-123.0380|38.22,-123.05|185|160-280|0.35|9415625|46013,46214,46026|MTR/CAZ505|mid
Dillon Beach|38.2510|-122.9670|38.24,-123.07|265|210-320|0.8|9415625|46013,46214,46026|MTR/CAZ505|mid`,
  'central|Monterey to Point Conception|America/Los_Angeles|California|6': `
Asilomar, Pacific Grove|36.6200|-121.9400|36.63,-122.04|280|215-335|0.95|9413375|46236,46092,46042|MTR/CAZ530|mid
Carmel Beach|36.5530|-121.9300|36.53,-122.02|250|200-300|0.7|9413375|46236,46092,46042|MTR/CAZ530|mid
Andrew Molera, Big Sur|36.2830|-121.8580|36.22,-121.92|220|170-300|0.7|9413375|46236,46092,46028|MTR/CAZ530|low
Sand Dollar Beach, Big Sur|35.9220|-121.4690|35.89,-121.56|250|190-315|0.8|9412802|46028|MTR/CAZ530|mid
Moonstone Beach, Cambria|35.5680|-121.1110|35.51,-121.21|235|190-315|0.8|9412553|46215,46286,46011|LOX/CAZ340|mid
Cayucos Pier|35.4490|-120.9070|35.38,-120.95|205|170-305|0.6|9412553|46215,46286,46011|LOX/CAZ340|mid
Morro Rock|35.3740|-120.8660|35.38,-120.96|275|220-320|0.9|9412110|46215,46286,46011|LOX/CAZ340|mid
Hazard Canyon, Los Osos|35.2890|-120.8840|35.31,-121.00|280|215-325|1|9412110|46215,46286,46011|LOX/CAZ340|mid
Pismo Beach Pier|35.1390|-120.6430|35.12,-120.74|255|200-300|0.75|9412110|46286,46215,46011|LOX/CAZ340|mid
Surf Beach, Lompoc|34.6830|-120.6060|34.69,-120.72|275|215-325|0.95|TWC0473|46054,46011,46053|LOX/CAZ346|mid
Jalama Beach|34.5110|-120.5020|34.47,-120.59|240|190-315|0.85|9411406|46054,46011,46053|LOX/CAZ349|mid`,
  'ventura|Santa Barbara and Ventura|America/Los_Angeles|California|6': `
Refugio|34.4620|-120.0700|34.38,-120.07|180|170-295|0.35|9411399|46053,46054,46251|LOX/CAZ349|low
El Capitan|34.4580|-120.0220|34.36,-120.03|185|170-295|0.4|9411399|46053,46054,46251|LOX/CAZ349|low
Sands Beach, Isla Vista|34.4080|-119.8800|34.33,-119.95|215|175-295|0.5|9411340|46053,46054,46251|LOX/CAZ350|mid
Campus Point, Santa Barbara|34.4050|-119.8440|34.33,-119.84|175|170-295|0.4|9411340|46053,46054,46251|LOX/CAZ350|low
Leadbetter, Santa Barbara|34.4020|-119.7000|34.33,-119.67|165|165-295|0.35|9411340|46053,46251,46054|LOX/CAZ350|low
Carpinteria Beach|34.3920|-119.5230|34.31,-119.57|205|165-290|0.4|9411270|46053,46251,46025|LOX/CAZ350|mid
Rincon|34.3730|-119.4770|34.30,-119.52|205|170-295|0.5|9411340|46053,46251,46025|LOX/CAZ354|low
Mondos Beach, Ventura|34.3220|-119.3750|34.24,-119.42|205|180-290|0.4|9411270|46053,46025,46251|LOX/CAZ354|low
Emma Wood, Ventura|34.2870|-119.3280|34.21,-119.39|215|175-295|0.6|9411189|46053,46025,46251|LOX/CAZ354|mid
C Street, Ventura|34.2740|-119.3010|34.20,-119.35|210|175-295|0.55|9411189|46053,46025,46251|LOX/CAZ354|mid
Silver Strand, Oxnard|34.1530|-119.2210|34.10,-119.29|230|180-300|0.75|9411065|46025,46251,46053|LOX/CAZ354|mid
County Line|34.0520|-118.9600|33.98,-119.00|205|165-300|0.6|9411065|46025,46268,46221|LOX/CAZ354|mid`,
  'la|Los Angeles|America/Los_Angeles|California|6': `
Leo Carrillo|34.0440|-118.9370|33.95,-118.96|190|160-290|0.65|9410840|46268,46221,46025|LOX/CAZ362|mid
Sunset Point, Pacific Palisades|34.0370|-118.5560|33.95,-118.60|200|165-290|0.5|9410840|46268,46221,46256|LOX/CAZ362|low
Zuma Beach|34.0150|-118.8220|33.95,-118.88|215|170-295|0.7|9410840|46268,46221,46025|LOX/CAZ362|mid
Malibu Surfrider|34.0345|-118.6780|33.86,-118.68|160|150-285|0.6|9410840|46268,46221,46025|LOX/CAZ362|mid
Topanga|34.0380|-118.5830|33.96,-118.59|185|160-290|0.5|9410840|46268,46221,46256|LOX/CAZ362|low
Bay Street, Santa Monica|34.0040|-118.4920|33.96,-118.57|235|185-295|0.55|9410840|46268,46221,46256|LOX/CAZ364/CAZ366|mid
Venice Breakwater|33.9850|-118.4760|33.94,-118.55|235|185-295|0.6|9410840|46268,46221,46256|LOX/CAZ364/CAZ366|mid
Dockweiler Beach|33.9300|-118.4370|33.90,-118.54|250|190-298|0.75|9410777|46268,46221,46256|LOX/CAZ364/CAZ366|mid
El Porto|33.9020|-118.4220|33.87,-118.51|250|195-300|0.8|9410777|46268,46221,46256|LOX/CAZ364/CAZ366|mid
Manhattan Beach Pier|33.8840|-118.4130|33.85,-118.50|245|195-300|0.75|9410777|46221,46268,46256|LOX/CAZ364/CAZ366|mid
Hermosa Beach Pier|33.8620|-118.4020|33.83,-118.49|250|195-300|0.7|9410738|46221,46268,46256|LOX/CAZ364/CAZ366|mid
Redondo Breakwater|33.8500|-118.4010|33.85,-118.50|270|240-305|0.8|9410738|46221,46256,46268|LOX/CAZ364/CAZ366|mid
Torrance Beach|33.8140|-118.3920|33.82,-118.49|275|230-305|0.65|9410738|46256,46222,46221|LOX/CAZ364/CAZ366|mid`,
  'orange|Orange County|America/Los_Angeles|California|6': `
Seal Beach Pier|33.7370|-118.1070|33.67,-118.15|210|165-290|0.5|9410580|46256,46253,46222|SGX/CAZ552|mid
Bolsa Chica|33.6950|-118.0470|33.63,-118.11|220|165-300|0.7|9410580|46256,46253,46222|SGX/CAZ552|mid
Goldenwest, Huntington Beach|33.6660|-118.0190|33.59,-118.09|220|163-295|0.8|9410580|46253,46256,46222|SGX/CAZ552|mid
Huntington Beach Pier|33.6550|-118.0050|33.60,-118.06|215|160-290|0.8|9410580|46253,46256,46222|SGX/CAZ552|mid
River Jetties, Newport Beach|33.6290|-117.9580|33.55,-118.02|210|165-300|0.8|9410583|46253,46256,46285|SGX/CAZ552|mid
54th Street, Newport Beach|33.6240|-117.9410|33.55,-117.98|205|165-300|0.75|9410583|46253,46256,46285|SGX/CAZ552|mid
Blackies, Newport Beach|33.6090|-117.9310|33.55,-118.00|225|170-300|0.65|9410583|46253,46256,46285|SGX/CAZ552|mid
The Wedge, Newport Beach|33.5930|-117.8820|33.51,-117.90|190|150-240|1.1|9410580|46285,46253,46256|SGX/CAZ552|mid
Corona del Mar|33.5930|-117.8760|33.50,-117.92|200|160-270|0.45|9410580|46285,46253,46256|SGX/CAZ552|mid
Brooks Street, Laguna Beach|33.5330|-117.7790|33.47,-117.87|230|165-300|0.75|9410580|46285,46277,46275|SGX/CAZ552|mid
Salt Creek, Dana Point|33.4760|-117.7230|33.42,-117.79|225|165-300|0.75|9410580|46285,46277,46275|SGX/CAZ552|mid
Strands, Dana Point|33.4670|-117.7190|33.41,-117.81|235|170-300|0.7|9410580|46285,46277,46275|SGX/CAZ552|mid
Doheny, Dana Point|33.4610|-117.6830|33.38,-117.71|195|160-260|0.45|9410580|46285,46277,46275|SGX/CAZ552|low
San Clemente Pier|33.4190|-117.6210|33.37,-117.69|230|170-300|0.7|9410580|46285,46277,46275|SGX/CAZ552|mid
T-Street, San Clemente|33.4150|-117.6170|33.36,-117.69|230|170-300|0.75|9410580|46285,46277,46275|SGX/CAZ552|mid
Lower Trestles|33.3820|-117.5890|33.32,-117.64|215|165-300|0.8|9410580|46277,46285,46275|SGX/CAZ043|mid
San Onofre|33.3720|-117.5670|33.31,-117.62|215|165-300|0.65|9410580|46277,46275,46285|SGX/CAZ043|low`,
  'sandiego|San Diego|America/Los_Angeles|California|6': `
Oceanside Harbor|33.2070|-117.3950|33.15,-117.49|235|180-305|0.8|9410230|46224,46275,46266|SGX/CAZ043|mid
Oceanside Pier|33.1940|-117.3860|33.17,-117.46|240|180-310|0.75|9410230|46224,46275,46266|SGX/CAZ043|mid
Tamarack, Carlsbad|33.1470|-117.3460|33.11,-117.43|245|180-305|0.7|9410230|46274,46224,46275|SGX/CAZ043|mid
Ponto, Carlsbad|33.0880|-117.3140|33.06,-117.42|250|185-308|0.75|9410230|46274,46266,46225|SGX/CAZ043|mid
Beacon's, Encinitas|33.0650|-117.3050|33.04,-117.40|255|185-310|0.7|9410230|46274,46266,46225|SGX/CAZ043|low
Moonlight Beach, Encinitas|33.0475|-117.2980|33.02,-117.41|255|185-310|0.7|9410230|46274,46266,46225|SGX/CAZ043|mid
Swami's, Encinitas|33.0340|-117.2930|32.98,-117.36|225|180-305|0.75|9410230|46274,46266,46225|SGX/CAZ043|low
Cardiff Reef|33.0140|-117.2830|32.99,-117.37|250|185-305|0.7|9410230|46274,46266,46225|SGX/CAZ043|low
Seaside Reef, Solana Beach|33.0020|-117.2790|32.98,-117.39|255|185-308|0.75|9410230|46274,46266,46225|SGX/CAZ043|low
Del Mar|32.9590|-117.2690|32.95,-117.36|265|190-310|0.75|9410230|46266,46254,46225|SGX/CAZ043|mid
Black's Beach, La Jolla|32.8780|-117.2530|32.87,-117.35|265|190-315|0.95|9410230|46254,46266,46225|SGX/CAZ043|mid
Scripps Pier, La Jolla|32.8660|-117.2550|32.88,-117.37|280|215-318|0.8|9410230|46254,46266,46225|SGX/CAZ043|mid
La Jolla Shores|32.8570|-117.2570|32.88,-117.35|290|240-320|0.55|9410230|46254,46266,46225|SGX/CAZ043|mid
Windansea, La Jolla|32.8300|-117.2820|32.82,-117.38|265|190-310|0.8|9410230|46254,46266,46225|SGX/CAZ043|mid
Tourmaline, Pacific Beach|32.8050|-117.2630|32.76,-117.37|245|190-300|0.6|9410230|46254,46266,46225|SGX/CAZ043|mid
Pacific Beach Pier, San Diego|32.7960|-117.2580|32.79,-117.35|265|185-310|0.75|9410230|46254,46266,46225|SGX/CAZ043|mid
Mission Beach, San Diego|32.7710|-117.2530|32.77,-117.37|268|185-310|0.8|9410230|46254,46266,46258|SGX/CAZ043|mid
Ocean Beach, San Diego|32.7490|-117.2530|32.76,-117.35|275|210-310|0.7|9410230|46254,46266,46258|SGX/CAZ043|mid
Sunset Cliffs, San Diego|32.7250|-117.2570|32.72,-117.35|265|185-310|0.8|9410230|46254,46258,46266|SGX/CAZ043|low
Coronado|32.6810|-117.1810|32.61,-117.22|205|165-295|0.5|9410230|46254,46232,46258|SGX/CAZ043|mid
Imperial Beach|32.5800|-117.1330|32.57,-117.23|265|185-300|0.75|9410120|46232,46254,46258|SGX/CAZ043|mid`,
  'pnw|Oregon and Washington|America/Los_Angeles|Other US coasts|72': `
Hobuck Beach, Neah Bay|48.3350|-124.6650|48.30,-124.80|250|215-305|0.8|9442861|46119,46267,46041|SEW/WAZ330|mid
La Push, First Beach|47.9050|-124.6390|47.87,-124.74|240|200-310|0.7|9442396|46119,46041,46267|SEW/WAZ330|mid
Kalaloch Beach|47.6050|-124.3750|47.58,-124.51|255|195-325|0.9|9442396|46041,46119,46099|SEW/WAZ330|mid
Ocean Shores|46.9699|-124.1695|46.97,-124.31|268|200-330|0.9|9441102|46211,46099,46041|SEW/WAZ331|mid
Westport Jetty|46.9050|-124.1290|46.90,-124.25|265|200-315|0.9|9441102|46211,46099,46041|SEW/WAZ331|mid
Long Beach, Washington|46.3530|-124.0640|46.35,-124.18|270|200-330|0.9|9440581|46243,46029,46248|PQR/WAZ201|mid
Seaside Cove|45.9830|-123.9320|46.00,-124.04|285|215-335|0.85|9439023|46243,46029,46248|PQR/ORZ101|mid
Cannon Beach|45.8900|-123.9660|45.89,-124.08|270|200-330|0.9|9437908|46243,46029,46248|PQR/ORZ101|mid
Short Sands|45.7600|-123.9670|45.77,-124.08|275|210-325|0.65|9437908|46243,46029,46248|PQR/ORZ102|mid
Oceanside, Oregon|45.4600|-123.9710|45.44,-124.10|258|205-325|0.85|9437540|46243,46029,46248|PQR/ORZ102|mid
Pacific City|45.2170|-123.9760|45.21,-124.09|265|200-320|0.85|9437540|46097,46050|PQR/ORZ102|mid
Lincoln City|44.9700|-124.0190|44.98,-124.15|275|200-335|0.9|9435385|46097,46050,46029|PQR/ORZ103|mid
Otter Rock|44.7440|-124.0640|44.67,-124.11|205|180-290|0.6|9435385|46097,46050|PQR/ORZ103|mid
Agate Beach, Newport|44.6680|-124.0620|44.67,-124.17|270|200-330|0.9|9435385|46097,46050|PQR/ORZ103|mid
South Jetty, Florence|44.0130|-124.1380|44.02,-124.25|275|200-335|0.95|9434132|46229,46097,46050|PQR/ORZ103|mid
Winchester Bay|43.6608|-124.2094|43.68,-124.34|280|205-335|0.9|9433445|46229,46128,46097|MFR/ORZ021|mid
Bastendorff Beach, Coos Bay|43.3410|-124.3530|43.39,-124.44|310|225-345|0.8|9432780|46128,46229,46015|MFR/ORZ021|mid
Bandon South Jetty|43.1190|-124.4310|43.14,-124.56|280|205-330|0.9|9432373|46128,46015,46229|MFR/ORZ021|mid
Battle Rock, Port Orford|42.7390|-124.4920|42.66,-124.50|185|160-250|0.6|9431647|46015,46128|MFR/ORZ021|mid
Gold Beach|42.4140|-124.4260|42.41,-124.55|270|195-320|0.85|9431011|46015,46027,46128|MFR/ORZ022|mid
Brookings, Sporthaven Beach|42.0430|-124.2680|41.97,-124.34|215|175-280|0.7|9430104|46027,46015,46244|MFR/ORZ022|mid`,
  'hawaii|Hawaii|Pacific/Honolulu|Other US coasts|72': `
Pipeline, Oahu|21.6650|-158.0540|21.73,-158.11|320|270-20|1.1|1612668|51201,51212,51211|HFO/HIZ007|any
Rocky Point, Oahu|21.6720|-158.0500|21.74,-158.12|315|270-25|1|1612668|51201,51212,51211|HFO/HIZ007|any
Sunset Beach, Oahu|21.6790|-158.0430|21.74,-158.10|320|270-40|1.1|1612668|51201,51212,51211|HFO/HIZ007|any
Waimea Bay, Oahu|21.6420|-158.0670|21.68,-158.14|300|285-20|1|1612668|51201,51212,51211|HFO/HIZ007|any
Laniakea, Oahu|21.6217|-158.0875|21.69,-158.16|315|280-20|0.9|1612668|51201,51212,51211|HFO/HIZ007|any
Haleiwa, Oahu|21.5970|-158.1090|21.65,-158.17|310|270-360|0.8|1612668|51201,51212,51211|HFO/HIZ007|any
Makaha, Oahu|21.4770|-158.2230|21.46,-158.31|260|190-345|0.7|1612482|51212,51201,51211|HFO/HIZ006|any
Waikiki, Oahu|21.2740|-157.8280|21.20,-157.86|205|130-240|0.7|1612340|51211,51202,51212|HFO/HIZ033|any
Ala Moana Bowls, Oahu|21.2860|-157.8490|21.21,-157.89|205|140-240|0.8|1612340|51211,51202,51212|HFO/HIZ033|any
Diamond Head, Oahu|21.2530|-157.8060|21.17,-157.81|180|110-240|0.8|1612340|51211,51202,51212|HFO/HIZ033|any
Sandy Beach, Oahu|21.2840|-157.6730|21.22,-157.62|140|60-210|0.8|1612376|51202,51211,51212|HFO/HIZ032|any
Makapuu, Oahu|21.3130|-157.6610|21.37,-157.58|55|10-115|0.8|1612376|51202,51211,51212|HFO/HIZ009|any
Hanalei Bay, Kauai|22.2130|-159.4980|22.29,-159.51|350|290-40|0.8|1611683|51201|HFO/HIZ029|any
Poipu, Kauai|21.8730|-159.4550|21.79,-159.47|190|120-250|0.75|1611400|51201|HFO/HIZ031|any
Kealia Beach, Kauai|22.0990|-159.3050|22.08,-159.20|100|10-160|0.8|1611400|51201|HFO/HIZ030|any
Pakala, Kauai|21.9351|-159.6517|21.85,-159.69|205|150-250|0.75|1611401|51201|HFO/HIZ003|any
Honolua Bay, Maui|21.0150|-156.6390|21.08,-156.68|330|290-40|0.75|TPT2799|51wh0|HFO/HIZ017|any
Hookipa, Maui|20.9350|-156.3570|21.01,-156.35|5|295-70|0.9|1615680|51wh0|HFO/HIZ045|any
Lahaina, Maui|20.8700|-156.6800|20.81,-156.74|225|160-240|0.5|TPT2799|51202|HFO/HIZ018|any
Hamoa Beach, Maui|20.7210|-155.9890|20.69,-155.89|110|40-170|0.7|1615395|51wh0,51202|HFO/HIZ048|any
Banyans, Kona|19.6140|-155.9820|19.61,-156.07|265|190-325|0.6|1617846||HFO/HIZ023|any
Honolii, Hilo|19.7570|-155.0900|19.79,-155.01|65|350-120|0.7|1617760||HFO/HIZ053|any
Pohoiki, Big Island|19.4590|-154.8430|19.40,-154.77|130|50-190|0.8|1617760||HFO/HIZ052|any`,
  'newengland|New England|America/New_York|Other US coasts|72': `
Popham Beach, Maine|43.7350|-69.7960|43.64,-69.76|165|90-215|0.7|8417177|44007,44030,44073|GYX/MEZ025|mid
Higgins Beach, Maine|43.5600|-70.2740|43.49,-70.23|155|80-200|0.7|8418031|44007,44030,44073|GYX/MEZ024|mid
Old Orchard Beach, Maine|43.5140|-70.3730|43.47,-70.26|120|60-160|0.65|8418557|44007,44030,44073|GYX/MEZ023|mid
Ogunquit, Maine|43.2490|-70.5940|43.24,-70.49|100|45-165|0.8|8419399|44030,44073,44007|GYX/MEZ023|mid
York Long Sands, Maine|43.1720|-70.6140|43.14,-70.48|110|45-165|0.75|8419399|44030,44073,44007|GYX/MEZ023|mid
Jenness Beach, New Hampshire|42.9860|-70.7610|42.96,-70.64|105|40-160|0.8|8429489|44073,44030,44029|GYX/NHZ014|mid
Hampton Beach, New Hampshire|42.9070|-70.8100|42.91,-70.70|90|35-150|0.8|8429489|44073,44030,44029|GYX/NHZ014|mid
Salisbury Beach, Massachusetts|42.8400|-70.8160|42.84,-70.69|90|35-150|0.75|8429489|44073,44030,44029|BOX/MAZ007|mid
Good Harbor Beach, Gloucester|42.6190|-70.6280|42.56,-70.53|130|70-180|0.65|8441841|44029,44013,44098|BOX/MAZ007|mid
Nantasket Beach, Massachusetts|42.2750|-70.8570|42.31,-70.76|60|20-110|0.7|8444775|44013,44029,44090|BOX/MAZ019|low
Marconi Beach, Cape Cod|41.8910|-69.9620|41.92,-69.84|75|10-170|0.9|8447435|44090,44020,44013|BOX/MAZ022|mid
Coast Guard Beach, Cape Cod|41.8430|-69.9470|41.86,-69.84|80|10-180|0.9|8447435|44090,44020,44013|BOX/MAZ022|mid
Nauset Beach, Cape Cod|41.7900|-69.9340|41.79,-69.81|90|15-180|0.9|8447435|44090,44020,44013|BOX/MAZ022|mid
Second Beach, Middletown|41.4870|-71.2590|41.39,-71.26|180|110-215|0.7|8451351|44085,44097,44020|BOX/RIZ007|mid
Narragansett Town Beach|41.4320|-71.4530|41.39,-71.36|120|90-215|0.7|8454658|44085,44097|BOX/RIZ006|mid
Ruggles, Newport|41.4700|-71.2970|41.42,-71.22|130|90-225|0.85|8452660|44085,44097,44020|BOX/RIZ007|mid
Matunuck, Rhode Island|41.3740|-71.5430|41.29,-71.54|180|110-245|0.75|8454658|44085,44097|BOX/RIZ006|mid
Misquamicut, Rhode Island|41.3220|-71.8040|41.23,-71.78|170|110-215|0.6|8458022|44085,44097|BOX/RIZ006|mid`,
  'midatlantic|New York to Virginia|America/New_York|Other US coasts|72': `
Ditch Plains, Montauk|41.0380|-71.9180|40.96,-71.89|165|90-215|0.8|8510560|44097,44085|OKX/NYZ081|mid
Ponquogue, Hampton Bays|40.8420|-72.5000|40.75,-72.46|160|85-210|0.85|8512354|44025,44065,44097|OKX/NYZ081|mid
Robert Moses, Fire Island|40.6220|-73.2700|40.53,-73.25|170|95-215|0.85|8516385|44025,44065,44091|OKX/NYZ080|mid
Long Beach, New York|40.5830|-73.6600|40.50,-73.66|180|105-215|0.8|8516385|44065,44025,44091|OKX/NYZ179|mid
Rockaway Beach, New York|40.5820|-73.8150|40.51,-73.79|165|105-205|0.75|8516881|44065,44025,44091|OKX/NYZ178|mid
Asbury Park, New Jersey|40.2220|-73.9970|40.22,-73.89|95|50-160|0.8|8532337|44065,44091,44025|PHI/NJZ014|mid
Belmar, New Jersey|40.1790|-74.0120|40.16,-73.89|100|50-162|0.8|8532337|44065,44091,44025|PHI/NJZ014|mid
Manasquan Inlet, New Jersey|40.1020|-74.0320|40.09,-73.93|100|50-165|0.85|8532591|44065,44091,44025|PHI/NJZ014|mid
Seaside Heights, New Jersey|39.9430|-74.0680|39.93,-73.95|98|45-170|0.85|8532591|44065,44091,44025|PHI/NJZ026|mid
Long Beach Island, New Jersey|39.6400|-74.1740|39.60,-74.07|120|50-185|0.85|8534720|44091,44065,44025|PHI/NJZ026|mid
Atlantic City, New Jersey|39.3560|-74.4200|39.28,-74.34|140|65-190|0.75|8534720|44091,44009,44084|PHI/NJZ025|mid
Ocean City, New Jersey|39.2700|-74.5670|39.21,-74.49|135|65-190|0.8|8534720|44091,44009,44084|PHI/NJZ024|mid
Cape May, New Jersey|38.9300|-74.9150|38.86,-74.88|160|80-200|0.6|8535962|44084,44009|PHI/NJZ024|mid
Indian River Inlet, Delaware|38.6120|-75.0600|38.61,-74.96|90|40-160|0.85|8558690|44084,44009|PHI/DEZ004|mid
Ocean City, Maryland|38.3260|-75.0830|38.31,-74.98|105|45-170|0.85|8570280|44084,44009|AKQ/MDZ025|mid
Assateague Island, Maryland|38.2380|-75.1370|38.21,-75.02|110|45-175|0.85|8570280|44084,44009|AKQ/MDZ025|mid
Virginia Beach|36.8300|-75.9670|36.84,-75.87|85|35-150|0.7|8639168|44099,44087,44100|AKQ/VAZ098|mid`,
  'southeast|Carolinas and Georgia|America/New_York|Other US coasts|72': `
Corolla, Outer Banks|36.3760|-75.8230|36.41,-75.71|70|20-145|0.9|8651370|44056,44100,44086|AKQ/NCZ102|mid
Kitty Hawk, Outer Banks|36.0640|-75.6900|36.10,-75.60|65|20-140|0.9|8651605|44056,44100,44086|MHX/NCZ203|mid
Nags Head, Outer Banks|35.9080|-75.5970|35.95,-75.49|65|20-145|0.95|8652226|44056,44100,44086|MHX/NCZ203|mid
S-Turns, Rodanthe|35.6010|-75.4610|35.61,-75.36|85|25-155|1|8652678|44095,41120,44086|MHX/NCZ205|mid
Hatteras Lighthouse|35.2520|-75.5200|35.24,-75.42|100|30-165|1|TEC2789|41120,41025,44095|MHX/NCZ205|mid
Atlantic Beach, North Carolina|34.6960|-76.7390|34.60,-76.74|180|115-225|0.65|8656499|41159,41037,41110|MHX/NCZ195|mid
Surf City, North Carolina|34.4260|-77.5450|34.35,-77.47|140|70-200|0.8|8657419|41110,41038,41037|ILM/NCZ106|mid
Wrightsville Beach|34.2080|-77.7950|34.16,-77.72|125|60-185|0.75|8658163|41110,41038,41037|ILM/NCZ108|mid
Carolina Beach, North Carolina|34.0330|-77.8900|34.00,-77.78|110|55-175|0.75|8658559|41110,41038,41037|ILM/NCZ108|mid
Myrtle Beach, South Carolina|33.6866|-78.8824|33.61,-78.82|145|75-195|0.6|8661070|41108,41038,41110|ILM/SCZ054|mid
Pawleys Island, South Carolina|33.4300|-79.1180|33.38,-79.02|120|65-185|0.65|8662006|41065,41029,41108|ILM/SCZ056|mid
Isle of Palms, South Carolina|32.7850|-79.7860|32.70,-79.73|150|75-190|0.6|8665494|41076,41066,41029|CHS/SCZ150|mid
Folly Beach, South Carolina|32.6650|-79.9150|32.60,-79.86|145|70-190|0.6|8665530|41076,41066,41029|CHS/SCZ150|mid
Tybee Island, Georgia|31.9950|-80.8440|31.99,-80.75|95|50-160|0.45|8670892|41067,41033,41008|CHS/GAZ219|high`,
  'florida|Florida Atlantic coast|America/New_York|Other US coasts|72': `
Fernandina Beach|30.6700|-81.4320|30.67,-81.32|90|30-150|0.7|8720291|41112,41117,41008|JAX/FLZ124|mid
Jacksonville Beach Pier|30.2940|-81.3890|30.29,-81.30|90|30-150|0.75|8720291|41117,41112|JAX/FLZ125|mid
Ponte Vedra Beach|30.2390|-81.3790|30.25,-81.27|82|28-150|0.75|8720291|41117,41112|JAX/FLZ233|mid
St. Augustine Beach|29.8570|-81.2650|29.88,-81.18|75|25-145|0.75|8720587|41117,41069,41070|JAX/FLZ333|mid
Flagler Beach Pier|29.4800|-81.1270|29.52,-81.03|68|22-145|0.8|8720954|41069,41070,41117|JAX/FLZ138|mid
Ormond Beach|29.2880|-81.0360|29.33,-80.94|65|20-142|0.75|8720954|41069,41070,41117|MLB/FLZ141|mid
Daytona Beach Pier|29.2260|-81.0060|29.27,-80.91|62|18-140|0.75|8721120|41069,41070,41113|MLB/FLZ141|mid
New Smyrna Beach Inlet|29.0680|-80.9050|29.11,-80.83|60|15-140|0.8|8721147|41069,41070,41113|MLB/FLZ141|mid
Cocoa Beach Pier|28.3680|-80.6000|28.37,-80.51|85|25-140|0.7|8721649|41113,41009,41068|MLB/FLZ747|mid
Satellite Beach|28.1760|-80.5890|28.19,-80.48|80|22-138|0.75|8721804|41113,41009,41068|MLB/FLZ747|mid
Sebastian Inlet|27.8600|-80.4450|27.89,-80.36|65|15-130|0.9|8721994|41068,41114,41113|MLB/FLZ747|mid
Vero Beach|27.6500|-80.3550|27.69,-80.26|68|15-130|0.75|8722105|41114,41068,41113|MLB/FLZ154|mid
Fort Pierce Inlet|27.4750|-80.2900|27.50,-80.19|75|10-120|0.75|8722212|41114,41068,41113|MLB/FLZ159|mid
Stuart Rocks, Hutchinson Island|27.2010|-80.1650|27.25,-80.07|60|5-120|0.75|8722366|41114,41068,41122|MLB/FLZ164|mid
Jupiter|26.9430|-80.0700|26.96,-79.98|75|0-130|0.7|8722495|41114,41068|MFL/FLZ168|mid
Reef Road, Palm Beach|26.7750|-80.0330|26.77,-79.94|90|355-75|0.8|8722588|41122,41114,41068|MFL/FLZ168|mid
Deerfield Beach Pier|26.3170|-80.0740|26.31,-79.97|95|5-120|0.6|8722588|41122,41114,41068|MFL/FLZ172|mid
South Beach, Miami|25.7750|-80.1290|25.77,-80.04|95|20-140|0.45|8723080|41122|MFL/FLZ173|any`,
  'gulf|Gulf Coast|America/Chicago|Other US coasts|72': `
South Padre Island, Texas|26.0750|-97.1560|26.08,-97.07|85|40-165|0.8|8779749|42044|BRO/TXZ455|any
Bob Hall Pier, Corpus Christi|27.5810|-97.2170|27.55,-97.14|115|60-170|0.8|8775870|42044|CRP/TXZ443|any
Port Aransas, Texas|27.8240|-97.0500|27.77,-96.98|130|70-180|0.8|8775270||CRP/TXZ443|any
Matagorda Beach, Texas|28.6000|-95.9730|28.52,-95.92|150|85-205|0.75|8772471|42043,42035|HGX/TXZ436|any
Surfside, Texas|28.9440|-95.2850|28.88,-95.23|145|90-200|0.7|8772471|42043,42035|HGX/TXZ437|any
Galveston, Texas|29.2650|-94.8240|29.20,-94.78|150|90-200|0.6|8771510|42043,42035|HGX/TXZ438|any
Holly Beach, Louisiana|29.7700|-93.4600|29.68,-93.46|180|120-235|0.45|8768094|42035,42043|LCH/LAZ073|any
Grand Isle, Louisiana|29.2241|-90.0074|29.15,-89.94|145|90-215|0.6|8761724|42354,42357|LIX/LAZ093|any
Orange Beach, Alabama|30.2690|-87.5785|30.18,-87.56|170|105-235|0.75|8730667|42012,42357,42354|MOB/ALZ266|any
Pensacola Beach, Florida|30.3310|-87.1410|30.25,-87.12|170|110-235|0.8|8729807|42012|MOB/FLZ202|any
Navarre Beach, Florida|30.3790|-86.8650|30.28,-86.86|175|110-240|0.8|8729678|42012,42357,42354|MOB/FLZ204|any
Destin, Florida|30.3820|-86.4970|30.29,-86.51|185|115-245|0.75|8729511|42012,42357,42027|MOB/FLZ206|any
Panama City Beach, Florida|30.2130|-85.8780|30.15,-85.93|215|140-260|0.7|8729210|42027|TAE/FLZ112|any`,
  'puertorico|Puerto Rico|America/Puerto_Rico|Other US coasts|72': `
Marias, Rincon|18.3591|-67.2721|18.38,-67.37|285|255-15|0.9|9759412|41115,41121|SJU/PRZ010|any
Tres Palmas, Rincon|18.3470|-67.2650|18.31,-67.36|245|235-350|0.85|9759412|41115,41121|SJU/PRZ010|any
Wilderness, Aguadilla|18.4830|-67.1700|18.54,-67.25|305|270-30|1|9759412|41115,41121|SJU/PRZ008|any
Jobos Beach, Isabela|18.5140|-67.0760|18.61,-67.08|0|295-65|0.9|9759412|41115,41121|SJU/PRZ008|any
La Pared, Luquillo|18.3849|-65.7196|18.47,-65.69|20|320-80|0.7|9753766|41121,41115|SJU/PRZ002|any`,
};

// Cams: spot id | type | YouTube video id or channel:id (for owners who start a new stream each day), Windy webcam id, image address or page address | owner | owner's page | what it shows | date checked
// Types: youtube (plays in the page), windy (plays in the page, needs WINDY_API_KEY), image (a still), link (opens the owner's site).
// Only list a cam after watching it. A spot with no line shows the nearest spot's cam, labeled with its distance.
const CAMS = `
kelly-s-cove-ocean-beach|youtube|channel:UCN-9g-8Tb-iD74qHtT-0nug|Josh The Non Alcoholic|https://www.youtube.com/@JoshTheNonAlcoholic/live|Live video of Kelly's Cove, the north end of Ocean Beach|2026-12-25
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
muir-beach|windy|1185292026|a Windy.com contributor|https://www.windy.com/webcams/1185292026|Recent images of Muir Beach|2026-12-25
rodeo-beach-marin|windy|1185292026|a Windy.com contributor|https://www.windy.com/webcams/1185292026|Nearby: Muir Beach, 3 miles northwest|2026-12-25
capitola|windy|1793912252|a Windy.com contributor|https://www.windy.com/webcams/1793912252|Nearby: Rio Del Mar Beach, 2.6 miles east|2026-12-25
pipeline-oahu|youtube|Fp7l8XASb9Y|Explore Big Surf, Beaches and Sunsets|https://www.youtube.com/@ExploreBigSurfandBeaches/streams|Live video of Banzai Pipeline|2026-12-25
waikiki-oahu|youtube|YN_hKunSIg0|Ozolio Live|https://www.youtube.com/@ozolio_live/streams|Live video of Waikiki Beach|2026-12-25
diamond-head-oahu|youtube|XXVhs4XkLm0|ElksLodge616 Live|https://www.youtube.com/@ElksLodge616Live/streams|Nearby: live surf video from the Elks Lodge at the Diamond Head end of Waikiki|2026-12-25
poipu-kauai|youtube|tuj4OvU6UZI|Ozolio Plus|https://www.youtube.com/@ozolio_plus/streams|Live video of Poipu Beach|2026-12-25
honolua-bay-maui|youtube|fwX04Gsb8W4|Ozolio Live|https://www.youtube.com/@ozolio_live/streams|Nearby: live video of Napili, a few miles south|2026-12-25
lahaina-maui|youtube|HuYWHvFWais|Ozolio Plus|https://www.youtube.com/@ozolio_plus/streams|Nearby: live video of Kaanapali Beach, a few miles north|2026-12-25
honolii-hilo|youtube|kiShobiWq7g|Hilo Bay Live|https://www.youtube.com/@HiloBayLive/streams|Nearby: live video of Hilo Bay|2026-12-25
hampton-beach-new-hampshire|youtube|jZEvrGZ_8y0|Hampton Beach - Official|https://www.youtube.com/@HamptonNHBeach/streams|Live video of Hampton Beach|2026-12-25
ogunquit-maine|youtube|catvjIWNrZg|Boston and Maine Live|https://www.youtube.com/@BostonAndMaineLive/streams|Nearby: live video of York Harbor Beach, about 8 miles south|2026-12-25
higgins-beach-maine|youtube|HSQpqIWLViI|Abellona Inn Maine|https://www.youtube.com/@AbellonaInnMaine/streams|Nearby: live video of Old Orchard Beach, about 6 miles southwest|2026-12-25
ditch-plains-montauk|youtube|jE1_s-QzUfc|Hamptons Beach Cams|https://www.youtube.com/@HamptonsBeaches/streams|Nearby: live video of Atlantic Avenue Beach in Amagansett, about 12 miles west|2026-12-25
ocean-city-new-jersey|youtube|4eLCgmZ0qB4|Jim Ginn|https://www.youtube.com/@ocbeachli/streams|Live video of 30th Street Beach|2026-12-25
cape-may-new-jersey|youtube|gV2Lj_a-IoQ|Jim Ginn|https://www.youtube.com/@ocbeachli/streams|Live video of the Cove, Cape May|2026-12-25
ocean-city-maryland|youtube|zGima24vRHM|Comfort Inn Boardwalk|https://www.youtube.com/@comfortinnboardwalk/streams|Live video of the Ocean City oceanfront|2026-12-25
kitty-hawk-outer-banks|youtube|nqzBqUyaWiM|Sunnyside Up Weather|https://www.youtube.com/@SunnysideUpWeather/streams|Nearby: live video of Nags Head, south along the same coast|2026-12-25
wrightsville-beach|youtube|itXoEFJZtD0|Johnnie Mercers Fishing Pier Official Channel|https://www.youtube.com/@johnniemercersfishingpier/streams|Live video from Johnnie Mercers Fishing Pier|2026-12-25
st-augustine-beach|youtube|H2q_DJc33kg|SurfStationCam|https://www.youtube.com/@SurfStationCam/streams|Live video of St. Augustine Beach|2026-12-25
new-smyrna-beach-inlet|youtube|550p9smwjPM|Volusia Beaches|https://www.youtube.com/@VolusiaBeaches/streams|Live video of New Smyrna Beach|2026-12-25
south-padre-island-texas|youtube|0FaRaPPTS8M|South Padre Surf Company|https://www.youtube.com/@spadrevideo/streams|Live video of the surf at Isla Blanca Beach Park|2026-12-25
bob-hall-pier-corpus-christi|youtube|eCtC2L-8B98|Packery Surf Cam - Corpus Christi Surf Cam|https://www.youtube.com/@packerysurfcam/streams|Nearby: live surf video from Packery Channel|2026-12-25
galveston-texas|youtube|HkHhXsWci7Q|ABC13 Houston|https://www.youtube.com/@ABC13Houston/streams|Live video of the beach at Galveston|2026-12-25
pensacola-beach-florida|youtube|Gmsn2Js2V4Q|Santa Rosa Island Authority|https://www.youtube.com/@SantaRosaIslandAuthority/streams|Live video of Pensacola Beach|2026-12-25
panama-city-beach-florida|youtube|0pLm61T8qCU|Beach TV - Panama City Beach|https://www.youtube.com/@BeachTVPanamaCityBeach/streams|Live video from Pineapple Willy's pier|2026-12-25
`;

// Optional notes shown on a spot's page: spot id | text.
const NOTES = `
kelly-s-cove-ocean-beach|The north end of the beach, below the Cliff House. Point Lobos blocks some northwest swell and wind, so it is often a little smaller and cleaner than the rest. The current along the rocks can be strong.
lincoln-to-judah-ocean-beach|Open beach break south of Golden Gate Park. Fully exposed, with shifting sandbars and a hard paddle out once the surf is overhead.
noriega-to-taraval-ocean-beach|The middle of the beach, open to every swell from south to northwest. Often among the biggest surf on the beach, with powerful sets and strong currents.
sloat-ocean-beach|The south end of the beach, near the zoo. Fully exposed, and the sandbars here change often. The shore is eroding, with rubble in places at high tide.
fort-funston|Below the bluffs south of Ocean Beach. Fewer people, a long walk down, and the same open swell.
fort-point|A left under the Golden Gate Bridge that needs a big west swell to wrap in. Rocks and very strong tidal currents, so it is for experts only.
linda-mar-pacifica|The most sheltered beach in Pacifica and a common place to learn. The south end is smaller.
rockaway-beach-pacifica|A small cove between headlands with a steep, heavy shorebreak at high tide.
pacifica-pier|Open beach break beside the pier. Usually bigger than Linda Mar on the same day.
montara|Steep, powerful beach break with strong currents. Often much bigger than it looks from the road.
mavericks|A big-wave reef half a mile offshore that only breaks on large winter swell. Experts only. The model cannot see the reef, so real waves are far bigger than the number here on big days.
surfers-beach-half-moon-bay|Beside the harbor wall, which blocks most northwest swell. Small and gentle when other beaches are too big.
half-moon-bay-state-beach|Long open beach break with a steep shorebreak and strong currents.
stinson-beach|A wide, gentle beach sheltered from northwest swell. Smaller than Ocean Beach on most days.
bolinas|Long, slow waves near the lagoon mouth. Sheltered from most northwest swell, and good for longboards and learning.
pipeline-oahu|A powerful wave breaking over a shallow reef, with a crowded and skilled lineup. Experts only.
waimea-bay-oahu|A big-wave spot in winter with a dangerous shorebreak. Experts only when there is surf.
sandy-beach-oahu|A hard shorebreak in very shallow water, known for neck and back injuries. Experts only.
the-wedge-newport-beach|Waves bounce off the jetty into a steep, heavy shorebreak known for injuries. Experts only.
rodeo-beach-marin|Steep pebble beach in the Marin Headlands with a strong shorebreak. Exposed to west swell.
`;

// Wave models, by Open-Meteo name.
export const MODELS = [
  { id: 'ncep_gfswave016', weight: 0.15, name: 'NOAA', by: 'US, GFS Wave, 16 km' },
  { id: 'ecmwf_wam', weight: 0.35, name: 'ECMWF', by: 'Europe, WAM, 9 km' },
  { id: 'meteofrance_wave', weight: 0.35, name: 'Météo-France', by: 'France, MFWAM, 8 km' },
  { id: 'dwd_gwam', weight: 0.15, name: 'DWD', by: 'Germany, GWAM, 25 km' },
];
export const WINDS = [
  { id: 'gfs_seamless', weight: 0.5, name: 'NOAA wind', by: 'US, GFS and HRRR' },
  { id: 'ecmwf_ifs025', weight: 0.3, name: 'ECMWF wind', by: 'Europe, IFS' },
  { id: 'icon_seamless', weight: 0.2, name: 'DWD wind', by: 'Germany, ICON' },
];

export const slug = s => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const cams = CAMS.trim().split('\n').filter(Boolean).map(l => {
  const [spot, type, ref, owner, page, shows, checked] = l.split('|');
  return { spot, type, ref, owner, page, shows, checked };
});
const notes = Object.fromEntries(NOTES.trim().split('\n').map(l => l.split('|')));
export const REGIONS = Object.entries(LIST).map(([key, lines]) => {
  const [id, name, tz, area, every] = key.split('|');
  return { id, name, tz, area, every: +every, spots: lines.trim().split('\n').map(l => {
    const [n, lat, lon, off, faces, window, exposure, tide, buoys, srf, best] = l.split('|'), sid = slug(n);
    return { id: sid, name: n, lat: +lat, lon: +lon, off: off.split(',').map(Number), faces: +faces, window: window.split('-').map(Number), exposure: +exposure,
      tide, buoys: buoys.split(',').filter(Boolean), office: srf.split('/')[0], zone: srf.split('/')[1], alertZone: srf.split('/')[2] || srf.split('/')[1], best, note: notes[sid] || null, cams: cams.filter(c => c.spot === sid).map(({ spot, ...c }) => c) };
  }) };
});
