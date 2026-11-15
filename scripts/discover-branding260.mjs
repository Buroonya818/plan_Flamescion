import { readFile, writeFile } from 'node:fs/promises'

// Public static reference discovery only. No account data; candidates require manual identity/licence/image review.
const catalog = JSON.parse(await readFile('src/data/universities.json', 'utf8'))
const branding = JSON.parse(await readFile('src/data/universityBranding.json', 'utf8'))
const known = new Set(branding.records.map(r => r.id)), rows = []
const precise = process.argv.includes('--precise'), native = process.argv.includes('--native')
const nativeQueries = {
  'aus-adelaideuniversity': '"Adelaide University" logo 2026',
  'aus-queenslanduniversityoftechnologyqut': 'QUT logo',
  'aus-universityofqueensland': '"Queensland" logotype',
  'aus-universityofwesternaustralia': '"Western Australia" coat arms',
  'can-universityofalberta': '"Alberta" university wordmark',
  'bn-bu': '"BNU HKBU" logo', 'gtiit': '"Guangdong Technion"', 'smbu': '"深圳北理莫斯科"', 'wenzhou-kean': '"Wenzhou Kean" logo',
  'deu-universityoftubingen': '"Tübingen" logo', 'fra-universityofmontpellier': '"Université de Montpellier" logo',
  'gbr-londonschoolofhygieneandtropicalmedicinelshtm': 'LSHTM logo',
  'ita-universityofmilanunimi': '"Università degli Studi di Milano" logo', 'ita-universityofpadua': '"Padova" logo', 'jpn-tohokuuniversity': '"東北大学" ロゴ',
  'must': '"Macau University of Science" logo', 'monash-malaysia': '"Monash Malaysia" logo',
  'mys-universitikebangsaanmalaysiaukm': '"Universiti Kebangsaan"', 'mys-universitimalayaum': '"Universiti Malaya" logo',
  'mys-universitiputramalaysiaupm': '"Universiti Putra" logo', 'mys-universitisainsmalaysiausm': '"Universiti Sains" logo',
  'southampton-malaysia': '"Southampton Malaysia" logo', 'xiamen-malaysia': '"Xiamen Malaysia" logo',
  'nld-wageningenuniversityandresearch': '"Wageningen" logo', 'nzl-universityofauckland': '"University of Auckland" coat arms',
  'cmu-qatar': '"Carnegie Mellon Qatar" logo', 'georgetown-qatar': '"Georgetown Qatar" logo',
  'rus-lomonosovmoscowstateuniversity': '"МГУ" логотип', 'swe-karolinskainstitute': '"Karolinska" logo',
  'swe-kthroyalinstituteoftechnology': '"KTH" coat arms', 'swe-stockholmuniversity': '"Stockholms universitet" logo', 'swe-universityofgothenburg': '"Göteborgs universitet" logo',
  'usa-emoryuniversity': '"Emory" wordmark', 'usa-mayocliniccollegeofmedicineandscience': '"Mayo Clinic" logo',
  'usa-universityoftexasmdandersoncancercenter': '"MD Anderson" logo', 'usa-universityofcoloradoanschutzmedicalcampus': '"Anschutz" logo',
}
const plain = value => String(value ?? '').replace(/<[^>]*>/g, '').replaceAll('&amp;', '&').replaceAll('&#039;', "'").replaceAll('&quot;', '"').trim()
const cleanUrl = value => { if (!value) return undefined; const url = new URL(value); url.search = ''; return url.href }
for (const university of catalog.filter(u => !known.has(u.id))) {
  if (native && !nativeQueries[university.id]) continue
  const terms = [...new Set([university.nameEn, university.nativeName].filter(Boolean))].map(t => `"${t.replaceAll('"', '')}"`)
  const query = native ? nativeQueries[university.id] : precise ? `(${terms.join(' OR ')}) (intitle:logo OR intitle:seal OR intitle:arms OR intitle:wordmark OR intitle:校徽 OR intitle:logotyp)` : `${university.nameEn.replace(/[–&]/g, ' ').replace(/\s+/g, ' ')} logo`
  const url = new URL('https://commons.wikimedia.org/w/api.php')
  url.search = new URLSearchParams({ action: 'query', generator: 'search', gsrsearch: query, gsrnamespace: '6', gsrlimit: '8', prop: 'imageinfo', iiprop: 'url|size|extmetadata', iiurlwidth: '256', format: 'json' })
  try {
    const response = await fetch(url, { headers: { 'User-Agent': 'PlanFlamescion/2.6.0 (https://github.com/Buroonya818/plan_Flamescion; public logo source review)' }, signal: AbortSignal.timeout(25000) })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    const result = await response.json()
    if (result.error) throw new Error(result.error.code)
    const files = Object.values(result.query?.pages ?? {}).map(page => {
      const info = page.imageinfo?.[0], meta = info?.extmetadata ?? {}
      return { title: page.title, ...(info ? { width: info.width, height: info.height, bytes: info.size, originalUrl: cleanUrl(info.url), thumbnailUrl: cleanUrl(info.thumburl), commonsUrl: cleanUrl(info.descriptionurl), license: plain(meta.LicenseShortName?.value), licenseUrl: plain(meta.LicenseUrl?.value), artist: plain(meta.Artist?.value), credit: plain(meta.Credit?.value), description: plain(meta.ImageDescription?.value).slice(0, 2500), categories: plain(meta.Categories?.value), restrictions: plain(meta.Restrictions?.value) } : { missing: true }) }
    })
    rows.push({ id: university.id, nameEn: university.nameEn, query, files })
    console.log(`${university.id}: ${files.length} unreviewed candidates`)
  } catch (error) { rows.push({ id: university.id, nameEn: university.nameEn, query, error: error.message, files: [] }); console.log(`${university.id}: ${error.message}`) }
}
await writeFile(`scripts/data/university-branding260-${native ? 'native' : precise ? 'precise' : 'discovery'}.json`, JSON.stringify({ collectedAt: new Date().toISOString(), policy: 'Discovery only. No automatic adoption. Verify exact school/campus, logo preference, licence, source and visual quality.', rows }, null, 2) + '\n')
console.log(JSON.stringify({ schools: rows.length, withCandidates: rows.filter(r => r.files.length).length, errors: rows.filter(r => r.error).length }))
