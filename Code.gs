/**
 * Amigo invisible: servidor en Google Apps Script.
 * Guarda los datos en la hoja de cálculo a la que está vinculado este script.
 * Los emparejamientos llegan ya cifrados desde el navegador: aquí nunca se ve quién regala a quién.
 */
const HEADERS = {
  sorteos: ['id', 'title', 'date', 'budget', 'message', 'adminHash', 'linksC', 'linksIv', 'created'],
  personas: ['draw', 'pid', 'name', 'color', 'lookup', 'c', 'iv', 'openedAt', 'wishes', 'bought']
};

function book_() { return SpreadsheetApp.getActiveSpreadsheet(); }

function sheet_(name) {
  let s = book_().getSheetByName(name);
  if (!s) {
    s = book_().insertSheet(name);
    s.getRange(1, 1, 1000, HEADERS[name].length).setNumberFormat('@'); // todo como texto
    s.appendRow(HEADERS[name]);
    s.setFrozenRows(1);
  }
  return s;
}

function rows_(name) {
  const v = sheet_(name).getDataRange().getValues();
  const h = v.shift();
  return v.map((r, i) => {
    const o = { _row: i + 2 };
    h.forEach((k, j) => o[k] = r[j] instanceof Date ? r[j].toISOString() : String(r[j]));
    return o;
  });
}

function col_(name, key) { return HEADERS[name].indexOf(key) + 1; }
const str_ = (v, n) => String(v == null ? '' : v).slice(0, n || 500);
const json_ = o => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);

function withLock_(fn) {
  const l = LockService.getScriptLock();
  l.waitLock(15000);
  try { return fn(); } finally { l.releaseLock(); }
}

function draw_(id) {
  const d = rows_('sorteos').find(r => r.id === id);
  if (!d) throw new Error('Sorteo no encontrado.');
  return d;
}
const meta_ = d => ({ id: d.id, title: d.title, date: d.date, budget: d.budget, message: d.message });

function me_(draw, lookup) {
  const p = rows_('personas').find(r => r.draw === draw && r.lookup === lookup);
  if (!p) throw new Error('Este enlace no es válido o el sorteo se borró.');
  return p;
}
function wishes_(p) { try { return JSON.parse(p.wishes || '[]'); } catch (e) { return []; } }

const ACTIONS = {
  create(b) {
    return withLock_(() => {
      const d = b.draw || {};
      if (!/^[A-Za-z0-9_-]{8,40}$/.test(d.id || '')) throw new Error('Identificador no válido.');
      if (!Array.isArray(b.people) || b.people.length < 3 || b.people.length > 60) throw new Error('Número de participantes no válido.');
      if (rows_('sorteos').some(r => r.id === d.id)) throw new Error('Ese sorteo ya existe.');
      sheet_('sorteos').appendRow([d.id, str_(d.title, 80), str_(d.date, 10), str_(d.budget, 40), str_(d.message, 400),
        str_(b.adminHash, 64), str_(b.links.c, 8000), str_(b.links.iv, 40), new Date().toISOString()]);
      const ps = sheet_('personas');
      const vals = b.people.map(p => [d.id, str_(p.pid, 10), str_(p.name, 40), str_(p.color, 10), str_(p.lookup, 40),
        str_(p.c, 600), str_(p.iv, 40), '', '[]', 'false']);
      ps.getRange(ps.getLastRow() + 1, 1, vals.length, vals[0].length).setNumberFormat('@').setValues(vals);
      return { id: d.id };
    });
  },
  open(b) {
    return withLock_(() => {
      const d = draw_(b.draw);
      const p = me_(b.draw, b.lookup);
      let first = p.openedAt;
      if (!first) {
        first = new Date().toISOString();
        sheet_('personas').getRange(p._row, col_('personas', 'openedAt')).setValue(first);
      }
      const people = rows_('personas').filter(r => r.draw === b.draw).map(r => ({ pid: r.pid, name: r.name, color: r.color }));
      return { draw: meta_(d), me: { pid: p.pid, name: p.name, color: p.color, wishes: wishes_(p), bought: p.bought === 'true' },
        firstOpenedAt: first, c: p.c, iv: p.iv, people };
    });
  },
  wishes(b) {
    const p = rows_('personas').find(r => r.draw === b.draw && r.pid === b.pid);
    return { wishes: p ? wishes_(p) : [] };
  },
  saveWishes(b) {
    return withLock_(() => {
      const p = me_(b.draw, b.lookup);
      const w = (Array.isArray(b.wishes) ? b.wishes : []).slice(0, 8)
        .map(x => ({ t: str_(x && x.t, 140), u: /^https?:\/\//i.test(x && x.u || '') ? str_(x.u, 400) : '' }))
        .filter(x => x.t);
      sheet_('personas').getRange(p._row, col_('personas', 'wishes')).setValue(JSON.stringify(w));
      return { wishes: w };
    });
  },
  bought(b) {
    return withLock_(() => {
      const p = me_(b.draw, b.lookup);
      sheet_('personas').getRange(p._row, col_('personas', 'bought')).setValue(b.bought ? 'true' : 'false');
      return { bought: !!b.bought };
    });
  },
  status(b) {
    const d = draw_(b.draw);
    if (!b.adminHash || d.adminHash !== b.adminHash) throw new Error('La clave de organizador no es válida.');
    const people = rows_('personas').filter(r => r.draw === b.draw).map(r => ({
      pid: r.pid, name: r.name, color: r.color, openedAt: r.openedAt, bought: r.bought === 'true', wishes: wishes_(r).length }));
    return { draw: meta_(d), links: { c: d.linksC, iv: d.linksIv }, people };
  }
};

function doGet() { return json_({ ok: true, app: 'amigo-invisible' }); }

function doPost(e) {
  try {
    const b = JSON.parse(e.postData.contents);
    const fn = ACTIONS[b.action];
    if (!fn) throw new Error('Acción desconocida.');
    return json_({ ok: true, data: fn(b) });
  } catch (err) {
    return json_({ ok: false, error: String(err && err.message || err) });
  }
}

/** Ejecuta esta función una vez a mano para crear las pestañas y dar permisos. */
function setup() { sheet_('sorteos'); sheet_('personas'); }
