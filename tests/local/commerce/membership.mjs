import { requireThat } from './ledger.mjs';

export function initializeMembership(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS membership_settings (
      id INTEGER PRIMARY KEY CHECK(id=1), monthly INTEGER, annual INTEGER, promo INTEGER, launched INTEGER
    );
    INSERT OR IGNORE INTO membership_settings VALUES (1,1,1,0,0);
    CREATE TABLE IF NOT EXISTS eligible_members(uid TEXT PRIMARY KEY);
  `);
}

// Operator-only local command. No corresponding web endpoint.
export function configure(db, key, value) {
  requireThat(['monthly','annual','promo'].includes(key) && ['on','off'].includes(value));
  db.exec('BEGIN IMMEDIATE');
  try {
    if (key === 'promo' && value === 'on') {
      db.exec(`INSERT INTO eligible_members SELECT uid FROM accounts
        WHERE (SELECT launched FROM membership_settings)=0;
        UPDATE membership_settings SET launched=1`);
    }
    db.prepare('UPDATE membership_settings SET '+key+'=?').run(Number(value==='on'));
    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}
