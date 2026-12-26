import {INITIAL_COUNTRIES} from '../src/data/countries'
import {getCountryComparisonMetrics} from '../src/utils/exportComparisonPdf'
import {readFileSync,writeFileSync} from 'node:fs'
import {comparisonGuide} from '../src/utils/comparisonGuide'
const rows=['portugal','spain','thailand','colombia'].map(id=>getCountryComparisonMetrics(INITIAL_COUNTRIES.find(c=>c.id===id)!))
const assets=Object.fromEntries(['fonts/Figtree-Regular.ttf','fonts/Figtree-Bold.ttf','fonts/NotoSerif-Bold.ttf','compare-brand.png',...rows.map(r=>'assets/countries/'+r.country.id+'.jpg')].map(p=>[p,readFileSync('public/'+p).toString('base64')]))
writeFileSync('../Compare-Review.pdf',Buffer.from(comparisonGuide(rows,assets).output('arraybuffer')))
