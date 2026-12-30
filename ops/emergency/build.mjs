import {build} from 'esbuild'
const map={
 spainCosts:['spainCosts-CYLRTTP6','spainRent','a'],
 sixReviews:['spainCosts-CYLRTTP6','six,scenario','l,c'],
 'routeReview.json':['routeReview-OJk7Q9Nx','default','t'],
 'fiveEditions.json':['spainCosts-CYLRTTP6','default','d'],
 countryTravelMobility:['shortTermVisas-LrvI2t5s','getCountryTravelMobility','r']
}
await build({entryPoints:['ops/emergency/entry.ts'],bundle:true,format:'esm',target:'es2022',minify:true,charset:'utf8',outfile:process.argv[2],plugins:[{name:'production',setup(b){
 b.onResolve({filter:/\//},a=>{let name=a.path.split('/').pop();if(map[name])return {path:name,namespace:'bridge'};if(a.namespace==='bridge')return {path:a.path,external:true}})
 b.onLoad({filter:/.*/,namespace:'bridge'},a=>{let [file,names,ids]=map[a.path];return {contents:'export {'+names.split(',').map((n,i)=>ids.split(',')[i]+' as '+n).join(',')+'} from "./'+file+'.js"'}})
}}]})
