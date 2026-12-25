import assert from "node:assert/strict";
import {readFileSync} from "node:fs";

// Only explicitly released editions go here. Keep older purchases pinned to their original file.
const catalogue=JSON.parse(readFileSync(new URL("./published-editions.json",import.meta.url)));
export function edition(id,forSale=false,entries=catalogue){
  assert(typeof id==="string" && Object.hasOwn(entries,id),"Unpublished edition");
  const item=entries[id];
  assert(item.approved===true && (!forSale || item.onSale===true));
  assert(/^v[0-9]+\.[0-9]+$/.test(item.version));
  assert(/^[a-z0-9-]{1,65}$/.test(item.variant) && !['contents','preview'].includes(item.variant));
  assert(Number.isInteger(item.pages) && item.pages>10);
  assert(/^[0-9a-f]{64}$/.test(item.sha256));
  assert(item.sha256!=="c86766473af4a446b86ffed60101dcd4449f9e7203e65c304de7dc9ae997483e");
  assert(id===[item.countryId??"portugal",item.version,item.variant,item.sha256].join("/"));
  return {...item,object:"editions/"+id+".pdf"};
}
