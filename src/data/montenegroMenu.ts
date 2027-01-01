import type { NationalDish } from '../types'
const niagara = ['Niagara · Kuće Rakića 12, Tuzi', 'https://niagara.me/en/menu/'] as const
const nest = ['Eagle’s Nest Ethno Village · near Šavnik', 'https://ecolodge-eaglesnest.me/wp-content/uploads/2025/05/menu.pdf'] as const
export const menuRate = 1.0585
function dish(name:string, localName:string, category:NationalDish['category'], description:string, flavorProfile:string, traditionOrHistory:string, vegetarianFriendly:boolean, cents:number, portion:string, venue:typeof niagara | typeof nest): NationalDish {
 return {name,localName,category,description,flavorProfile,traditionOrHistory,vegetarianFriendly,
 typicalCostUSD: Math.round(cents*menuRate)/100, typicalCostLocalCurrency:'€'+(cents/100).toFixed(2)+' · '+portion,
 bestAuthenticPlaces:[venue[0]],menuUrl:venue[1]}
}
export const montenegroMenu = [
 dish('Potato and cheese mash','Kačamak','Signature Main','Potato, flour and cheese are worked into a thick, filling mash.','Dense, salty and buttery.','Niagara makes the potato version. Compare it with the finer cornmeal texture of cicvara.',true,800,'300 g',niagara),
 dish('Honey and cheese fritters','Priganice','Street Food / Snack','Small pieces of fried dough served with cheese and honey.','Crisp edges and soft centres, with a sweet and salty finish.','Try one with cheese and the next with honey while the dough is still warm.',true,470,'350 g',niagara),
 dish('Slow-roasted lamb','Jagnjetina ispod sača','Signature Main','Lamb roasted under a heavy lid and served with baked potatoes.','Rich meat with soft, savoury potatoes.','The sač is the domed lid used to hold heat around the roast. Ask when the next batch comes out.',false,2000,'500 g',niagara),
 dish('Grilled carp','Šaran na žaru','Seafood Delicacy','Freshwater carp with a choice of boiled potato, rice or fries.','Full-flavoured, with a richer texture than trout.','Carp is a Lake Skadar speciality. This menu lists grilled carp without identifying the catch location. Watch for fine bones.',false,1400,'400 g',niagara),
 dish('Cornmeal with cheese','Cicvara','Signature Main','Corn flour cooked with cheese into a warm, spoonable dish.','Creamy with a pronounced dairy tang.','The restaurant also pairs cicvara with lamb and veal in a shared platter. Order it separately for the price shown.',true,900,'300 g',niagara),
 dish('Veal soup','Teleća čorba','Soup / Stew','A small bowl of veal soup. Ask about egg, flour and dairy if you have allergies.','Mild, savoury broth.','Look for čorba on a local menu when you want a warm starter before a larger roast.',false,400,'300 ml',nest),
 dish('Baked cheese pie','Domaća pita sa sirom','Street Food / Snack','Oven-baked pastry filled with fresh cheese.','A crisp crust around a soft, tangy filling.','Pita here means a filled pie. This 600 g version is sized for sharing as a starter.',true,1050,'600 g',nest),
 dish('Grilled trout','Pastrmka na žaru','Seafood Delicacy','Grilled trout with a choice of boiled potato, rice or fries.','Delicate flakes and a lightly charred skin.','Compare this with the same restaurant’s pan-fried trout steak. The quoted price is for the grilled version.',false,1000,'400 g',niagara),
 dish('Bread and cheese porridge','Popara','Signature Main','Bread softened in milk and water, with melted cheese and cream.','Soft, milky and gently savoury.','Listed at breakfast, popara starts with bread instead of the cornmeal used for cicvara.',true,500,'500 g',nest),
 dish('Drobnjak mountain platter','Pjat iz Drobnjaka','Street Food / Snack','A selection of cured ham, smoked game sausage and goat cheese.','Smoky meat balanced by tangy cheese.','The name refers to the Drobnjak region. Ask for the regional board rather than the separate Montenegrin platter.',false,1480,'500 g',nest)
]
