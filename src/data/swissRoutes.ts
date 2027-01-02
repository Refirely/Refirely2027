import type { ShortTermVisaOption } from '../types'
import ch from './switzerland.json'
const detail=(n:number)=>ch.cards.find(c=>c.key==='CH-02-0'+n)!.text
export function swissRoutes():ShortTermVisaOption[]{
 return (['Tourist & Scouting Stay','Digital Nomad & Remote Work','Temporary Visitor (VLS)'] as const).map((category,i)=>({
 id:'ch-'+i,category,name:['Scout a neighbourhood','Work authorisation assessment','Non-working EU/EFTA residence'][i],
 duration:['90 days in 180 for ordinary Schengen visits','Depends on clearance','Eligibility must continue'][i],
 financialRequirement:[detail(1),'No general remote salary threshold establishes permission to work.',detail(3)][i],
 incomeThresholdUSD:0,allowedActivities:['Inspect housing, local services and transport. Check the rules before any paid work.',detail(6),'Non-working residence only. Verify any planned professional activity separately.'][i],
 processingMethod:['Check with the Swiss representation','Cantonal employment authority','Commune and canton'][i],
 processingTime:'Check current appointments and processing with the authority',
 estimatedCost:'Check applicable fees',idealFor:['Trial visits','Workers and consultants','Economically inactive applicants'][i],
 keyConditions:[['Count Schengen days across borders.','Confirm passport and visa rules.'],['Obtain written work clearance.','Review payroll and social insurance.'],['Confirm insurance and accident cover.','Check acceptable evidence of means.']][i]
 }))
}
