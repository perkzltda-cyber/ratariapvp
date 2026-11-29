// v7.0.0 — camada SQLite isolada do servidor autoritativo.
'use strict';
const fs = require('fs');
const path = require('path');

function initDb(root) {
  let db = null;
  try {
    const { DatabaseSync } = require('node:sqlite');
    db = new DatabaseSync(path.join(root, 'data.db'));
    db.exec('CREATE TABLE IF NOT EXISTS players (token TEXT PRIMARY KEY, name TEXT, kills INTEGER DEFAULT 0, deaths INTEGER DEFAULT 0, wins INTEGER DEFAULT 0, bossKills INTEGER DEFAULT 0, updated INTEGER)');
    db.exec('CREATE INDEX IF NOT EXISTS idx_players_kills ON players(kills DESC)');
    db.exec("CREATE TABLE IF NOT EXISTS bans (token TEXT PRIMARY KEY, reason TEXT DEFAULT '', ts INTEGER)");
    db.exec('CREATE TABLE IF NOT EXISTS activity (token TEXT, ts INTEGER, kills INTEGER DEFAULT 0, extractions INTEGER DEFAULT 0, cores INTEGER DEFAULT 0)');
    db.exec('CREATE INDEX IF NOT EXISTS idx_activity_ts ON activity(ts)');
    db.exec("CREATE TABLE IF NOT EXISTS stash (token TEXT PRIMARY KEY, credits INTEGER DEFAULT 0, cores INTEGER DEFAULT 0, scrap INTEGER DEFAULT 0, xp INTEGER DEFAULT 0, unlockedSkins TEXT DEFAULT '[]', unlockedMods TEXT DEFAULT '[]', reputation TEXT DEFAULT '{}', faction TEXT DEFAULT 'avalon', titles TEXT DEFAULT '[]', extractions INTEGER DEFAULT 0, weaponStats TEXT DEFAULT '{}', challenges TEXT DEFAULT '[]', ownedWeapons TEXT DEFAULT '[]', equippedWeapon TEXT DEFAULT '')");
    const cols = db.prepare('PRAGMA table_info(stash)').all().map(c => c.name);
    for (const [col, def] of [
      ['unlockedSkins', "TEXT DEFAULT '[]'"], ['unlockedMods', "TEXT DEFAULT '[]'"],
      ['reputation', "TEXT DEFAULT '{}'"], ['faction', "TEXT DEFAULT 'avalon'"],
      ['titles', "TEXT DEFAULT '[]'"], ['extractions', 'INTEGER DEFAULT 0'],
      ['weaponStats', "TEXT DEFAULT '{}'"], ['challenges', "TEXT DEFAULT '[]'"],
      ['ownedWeapons', "TEXT DEFAULT '[]'"], ['equippedWeapon', "TEXT DEFAULT ''"]
    ]) if (!cols.includes(col)) db.exec('ALTER TABLE stash ADD COLUMN ' + col + ' ' + def);
    db.exec('CREATE INDEX IF NOT EXISTS idx_stash_credits ON stash(credits DESC)');
  } catch (e) {
    console.warn('SQLite indisponível, estatísticas em memória:', e.message);
    db = null;
  }
  return db;
}

function stmtFactory(db) {
  const cache = new Map();
  return function stmt(sql) {
    let s = cache.get(sql);
    if (!s) { s = db.prepare(sql); cache.set(sql, s); }
    return s;
  };
}

module.exports = { initDb, stmtFactory };
