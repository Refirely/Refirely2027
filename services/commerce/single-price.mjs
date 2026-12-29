// Minor units. Never rewrite pinned edition metadata or historical receipts.
export const indiaSingle=99900;
export const indiaSchedule='individual-in-999-v1';
export function offerPrices(prices){
 return {...prices,INR:indiaSingle};
}
