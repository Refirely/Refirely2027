import { requireThat } from './ledger.mjs';

export function initializeMembership(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS membership_settings (
      id INTEGER PRIMARY KEY CHECK(id=1), monthly INTEGER, annual INTEGER, promo INTEGER, launched INTEGER
    );
    INSERT OR IGNORE INTO membership_settings VALUES (1,1,1,0,0);
    CREATE TABLE IF NOT EXISTS terms(id INTEGER PRIMARY KEY CHECK(id=1), monthlyPrice INTEGER,
      annualPrice INTEGER, portugalPrice INTEGER, monthlyCredits INTEGER, annualCredits INTEGER,
      days INTEGER, portugal INTEGER);
    INSERT OR IGNORE INTO terms VALUES(1,1499,9900,999,3,5,90,1);
    CREATE TABLE IF NOT EXISTS order_terms(id TEXT PRIMARY KEY, allowance INTEGER);
    CREATE TABLE IF NOT EXISTS downloads(uid TEXT, edition TEXT, served INTEGER);
    CREATE TABLE IF NOT EXISTS exclusions(uid TEXT PRIMARY KEY);
    CREATE TABLE IF NOT EXISTS eligible_members(uid TEXT PRIMARY KEY);
  `);
}

// Local operator controls shared by the CLI and the isolated dashboard.
export function configure(db, key, value) {
  requireThat(['monthly','annual','promo','portugal'].includes(key) && ['on','off'].includes(value));
  db.exec('BEGIN IMMEDIATE');
  try {
    if (key === 'promo' && value === 'on') {
      db.exec(`INSERT INTO eligible_members SELECT uid FROM accounts
        WHERE (SELECT launched FROM membership_settings)=0;
        UPDATE membership_settings SET launched=1`);
    }
    db.prepare('UPDATE '+(key==='portugal'?'terms':'membership_settings')+' SET '+key+'=?').run(Number(value==='on'));
    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

export function settings(db) {
  return db.prepare('SELECT * FROM membership_settings JOIN terms USING(id)').get();
}

export function updateTerms(db, form) {
  const number = (key,max,price=false)=>{
    const raw=form.get(key);
    requireThat((price ? /^\d{1,5}(\.\d{1,2})?$/ : /^\d{1,3}$/).test(raw));
    const n=Math.round(Number(raw)*(price?100:1));
    requireThat(n>0 && n<=max);
    return n;
  };
  db.prepare(`UPDATE terms SET monthlyPrice=?, annualPrice=?, portugalPrice=?,
    monthlyCredits=?, annualCredits=?, days=? WHERE id=1`).run(
    ...['monthly','annual','portugal'].map(k=>number(k+'Price',9999999,true)),
    number('monthlyCredits',7),number('annualCredits',7),number('days',365));
}
