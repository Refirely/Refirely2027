import at from './austria.json'
const totals = (k:'single'|'couple')=>({...at.model[k],core:at.model[k].items.reduce((a,b)=>a+b,0)})
export const atBudget={single:totals('single'),couple:totals('couple')}
