// Fetch freely licensed Wikimedia Commons photographs for places that have none.
// Usage: node scripts/fetch-photos.mjs            (fetch all in QUERIES that are missing)
//        node scripts/fetch-photos.mjs id "query"  (re-fetch one, skipping already-tried files)
// Writes public/photos/<slug>.jpg (1400w), public/photos/sm/<slug>.jpg (720w),
// merges attribution into src/data/credits.json and the id → slug map into src/data/photo-map.json.
import sharp from 'sharp';
import fs from 'node:fs';
import { ALL_DISTRICTS } from '../src/data/cities/index.js';

const UA = 'LOCUS-portfolio-build/1.0 (local development script)';
const API = 'https://commons.wikimedia.org/w/api.php';

// place id → [slug, search, subject shown]
const QUERIES = {
  'col-1': ['sassoon-docks', 'Sassoon Docks Mumbai boats', 'Sassoon Docks, Colaba'],
  'col-2': ['colaba-night', 'Colaba Causeway night', 'Colaba at night'],
  'frt-2': ['irani-bakery', 'Irani cafe Mumbai interior', 'an Irani café, Mumbai'],
  'frt-3': ['horniman-circle', 'Horniman Circle Mumbai', 'Horniman Circle, Fort'],
  'frt-4': ['flora-fountain', 'Flora Fountain Mumbai', 'Flora Fountain, Fort'],
  'kgh-2': ['jehangir-gallery', 'Jehangir Art Gallery', 'Jehangir Art Gallery, Kala Ghoda'],
  'kgh-3': ['mumbai-night-skyline', 'South Mumbai skyline night', 'South Mumbai at night'],
  'chg-2': ['oval-maidan', 'Oval Maidan Mumbai', 'Oval Maidan, Churchgate'],
  'chg-3': ['irani-cafe', 'Irani cafe Mumbai', 'an Irani café, Mumbai'],
  'mlb-2': ['hanging-gardens', 'Hanging Gardens Mumbai', 'Hanging Gardens, Malabar Hill'],
  'mlb-3': ['walkeshwar', 'Walkeshwar Mumbai', 'Walkeshwar, Malabar Hill'],
  'grg-2': ['girgaon-chowpatty', 'Girgaon Chowpatty beach', 'Girgaon Chowpatty'],
  'grg-3': ['girgaon-street', 'Girgaon Mumbai street', 'a Girgaon street'],
  'bhb-1': ['mohammed-ali-road', 'Mohammed Ali Road Ramadan', 'Mohammed Ali Road in Ramadan'],
  'byc-1': ['jijamata-udyan', 'Jijamata Udyan Byculla', 'Jijamata Udyan, Byculla'],
  'lbg-1': ['lalbaug', 'Lalbaug Mumbai', 'Lalbaug'],
  'wrl-2': ['worli-mills', 'mill compound Mumbai', 'a mill compound, Mumbai'],
  'wrl-3': ['worli-skyline', 'Worli skyline', 'Worli skyline'],
  'ddr-1': ['dadar-flower-market', 'Dadar flower market', 'Dadar flower market'],
  'ddr-2': ['shivaji-park', 'Shivaji Park Mumbai', 'Shivaji Park, Dadar'],
  'mtg-1': ['matunga', 'Matunga Mumbai', 'Matunga'],
  'bnd-2': ['bandra-street-art', 'Bandra street art wall', 'street art, Bandra'],
  'bnd-3': ['pali-hill', 'Pali Hill Bandra', 'Pali Hill, Bandra'],
  'bnd-4': ['ranwar', 'Ranwar village Bandra', 'Ranwar, Bandra'],
  'juh-2': ['juhu-trees', 'Juhu Mumbai road', 'Juhu'],
  'juh-3': ['juhu-sunset', 'Juhu beach sunset', 'Juhu beach at sunset'],
  'juh-4': ['juhu-street', 'Juhu Tara Road', 'Juhu Tara Road'],
  'vsv-2': ['versova-village', 'Versova village', 'Versova village'],
  'vsv-3': ['andheri-night', 'Andheri night Mumbai', 'Andheri at night'],
  'pwi-2': ['hiranandani', 'Hiranandani Gardens Powai', 'Hiranandani Gardens, Powai'],
  'pwi-3': ['iit-bombay', 'IIT Bombay campus', 'IIT Bombay campus, Powai'],
  'brv-1': ['kanheri-caves', 'Kanheri Caves', 'Kanheri Caves'],
  'brv-3': ['sgnp-gate', 'Sanjay Gandhi National Park', 'Sanjay Gandhi National Park'],
  // Delhi
  'chc-1': ['chandni-chowk', 'Chandni Chowk street Delhi', 'Chandni Chowk'],
  'chc-4': ['khari-baoli', 'Khari Baoli spice market', 'Khari Baoli spice market'],
  'ncm-1': ['delhi-ridge', 'Flagstaff Tower Delhi ridge', 'the Northern Ridge'],
  'mkt-1': ['majnu-ka-tilla', 'Majnu-ka-tilla Delhi', 'Majnu ka Tilla'],
  'cnp-1': ['connaught-place', 'Connaught Place New Delhi', 'Connaught Place'],
  'cnp-3': ['central-park-cp', 'Central Park Connaught Place', 'Central Park, Connaught Place'],
  'mdh-1': ['triveni-kala-sangam', 'Triveni Kala Sangam', 'Triveni Kala Sangam'],
  'ldh-1': ['lodhi-garden', 'Lodhi Gardens tomb', 'Lodhi Garden'],
  'ldh-2': ['lodhi-art', 'Lodhi Colony mural', 'Lodhi Colony murals'],
  'nzm-1': ['nizamuddin-dargah', 'Nizamuddin Dargah', 'Nizamuddin Dargah'],
  'nzm-2': ['sunder-nursery', 'Sunder Nursery Delhi', 'Sunder Nursery'],
  'nzm-4': ['humayun-tomb', 'Humayun Tomb', 'Humayun’s Tomb'],
  'hkz-1': ['hauz-khas-lake', 'Hauz Khas lake', 'Hauz Khas lake'],
  'hkz-3': ['hauz-khas-complex', 'Hauz Khas complex madrasa', 'Hauz Khas complex'],
  'spj-2': ['siri-fort', 'Siri Fort wall', 'Siri Fort walls'],
  'mhr-1': ['mehrauli-park', 'Mehrauli Archaeological Park', 'Mehrauli Archaeological Park'],
  'mhr-2': ['rajon-ki-baoli', 'Rajon ki Baoli', 'Rajon ki Baoli, Mehrauli'],
  'mhr-3': ['qutub-minar', 'Qutub Minar', 'Qutub Minar'],
  'sjv-1': ['sanjay-van', 'Sanjay Van Delhi', 'Sanjay Van'],
  // Bengaluru
  'bsv-1': ['bull-temple', 'Bull Temple Basavanagudi', 'the Bull Temple, Basavanagudi'],
  'bsv-4': ['gandhi-bazaar', 'Gandhi Bazaar Bangalore', 'Gandhi Bazaar'],
  'mlw-1': ['malleshwaram', 'Malleswaram Bangalore', 'Malleshwaram'],
  'mlw-3': ['sankey-tank', 'Sankey Tank', 'Sankey Tank'],
  'cbp-1': ['cubbon-park', 'Cubbon Park Bangalore', 'Cubbon Park'],
  'cbp-2': ['central-library', 'Seshadri Iyer Memorial Hall', 'the State Central Library, Cubbon Park'],
  'chs-1': ['church-street', 'Church Street Bangalore', 'Church Street'],
  'ind-1': ['indiranagar', 'Indiranagar Bangalore', 'Indiranagar'],
  'krm-1': ['koramangala', 'Koramangala Bangalore', 'Koramangala'],
  'lbh-1': ['lalbagh-glasshouse', 'Lalbagh Glass House', 'the Lalbagh glasshouse'],
  'lbh-2': ['lalbagh-rock', 'Lalbagh rock Kempegowda tower', 'Lalbagh rock'],
  'uls-1': ['ulsoor-lake', 'Ulsoor Lake', 'Ulsoor Lake'],
  'krp-1': ['kr-market', 'KR Market Bangalore flowers', 'KR Market'],
  'krp-2': ['bangalore-fort', 'Bangalore Fort', 'Bangalore Fort'],
  'krp-3': ['tipu-palace', 'Tipu Sultan Summer Palace Bangalore', 'Tipu Sultan’s Summer Palace'],
  '_cover-bengaluru': ['vidhana-soudha', 'Vidhana Soudha night', 'Vidhana Soudha'],
  // Kolkata
  'cls-1': ['indian-coffee-house', 'Indian Coffee House College Street', 'the Coffee House, College Street'],
  'cls-2': ['college-street', 'College Street Kolkata books', 'College Street book market'],
  'esp-1': ['dalhousie-square', 'BBD Bagh Kolkata', 'BBD Bagh'],
  'esp-2': ['kolkata-tram', 'Kolkata tram', 'a Kolkata tram'],
  'esp-3': ['new-market-kolkata', 'New Market Kolkata', 'New Market'],
  'esp-5': ['eden-gardens-pagoda', 'Burmese pagoda Eden Gardens', 'the Burmese pagoda, Eden Gardens'],
  'pks-1': ['park-street', 'Park Street Kolkata', 'Park Street'],
  'pks-2': ['south-park-street-cemetery', 'South Park Street Cemetery', 'South Park Street Cemetery'],
  'mdn-1': ['princep-ghat', 'Princep Ghat', 'Princep Ghat'],
  'mdn-2': ['victoria-memorial', 'Victoria Memorial Kolkata', 'Victoria Memorial'],
  'mdn-3': ['maidan-kolkata', 'Maidan Kolkata', 'the Maidan'],
  'kmt-1': ['kumartuli', 'Kumartuli idol', 'Kumartuli'],
  'kmt-2': ['mullick-ghat', 'Mullick Ghat flower market', 'Mullick Ghat flower market'],
  'blg-1': ['rabindra-sarobar', 'Rabindra Sarobar', 'Rabindra Sarobar'],
  'dks-1': ['dakshineswar', 'Dakshineswar Kali Temple', 'Dakshineswar temple'],
  'dks-3': ['belur-math', 'Belur Math', 'Belur Math'],
  '_cover-kolkata': ['howrah-bridge', 'Howrah Bridge night', 'Howrah Bridge'],
  // Jalandhar
  'dtl-1': ['devi-talab-mandir', 'Devi Talab Mandir Jalandhar', 'Devi Talab Mandir'],
  'rnk-2': ['imam-nasir-jalandhar', 'Imam Nasir Jalandhar', 'Imam Nasir mausoleum, Jalandhar'],
  'rnk-1': ['jalandhar-bazaar', 'Jalandhar bazaar street', 'a Jalandhar bazaar'],
  'rnk-5': ['jalandhar-gurdwara', 'Gurdwara Jalandhar', 'a gurdwara in Jalandhar'],
  'dtl-4': ['sodal-mandir', 'Sodal Mandir Jalandhar', 'Sodal Mandir, Jalandhar'],
  'cbg-1': ['company-bagh-jalandhar', 'Company Bagh Jalandhar', 'Company Bagh'],
  'cvl-1': ['lyallpur-khalsa-college', 'Lyallpur Khalsa College Jalandhar', 'Lyallpur Khalsa College'],
  'mdt-1': ['jalandhar-model-town', 'Model Town Jalandhar', 'Model Town, Jalandhar'],
  'bsn-1': ['jalandhar-sports-goods', 'Jalandhar sports goods', 'sports goods, Jalandhar'],
  'cnt-1': ['jalandhar-cantt-church', 'Jalandhar Cantonment church', 'a church in Jalandhar Cantonment'],
  // Jamshedpur
  'jbp-1': ['jubilee-park-jamshedpur', 'Jubilee Park Jamshedpur', 'Jubilee Park'],
  'jbp-2': ['jubilee-park-lights', 'Jubilee Park Jamshedpur illumination', 'Founder’s Day lights, Jubilee Park'],
  'dmn-1': ['dimna-lake', 'Dimna Lake Jamshedpur', 'Dimna Lake'],
  'dmn-2': ['dalma-hills', 'Dalma hills Jamshedpur', 'the Dalma hills'],
  'snr-1': ['domuhani', 'Domuhani Jamshedpur', 'Domuhani, where the rivers meet'],
  'skc-3': ['subarnarekha-jamshedpur', 'Subarnarekha river Jamshedpur', 'the Subarnarekha'],
  'tlc-1': ['bhuvaneshwari-temple-jamshedpur', 'Bhuvaneshwari temple Jamshedpur', 'Bhuvaneshwari Temple, Telco'],
  'tlc-2': ['hudco-lake', 'Hudco Lake Jamshedpur', 'Hudco Lake'],
  'bst-4': ['keenan-stadium', 'Keenan Stadium Jamshedpur', 'Keenan Stadium'],
  '_cover-jalandhar': ['jalandhar-city', 'Jalandhar city', 'Jalandhar'],
  'cnt-2': ['jalandhar-cantt', 'Jalandhar Cantt', 'Jalandhar Cantonment'],
  'jbp-3': ['tata-steel-zoo', 'Tata Steel Zoological Park', 'Tata Steel Zoological Park'],
  'jbp-5': ['jrd-tata-sports-complex', 'JRD Tata Sports Complex', 'JRD Tata Sports Complex'],
  'bst-1': ['bistupur', 'Bistupur Jamshedpur', 'Bistupur'],
  'skc-1': ['sakchi', 'Sakchi Jamshedpur', 'Sakchi'],
  '_cover-jamshedpur': ['tata-steel-jamshedpur', 'Tata Steel Jamshedpur plant', 'the steel works, Jamshedpur'],
};

// Hero photographs also get a 2400w copy in public/photos/xl.
const COVER_SLUGS = new Set(['humayun-tomb', 'lodhi-garden', 'chandni-chowk', 'vidhana-soudha', 'cubbon-park', 'lalbagh-glasshouse', 'howrah-bridge', 'victoria-memorial', 'princep-ghat', 'devi-talab-mandir', 'lyallpur-khalsa-college', 'company-bagh-jalandhar', 'jubilee-park-jamshedpur', 'dimna-lake', 'domuhani']);
// ids starting with "_cover-<city>" are hero-only photographs, not tied to a place
const cityOf = (id) => (id.startsWith('_cover-') ? id.slice(7) : ALL_DISTRICTS[id.split('-')[0].toUpperCase()]?.cityId || 'mumbai');

const OK_LICENSE = /^(CC BY(-SA)? [0-9.]+|CC0|Public domain|FAL|CC BY-SA [0-9.]+ .*)$/i;
const BAD_LICENSE = /NC|ND|GFDL only/i;
const strip = (h = '') => h.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const creditsPath = 'src/data/credits.json';
const mapPath = 'src/data/photo-map.json';
const credits = JSON.parse(fs.readFileSync(creditsPath, 'utf8'));
const map = fs.existsSync(mapPath) ? JSON.parse(fs.readFileSync(mapPath, 'utf8')) : {};
const tried = new Set([...Object.values(credits).map((c) => c.title), ...(fs.existsSync('scripts/rejected.json') ? JSON.parse(fs.readFileSync('scripts/rejected.json', 'utf8')) : [])]);

async function search(q) {
  const u = new URL(API);
  Object.entries({
    action: 'query', format: 'json', generator: 'search', gsrsearch: `${q} filetype:bitmap`, gsrnamespace: '6', gsrlimit: '15',
    prop: 'imageinfo', iiprop: 'url|size|mime|extmetadata', iiurlwidth: '1600', origin: '*',
  }).forEach(([k, v]) => u.searchParams.set(k, v));
  let j;
  for (let a = 0; a < 6; a++) {
    const r = await fetch(u, { headers: { 'User-Agent': UA } });
    const t = await r.text();
    try { j = JSON.parse(t); if (j.error) throw 0; break; } catch { j = null; await sleep(10000 * (a + 1)); }
  }
  if (!j) throw new Error('rate limited');
  const pages = Object.values(j.query?.pages || {}).sort((a, b) => a.index - b.index);
  return pages.map((p) => ({ title: p.title, ...p.imageinfo?.[0] })).filter((p) => p.url);
}

async function fetchOne(id, [slug, q, subject]) {
  const hits = await search(q);
  const pick = hits.find((h) => {
    const lic = h.extmetadata?.LicenseShortName?.value || '';
    return h.mime === 'image/jpeg' && h.width >= 1000 && h.width > h.height * 1.05 && OK_LICENSE.test(lic) && !BAD_LICENSE.test(lic) && !tried.has(h.title);
  });
  if (!pick) return console.log(`${id}: no suitable file for "${q}"`);
  const img = await fetch(pick.thumburl || pick.url, { headers: { 'User-Agent': UA } });
  const buf = Buffer.from(await img.arrayBuffer());
  await sharp(buf).resize({ width: 1400, withoutEnlargement: true }).jpeg({ quality: 74, mozjpeg: true }).toFile(`public/photos/${slug}.jpg`);
  await sharp(buf).resize({ width: 720 }).jpeg({ quality: 72, mozjpeg: true }).toFile(`public/photos/sm/${slug}.jpg`);
  if (COVER_SLUGS.has(slug)) {
    const big = pick.width >= 2000 ? Buffer.from(await (await fetch(pick.url, { headers: { 'User-Agent': UA } })).arrayBuffer()) : buf;
    await sharp(big).resize({ width: 2400, withoutEnlargement: true }).jpeg({ quality: 72, mozjpeg: true }).toFile(`public/photos/xl/${slug}.jpg`);
  }
  credits[slug] = {
    title: pick.title,
    source: pick.descriptionurl,
    author: strip(pick.extmetadata?.Artist?.value) || 'Unknown',
    license: pick.extmetadata?.LicenseShortName?.value,
    subject,
    city: cityOf(id),
  };
  if (!id.startsWith('_')) map[id] = slug;
  tried.add(pick.title);
  console.log(`${id}: ${slug} ← ${pick.title} (${credits[slug].license}, ${credits[slug].author})`);
}

const [one, q] = process.argv.slice(2);
const todo = one ? { [one]: [QUERIES[one]?.[0] || one, q || QUERIES[one][1], QUERIES[one]?.[2] || q] } : Object.fromEntries(Object.entries(QUERIES).filter(([id, [slug]]) => !map[id] && !credits[slug]));
for (const [id, spec] of Object.entries(todo)) {
  try {
    await fetchOne(id, spec);
  } catch (e) {
    console.log(`${id}: failed (${e.message})`);
  }
  await sleep(2500);
}
fs.writeFileSync(creditsPath, JSON.stringify(credits, null, 1));
fs.writeFileSync(mapPath, JSON.stringify(map, null, 1));
