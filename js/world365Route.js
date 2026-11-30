// PAX TERRA · 365-Day Year-Round All-Nations Peace Itinerary & 7-Day Weekly Forecast Engine
// Starts Day 1 (Jan 1) in Rovaniemi, Finland -> Visits ALL World Regions & Countries -> Ends Day 365 (Dec 31) in Rovaniemi, Year after Year!

import { GLOBAL_WAYPOINTS } from './routeData.js';

// Additional ~156 World Nations & Capitals woven geographically between our 39 Hero Cathedrals, Rainbow Bridges & Oceans
// so all world countries are represented across the 365-Day Eternal Peace Calendar!
const ADDITIONAL_WORLD_COUNTRIES = [
  // Nordic & Baltic Neighbors (Jan)
  ['Sweden · Stockholm', 'Sverige · God Jul!', 59.3293, 18.0686, 'se', 'sv-SE', 'God jul och fred på jorden!'],
  ['Denmark · Copenhagen', 'Danmark · Glædelig Jul!', 55.6761, 12.5683, 'dk', 'da-DK', 'Glædelig jul og fred i verden!'],
  ['Estonia · Tallinn', 'Eesti · Häid Jõule!', 59.4370, 24.7536, 'ee', 'et-EE', 'Häid jõule ja rahu maailmale!'],
  ['Latvia · Riga', 'Latvija · Priecīgus Ziemassvētkus!', 56.9496, 24.1052, 'lv', 'lv-LV', 'Priecīgus Ziemassvētkus!'],
  ['Lithuania · Vilnius', 'Lietuva · Linksmų Kalėdų!', 54.6872, 25.2797, 'lt', 'lt-LT', 'Linksmų Kalėdų ir taikos!'],
  // Oceania & Pacific Islands (Jan–Feb)
  ['Fiji · Suva', 'Viti · Ni sa bula & Merry Christmas!', -18.1416, 178.4419, 'fj', 'en-US', 'Merry Christmas Fiji and peace across the Pacific!'],
  ['Samoa · Apia', 'Sāmoa · Manuia le Kerisimasi!', -13.8333, -171.7667, 'ws', 'en-NZ', 'Manuia le Kerisimasi Samoa!'],
  ['Tonga · Nukuʻalofa', 'Tonga · Kilisimasi Fiefia!', -21.1393, -175.2049, 'to', 'en-NZ', 'Kilisimasi Fiefia Tonga!'],
  ['Papua New Guinea · Port Moresby', 'Papua Niugini · Meri Krismas!', -9.4438, 147.1803, 'pg', 'en-AU', 'Merry Christmas Papua New Guinea!'],
  ['Solomon Islands · Honiara', 'Solomon Islands · Peace to the Islands', -9.4456, 159.9729, 'sb', 'en-AU', 'Merry Christmas Solomon Islands!'],
  ['Vanuatu · Port Vila', 'Vanuatu · Joyeux Noël!', -17.7333, 168.3273, 'vu', 'fr-FR', 'Joyeux Noël Vanuatu!'],
  ['Palau · Ngerulmud', 'Belau · Ungil Kurismas!', 7.5004, 134.6243, 'pw', 'en-US', 'Merry Christmas Palau and ocean sanctuary peace!'],
  // East & Southeast Asia (Feb–Apr)
  ['Mongolia · Ulaanbaatar', 'Монгол Улс · Зул сарын мэнд!', 47.8864, 106.9057, 'mn', 'en-US', 'Merry Christmas Mongolia and peace across the steppes!'],
  ['Taiwan · Kaohsiung & Tainan', '台灣 · 高雄愛河與台南古都', 22.6273, 120.3014, 'tw', 'zh-TW', '南台灣的朋友聖誕快樂！祈願台灣風調雨順、四海平安！'],
  ['Taiwan · Hualien & Taitung', '台灣 · 花蓮太魯閣與台東太平洋岸', 23.9872, 121.6015, 'tw', 'zh-TW', '東台灣太平洋岸的朋友聖誕快樂！願鯨豚與海洋永遠寧靜和平！'],
  ['Vietnam · Hanoi & Ho Chi Minh City', 'Việt Nam · Giáng Sinh An Lành!', 21.0285, 105.8542, 'vn', 'vi-VN', 'Chúc Mừng Giáng Sinh An Lành và Hòa Bình!'],
  ['Laos · Vientiane', 'ປະເທດລາວ · ສຸກສັນວັນຄຣິດສະມາດ', 17.9757, 102.6331, 'la', 'en-US', 'Merry Christmas Laos and peace along the Mekong!'],
  ['Cambodia · Phnom Penh & Angkor', 'កម្ពុជា · រីករាយថ្ងៃបុណ្យណូអែល', 11.5564, 104.9282, 'kh', 'en-US', 'Merry Christmas Cambodia and lasting peace!'],
  ['Malaysia · Kuala Lumpur', 'Malaysia · Selamat Hari Krismas!', 3.1390, 101.6869, 'my', 'ms-MY', 'Selamat Hari Krismas Malaysia!'],
  ['Brunei · Bandar Seri Begawan', 'Brunei Darussalam · Peace & Goodwill', 4.9031, 114.9398, 'bn', 'en-SG', 'Season’s blessings of peace to Brunei!'],
  ['Indonesia · Jakarta & Bali', 'Indonesia · Selamat Hari Natal!', -6.2088, 106.8456, 'id', 'id-ID', 'Selamat Hari Natal Indonesia! Damai di bumi dan laut.'],
  ['Timor-Leste · Dili', 'Timor-Leste · Boas Festas!', -8.5569, 125.5603, 'tl', 'pt-PT', 'Feliz Natal Timor-Leste e paz no mundo!'],
  // South & Central Asia (Apr–May)
  ['Bangladesh · Dhaka', 'বাংলাদেশ · শুভ বড়দিন!', 23.8103, 90.4125, 'bd', 'bn-IN', 'শুভ বড়দিন! বিশ্বে শান্তি বিরাজ করুক।'],
  ['Bhutan · Thimphu', 'འབྲུག་ཡུལ་ · Peace & Gross National Happiness', 27.4728, 89.6393, 'bt', 'en-IN', 'Merry Christmas Bhutan, land of peace and happiness!'],
  ['Nepal · Kathmandu & Himalayas', 'नेपाल · मेरी क्रिसमस!', 27.7172, 85.3240, 'np', 'hi-IN', 'मेरी क्रिसमस नेपाल! हिमालय से महासागर तक शांति हो।'],
  ['Sri Lanka · Colombo', 'ශ්‍රී ලංකාව · සුභ නත්තලක් වේවා!', 6.9271, 79.8612, 'lk', 'en-IN', 'Merry Christmas Sri Lanka and peace to the Indian Ocean!'],
  ['Maldives · Malé Coral Sanctuary', 'ދިވެހިރާއްޖެ · Coral Atoll Ocean Peace', 4.1755, 73.5093, 'mv', 'en-GB', 'Peace and protection to every coral reef of the Maldives!'],
  ['Pakistan · Islamabad & Lahore', 'پاکستان · کرسمس مبارک', 33.6844, 73.0479, 'pk', 'ur-PK', 'Merry Christmas and peace across Pakistan!'],
  ['Kazakhstan · Astana', 'Қазақстан · Рождество құтты болсын!', 51.1694, 71.4491, 'kz', 'ru-RU', 'С Рождеством Казахстан! Мира и добра!'],
  ['Uzbekistan · Samarkand & Tashkent', 'Oʻzbekiston · Tinchlik va Ezgulik!', 41.2995, 69.2401, 'uz', 'en-US', 'Blessings of Silk Road harmony and peace to Uzbekistan!'],
  ['Kyrgyzstan · Bishkek', 'Кыргызстан · Тынчтык болсун!', 42.8746, 74.5698, 'kg', 'ru-RU', 'Мира и счастья Кыргызстану!'],
  // Middle East & Caucasus (May–Jun)
  ['Oman · Muscat', 'سلطنة عُمان · سلام ومحبة', 23.5880, 58.3829, 'om', 'ar-AE', 'سلام ومحبة لسلطنة عمان ولجميع البحار!'],
  ['Qatar · Doha', 'قطر · سلام للعالم', 25.2854, 51.5310, 'qa', 'ar-AE', 'نتمنى السلام والوئام للعالم أجمع!'],
  ['Kuwait · Kuwait City', 'الكويت · سلام وأمان', 29.3759, 47.9774, 'kw', 'ar-AE', 'سلام وأمان للكويت وللعالم!'],
  ['Saudi Arabia · Riyadh & Red Sea', 'المملكة العربية السعودية · سلام للعالم', 24.7136, 46.6753, 'sa', 'ar-SA', 'سلام ووئام يعم الأرض والبحر الأحمر!'],
  ['Jordan · Petra & Amman', 'الأردن · عيد ميلاد مجيد وسلام', 31.9454, 35.9284, 'jo', 'ar-JO', 'عيد ميلاد مجيد للأردن! سلام على الأرض.'],
  ['Lebanon · Beirut Cedars', 'لبنان · ميلاد مجيد وسلام للبنان', 33.8938, 35.5018, 'lb', 'ar-LB', 'ميلاد مجيد! نصلي من أجل السلام والازدهار في لبنان.'],
  ['Armenia · Yerevan & Etchmiadzin', 'Հայաստան · Շնորհավոր Սուրբ Ծնունդ!', 40.1792, 44.4991, 'am', 'en-US', 'Merry Christmas Armenia, home of ancient cathedrals and peace!'],
  ['Georgia · Tbilisi Sameba Cathedral', 'საქართველო · გილოცავთ შობას!', 41.7151, 44.8271, 'ge', 'en-US', 'Merry Christmas Georgia and peace across the Caucasus!'],
  ['Azerbaijan · Baku', 'Azərbaycan · Dünyaya Sülh!', 40.4093, 49.8671, 'az', 'tr-TR', 'Dünyaya barış ve huzur dileriz!'],
  // Africa Across All Regions (Jun–Jul)
  ['Ethiopia · Lalibela Rock-Hewn Churches', 'ኢትዮጵያ · መልካም ገና!', 9.0320, 38.7469, 'et', 'en-US', 'Melkam Genna Ethiopia! Peace from the rock churches of Lalibela!'],
  ['Tanzania · Zanzibar & Kilimanjaro', 'Tanzania · Krismasi Njema!', -6.7924, 39.2083, 'tz', 'sw-KE', 'Krismasi Njema Tanzania na amani duniani!'],
  ['Uganda · Kampala', 'Uganda · Sekukkulu Ennungi!', 0.3476, 32.5825, 'ug', 'en-GB', 'Merry Christmas Uganda, Pearl of Africa!'],
  ['Rwanda · Kigali', 'Rwanda · Noheli Nziza n’Amahoro!', -1.9441, 30.0619, 'rw', 'fr-FR', 'Noheli Nziza et paix durable au Rwanda!'],
  ['Madagascar · Antananarivo', 'Madagasikara · Tratry ny Krismasy!', -18.8792, 47.5079, 'mg', 'fr-FR', 'Joyeux Noël Madagascar et paix à l’océan Indien!'],
  ['Mauritius · Port Louis', 'Maurice · Joyeux Noël!', -20.1609, 57.5012, 'mu', 'fr-FR', 'Joyeux Noël Île Maurice!'],
  ['Seychelles · Victoria Marine Park', 'Sesel ·Ocean Sanctuary Peace!', -4.6191, 55.4513, 'sc', 'en-GB', 'Merry Christmas Seychelles, jewel of ocean conservation!'],
  ['Mozambique · Maputo', 'Moçambique · Feliz Natal!', -25.9692, 32.5732, 'mz', 'pt-PT', 'Feliz Natal Moçambique e paz!'],
  ['Zambia & Zimbabwe · Victoria Falls', 'Zambia & Zimbabwe · Merry Christmas!', -17.9243, 25.8572, 'zm', 'en-ZA', 'Merry Christmas and peace across Southern Africa!'],
  ['Botswana · Gaborone & Okavango', 'Botswana · Keresemose o o Monandi!', -24.6282, 25.9231, 'bw', 'en-ZA', 'Merry Christmas Botswana and peace to all wildlife!'],
  ['Namibia · Windhoek & Skeleton Coast', 'Namibia · Merry Christmas!', -22.5609, 17.0658, 'na', 'en-ZA', 'Merry Christmas Namibia!'],
  ['Angola · Luanda', 'Angola · Feliz Natal e Paz!', -8.8390, 13.2894, 'ao', 'pt-PT', 'Feliz Natal Angola!'],
  ['DR Congo · Kinshasa Peace Stop', 'RD Congo · Joyeux Noël et Paix!', -4.4419, 15.2663, 'cd', 'fr-FR', 'Joyeux Noël! Nous prions pour la paix en République Démocratique du Congo.'],
  ['Nigeria · Lagos & Abuja', 'Nigeria · Merry Christmas!', 6.5244, 3.3792, 'ng', 'en-NG', 'Merry Christmas Nigeria! Wishing joy and peace to every family!'],
  ['Ghana · Accra', 'Ghana · Afehyia Pa!', 5.6037, -0.1870, 'gh', 'en-GB', 'Afehyia Pa and Merry Christmas Ghana!'],
  ['Côte d’Ivoire · Abidjan & Yamoussoukro Basilica', 'Côte d’Ivoire · Joyeux Noël!', 5.3600, -4.0083, 'ci', 'fr-FR', 'Joyeux Noël Côte d’Ivoire depuis la Basilique de la Paix!'],
  ['Senegal · Dakar', 'Sénégal · Joyeux Noël et Paix!', 14.7167, -17.4677, 'sn', 'fr-FR', 'Joyeux Noël Sénégal, terre de Teranga et de paix!'],
  ['Morocco · Casablanca & Marrakech', 'المغرب · سلام ومحبة للعالم', 33.5731, -7.5898, 'ma', 'ar-MA', 'سلام ومحبة من المغرب إلى العالم أجمع!'],
  ['Tunisia · Tunis', 'تونس · سلام على الأرض', 36.8065, 10.1815, 'tn', 'ar-TN', 'نتمنى السلام والسكينة لتونس والبحر المتوسط!'],
  ['Algeria · Algiers', 'الجزائر · سلام ووئام', 36.7538, 3.0588, 'dz', 'ar-DZ', 'سلام ووئام للجزائر وللعالم!'],
  // Europe Full Tour (Aug–Oct)
  ['Cyprus · Nicosia Peace Line', 'Κύπρος · Καλά Χριστούγεννα!', 35.1856, 33.3823, 'cy', 'el-GR', 'Καλά Χριστούγεννα Κύπρος και ειρήνη!'],
  ['Bulgaria · Sofia Alexander Nevsky Cathedral', 'България · Весела Коледа!', 42.6977, 23.3219, 'bg', 'ru-RU', 'Весела Коледа България и мир на Земята!'],
  ['Romania · Bucharest & Transylvania', 'România · Crăciun Fericit!', 44.4268, 26.1025, 'ro', 'ro-RO', 'Crăciun fericit România și pace în lume!'],
  ['Serbia · Belgrade St. Sava Cathedral', 'Србија · Срећан Божић!', 44.7981, 20.4686, 'rs', 'en-GB', 'Merry Christmas Serbia from Saint Sava Cathedral!'],
  ['Croatia · Zagreb & Dubrovnik', 'Hrvatska · Sretan Božić!', 45.8150, 15.9819, 'hr', 'hr-HR', 'Sretan Božić Hrvatska i mir na moru!'],
  ['Slovenia · Ljubljana & Lake Bled', 'Slovenija · Vesel Božič!', 46.0569, 14.5058, 'si', 'en-GB', 'Vesel Božič Slovenia!'],
  ['Hungary · Budapest St. Stephen’s Basilica', 'Magyarország · Boldog Karácsonyt!', 47.5008, 19.0540, 'hu', 'hu-HU', 'Boldog karácsonyt Magyarország és békét a világnak!'],
  ['Slovakia · Bratislava', 'Slovensko · Veselé Vianoce!', 48.1486, 17.1077, 'sk', 'sk-SK', 'Veselé Vianoce Slovensko!'],
  ['Poland · Kraków & Warsaw', 'Polska · Wesołych Świąt!', 50.0647, 19.9450, 'pl', 'pl-PL', 'Wesołych Świąt Bożego Narodzenia i pokoju na świecie!'],
  ['Switzerland · Zurich, Geneva & Alps', 'Schweiz · Suisse · Frohe Weihnachten!', 46.9480, 7.4474, 'ch', 'de-CH', 'Frohe Weihnachten und Joyeux Noël in der Schweiz!'],
  ['Netherlands · Amsterdam', 'Nederland · Vrolijk Kerstfeest!', 52.3676, 4.9041, 'nl', 'nl-NL', 'Vrolijk kerstfeest Nederland en vrede op aarde!'],
  ['Belgium · Brussels & Bruges', 'België · Belgique · Joyeux Noël!', 50.8503, 4.3517, 'be', 'fr-BE', 'Joyeux Noël et Vrolijk Kerstfeest Belgique!'],
  ['Luxembourg · Luxembourg City', 'Lëtzebuerg · Schéi Chrëschtdeeg!', 49.6116, 6.1319, 'lu', 'fr-FR', 'Joyeux Noël Luxembourg!'],
  ['Monaco · Monte Carlo Mediterranean Sanctuary', 'Monaco · Joyeux Noël!', 43.7384, 7.4246, 'mc', 'fr-FR', 'Joyeux Noël Monaco et protection des océans!'],
  ['Portugal · Lisbon & Porto', 'Portugal · Feliz Natal e Paz!', 38.7223, -9.1393, 'pt', 'pt-PT', 'Feliz Natal Portugal e paz em todos os mares!'],
  ['Ireland · Dublin St. Patrick’s Cathedral', 'Éire · Nollaig Shona Duit!', 53.3395, -6.2715, 'ie', 'en-IE', 'Nollaig Shona and Happy Christmas Ireland!'],
  // Americas & Caribbean Full Tour (Oct–Dec)
  ['Greenland · Nuuk Aurora Coast', 'Kalaallit Nunaat · Juullimi Pilluarit!', 64.1814, -51.6941, 'gl', 'da-DK', 'Juullimi Pilluarit Greenland beneath the Northern Lights!'],
  ['Argentina · Buenos Aires & Patagonia', 'Argentina · ¡Feliz Navidad y Paz!', -34.6037, -58.3816, 'ar', 'es-AR', '¡Feliz Navidad Argentina! Paz desde los Andes hasta el Atlántico Sur.'],
  ['Uruguay · Montevideo', 'Uruguay · ¡Feliz Navidad!', -34.9011, -56.1645, 'uy', 'es-ES', '¡Feliz Navidad Uruguay!'],
  ['Paraguay · Asunción', 'Paraguay · Vy’apavẽ Navidad-re!', -25.2637, -57.5759, 'py', 'es-MX', '¡Feliz Navidad Paraguay!'],
  ['Chile · Santiago & Easter Island', 'Chile · ¡Feliz Navidad!', -33.4489, -70.6693, 'cl', 'es-CL', '¡Feliz Navidad Chile y paz en todo el Pacífico!'],
  ['Bolivia · La Paz', 'Bolivia · ¡Feliz Navidad!', -16.4897, -68.1193, 'bo', 'es-MX', '¡Feliz Navidad Bolivia!'],
  ['Ecuador · Quito Basilica & Galápagos Sanctuary', 'Ecuador · ¡Feliz Navidad y Paz Marina!', -0.2299, -78.5249, 'ec', 'es-MX', '¡Feliz Navidad Ecuador y protección eterna para las islas Galápagos!'],
  ['Venezuela · Caracas', 'Venezuela · ¡Feliz Navidad y Paz!', 10.4806, -66.9036, 've', 'es-MX', '¡Feliz Navidad Venezuela y paz para cada hogar!'],
  ['Panama · Panama City Bridge of Oceans', 'Panamá · ¡Feliz Navidad!', 8.9824, -79.5199, 'pa', 'es-MX', '¡Feliz Navidad Panamá, puente de dos océanos en paz!'],
  ['Costa Rica · San José Pure Life Sanctuary', 'Costa Rica · ¡Feliz Navidad · Pura Vida!', 9.9281, -84.0907, 'cr', 'es-MX', '¡Feliz Navidad Costa Rica, tierra sin ejército y santuario de paz!'],
  ['Guatemala · Antigua & Tikal', 'Guatemala · ¡Feliz Navidad!', 14.6349, -90.5069, 'gt', 'es-MX', '¡Feliz Navidad Guatemala!'],
  ['Cuba · Havana Cathedral', 'Cuba · ¡Feliz Navidad!', 23.1414, -82.3519, 'cu', 'es-ES', '¡Feliz Navidad Cuba y paz en el Caribe!'],
  ['Dominican Republic · Santo Domingo First Cathedral', 'República Dominicana · ¡Feliz Navidad!', 18.4726, -69.8839, 'do', 'es-MX', '¡Feliz Navidad República Dominicana!'],
  ['Jamaica · Kingston', 'Jamaica · Merry Christmas & One Love!', 17.9714, -76.7936, 'jm', 'en-US', 'Merry Christmas Jamaica! One love and peace on Earth!'],
  ['Bahamas · Nassau Coral Waters', 'The Bahamas · Merry Christmas!', 25.0443, -77.3504, 'bs', 'en-US', 'Merry Christmas Bahamas and crystal ocean peace!'],
  ['USA · Washington D.C. (National Cathedral)', 'Washington National Cathedral · USA', 38.9306, -77.0708, 'us', 'en-US', 'Merry Christmas from Washington National Cathedral! Peace to all nations!'],
  ['USA · Illinois (Chicago)', 'Chicago · Illinois, USA', 41.8781, -87.6298, 'us', 'en-US', 'Merry Christmas Chicago and the American Heartland!'],
  ['USA · Alaska (Anchorage & Denali Aurora)', 'Alaska · Arctic Aurora Sky, USA', 61.2181, -149.9003, 'us', 'en-US', 'Merry Christmas Alaska beneath the dancing Northern Lights!']
];

// Build the unified 365-Day All-World Itinerary sorted smoothly along our global loop from Rovaniemi -> Rovaniemi!
export function buildFull365WorldSchedule() {
  const combined = [];

  // Map each hero waypoint + regional cluster into chronological 365-day slots (Day 1 Jan 1 -> Day 365 Dec 31)
  GLOBAL_WAYPOINTS.forEach((wp) => {
    combined.push({ ...wp, isHero3D: true });
  });

  ADDITIONAL_WORLD_COUNTRIES.forEach(([nameEn, greetingLocal, lat, lon, flagCode, voiceLang, voiceText], i) => {
    combined.push({
      id: `world_nation_${i}_${flagCode}`,
      type: 'country',
      isHero3D: false,
      nameEn,
      nameLocal: greetingLocal,
      regionEn: '365-Day Global Peace Tour',
      lat,
      lon,
      flagCode,
      landmarkId: 'peace_tower',
      landmarkNameEn: `${nameEn.split('·')[0].trim()} Peace Plaza & Waving Flag`,
      greetingLocal,
      greetingEn: '365-Day Eternal Global Peace Blessing',
      voiceText,
      voiceLang,
      marineFirework: ['dolphin', 'whale', 'jellyfish', 'seahorse'][i % 4],
      colors: ['#ef4444', '#fde047', '#38bdf8', '#4ade80']
    });
  });

  // Sort countries cleanly between Rovaniemi Start (first) and Rovaniemi Return (last) by nearest angular position along hero route!
  const startWp = combined.find((w) => w.id === 'rovaniemi_start');
  const endWp = combined.find((w) => w.id === 'rovaniemi_return');
  const middle = combined.filter((w) => w.id !== 'rovaniemi_start' && w.id !== 'rovaniemi_return');

  const heroes = GLOBAL_WAYPOINTS.filter((w) => w.id !== 'rovaniemi_start' && w.id !== 'rovaniemi_return');
  middle.forEach((item) => {
    const heroIdx = heroes.findIndex((h) => h.id === item.id);
    if (heroIdx >= 0) {
      item._sortOrder = heroIdx;
    } else {
      let bestIdx = 0;
      let bestDist = Infinity;
      heroes.forEach((h, idx) => {
        const d = Math.hypot(h.lat - item.lat, h.lon - item.lon);
        if (d < bestDist) { bestDist = d; bestIdx = idx; }
      });
      item._sortOrder = bestIdx + 0.15 + (Math.atan2(item.lat - heroes[bestIdx].lat, item.lon - heroes[bestIdx].lon) / (Math.PI * 4));
    }
  });

  middle.sort((a, b) => a._sortOrder - b._sortOrder);
  const fullList = [startWp, ...middle, endWp];

  // Assign exact 365-Day Calendar Dates (Day 1 = Jan 1 .. Day 365 = Dec 31)!
  const total = fullList.length;
  fullList.forEach((stop, idx) => {
    const u = idx / (total - 1);
    stop.progress365 = u;
    const dayOfYear = Math.min(365, Math.max(1, Math.round(1 + u * 364)));
    stop.dayOfYear = dayOfYear;
    const dateObj = new Date(Date.UTC(new Date().getUTCFullYear(), 0, dayOfYear));
    stop.monthDayStr = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
    stop.monthDayZh = `${dateObj.getUTCMonth() + 1}月${dateObj.getUTCDate()}日`;
  });

  return fullList;
}

// Computes Today + Next 7 Days (Weekly Forecast "一周的預報") from current progress u (0..1)!
export function computeSevenDayForecast(full365List, currentProgress) {
  const currentDay = 1 + (((currentProgress % 1) + 1) % 1) * 364;
  const forecast = [];

  for (let offset = 0; offset <= 7; offset++) {
    let targetDay = currentDay + offset;
    let yearWrap = false;
    if (targetDay > 365) {
      targetDay -= 365;
      yearWrap = true;
    }
    // Find nearest stop to targetDay
    let bestStop = full365List[0];
    let bestDiff = Infinity;
    for (const st of full365List) {
      const d = Math.abs(st.dayOfYear - targetDay);
      if (d < bestDiff) {
        bestDiff = d;
        bestStop = st;
      }
    }

    const dObj = new Date(Date.UTC(new Date().getUTCFullYear() + (yearWrap ? 1 : 0), 0, Math.round(targetDay)));
    const dateLabel = dObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
    forecast.push({
      dayOffset: offset,
      dayNumber: Math.round(targetDay),
      dateLabel,
      stop: bestStop
    });
  }
  return forecast;
}
