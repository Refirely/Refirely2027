import {INITIAL_COUNTRIES} from '../src/data/countries'
import {getCountryComparisonMetrics} from '../src/utils/exportComparisonPdf'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {comparisonGuide,guidePhoto,guideFlag} from '../src/utils/comparisonGuide'
const rows=['portugal','spain','thailand','colombia'].map(id=>getCountryComparisonMetrics(INITIAL_COUNTRIES.find(c=>c.id===id)!))
const assets=Object.fromEntries(['fonts/Figtree-Regular.ttf','fonts/Figtree-Bold.ttf','fonts/NotoSerif-Bold.ttf','compare-brand.png',...rows.flatMap(r=>[guidePhoto(r.country.id),guideFlag(r.country.id)])].map(p=>[p,readFileSync('public/'+p).toString('base64')]))
mkdirSync('../ReFIREly-Review',{recursive:true})
writeFileSync('../ReFIREly-Review/Compare-16.pdf',Buffer.from(comparisonGuide(rows,assets).output('arraybuffer')))
