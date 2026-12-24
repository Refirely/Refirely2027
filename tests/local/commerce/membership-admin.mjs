import { Store } from './store.mjs';
import { configure } from './membership.mjs';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { homedir } from 'node:os';

const file = join(process.env.XDG_STATE_HOME || join(homedir(),'.local/state'),'refirely-demo-2b','orders.sqlite');
if (!existsSync(file)) throw Error('Start the offline demo first');
const {db} = new Store(file);
const [, , setting, value] = process.argv;
if (setting) configure(db,setting,value);
console.table(db.prepare('SELECT monthly,annual,promo,launched FROM membership_settings').get());
db.close();
