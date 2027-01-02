// Writes docs/race.html, the page of the two-player race: the normal page with one switch, its own title and its own styles.
// Run by npm run build, so the page follows every later change of index.html.
import fs from 'node:fs'
export function page(html){
 const swap=(a,b)=>{if(html.split(a).length!==2)throw Error('index.html changed: '+a);html=html.replace(a,b)}
 swap('<html lang="en">','<html lang="en" data-mode="race">')
 swap('<title>Yuvek’s Drive | Colombo</title>','<title>Yuvek’s Drive · 2 players</title>')
 swap('<link rel="stylesheet" href="garage.css">','<link rel="stylesheet" href="garage.css"><link rel="stylesheet" href="race.css">')
 swap('<main id="garage">','<main id="garage" hidden>')
 return html
}
if(process.argv[1]?.replaceAll('\\','/').endsWith('race/page.mjs'))fs.writeFileSync('docs/race.html',page(fs.readFileSync('docs/index.html','utf8')))
