import { editions, requireThat } from './ledger.mjs';

// Simulated inbox only. No email transport or arbitrary destination is accepted.
export function initializeDelivery(db) {
  db.exec(`CREATE TABLE IF NOT EXISTS delivery_queue(
    id INTEGER PRIMARY KEY, uid TEXT NOT NULL, edition TEXT NOT NULL,
    created INTEGER NOT NULL, ready INTEGER, attempts INTEGER DEFAULT 0,
    due INTEGER NOT NULL DEFAULT 0, message TEXT);
    CREATE INDEX IF NOT EXISTS inbox_owner ON delivery_queue(uid,edition);
    CREATE TRIGGER IF NOT EXISTS queue_ready_file AFTER INSERT ON files BEGIN
      INSERT INTO delivery_queue(uid,edition,created) VALUES(NEW.uid,NEW.edition,unixepoch()*1000);
    END;
    CREATE TRIGGER IF NOT EXISTS cancel_revoked AFTER DELETE ON files BEGIN
      DELETE FROM delivery_queue WHERE uid=OLD.uid AND edition=OLD.edition;
    END;`);
}

export function resend(db,uid,edition,now=Date.now()) {
  requireThat(editions.includes(edition));
  const result=db.prepare(`INSERT INTO delivery_queue(uid,edition,created)
    SELECT uid,edition,? FROM files WHERE uid=? AND edition=? AND NOT EXISTS
    (SELECT 1 FROM delivery_queue WHERE uid=? AND edition=? AND ((ready IS NULL AND attempts<5) OR created>?))`)
    .run(now,uid,edition,uid,edition,now-60000);
  requireThat(result.changes===1,'Wait one minute or check access');
}

export function notice(edition) {
  requireThat(editions.includes(edition));
  return {sender:'ReFIREly <hola@refirely.com>',replyTo:'hola@refirely.com',subject:'Your Portugal dossier is ready',
    body:`Portugal · Edition ${edition.split('-')[1]}. Sign in to the account you used to save this dossier. Open My Library to download your PDF whenever you need it. Repeat downloads are free.`,
    path:'/library'};
}

export function processDelivery(db,build=notice,now=Date.now()) {
  const jobs=db.prepare(`SELECT q.id,q.edition,q.attempts FROM delivery_queue q
    JOIN files USING(uid,edition) WHERE ready IS NULL AND due<=? AND attempts<5 ORDER BY q.id LIMIT 30`).all(now);
  for (const job of jobs) {
    try {
      const content=JSON.stringify(build(job.edition));
      db.prepare('UPDATE delivery_queue SET message=?,ready=? WHERE id=? AND ready IS NULL')
        .run(content,now,job.id);
    } catch {
      db.prepare('UPDATE delivery_queue SET attempts=attempts+1,due=? WHERE id=? AND ready IS NULL')
        .run(now+30000*2**job.attempts,job.id);
    }
  }
}

export function inbox(db,uid) {
  return db.prepare(`SELECT q.edition,q.ready,q.message,q.attempts FROM delivery_queue q
    JOIN files USING(uid,edition) WHERE q.uid=? ORDER BY q.id DESC LIMIT 30`).all(uid);
}
