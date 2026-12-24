/**
 * まなびタウン　教師モードの受け取り口（Google Apps Script）
 *
 * スプレッドシートの「拡張機能 → Apps Script」に貼りつけて使います。
 * はじめて使うときだけ、関数「setup」を実行してください。
 *
 * すること
 *   ・先生用コードを確かめる
 *   ・先生が決めた問題の内容をしまい、児童の端末にわたす
 *   ・引っこし（児童が「パスキーを作る」を押したときだけ、町のデータを7日間あずかる）
 * 児童の名前や学習の記録は受け取りません。
 *
 * シート
 *   設定 … 先生用コード（B1）、問題の内容（B3。教師モードで変えます。手で書きかえないでください）
 *   引っこし … パスキーと、あずかっているデータ。自動で作られます。手で書きかえないでください
 */

/** この受け取り口の版。変えたら数を上げて、新しいバージョンでデプロイし直す */
const VERSION = 2;
const SH_CONF = '設定';

function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss.getSheetByName(SH_CONF)) {
    const ch = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let key = '';
    for (let i = 0; i < 10; i++) key += ch[Math.floor(Math.random() * ch.length)];
    const s = ss.insertSheet(SH_CONF);
    s.getRange('B1:B3').setNumberFormat('@');
    s.getRange('A1:B1').setValues([['先生用コード', key]]);
    s.getRange('A2').setValue('教師モードを開くコードです。児童には教えないでください。変えるときはB1を書きかえます。');
    s.getRange('A3').setValue('問題の内容');
  }
  Logger.log('準備ができました。「設定」シートのB1が先生用コードです。');
}
function conf_() { return SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SH_CONF); }
function cache_() { return CacheService.getScriptCache(); }
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

function doGet() { return out_({ ok: true, app: 'manabi-town', v: VERSION }); }
function doPost(e) {
  let q;
  try { q = JSON.parse(e.postData.contents); } catch (_) { return out_({ ok: false, err: 'bad' }); }
  try {
    switch (q && q.a) {
      case 'cfg': return out_({ ok: true, c: cfg_() });
      case 'chk': return out_(teacher_(q, function () { return { ok: true, c: cfg_() }; }));
      case 'scf': return out_(teacher_(q, scf_));
      case 'pkc': return out_(pkc_(q));
      case 'pkg': return out_(pkg_(q));
      default: return out_({ ok: false, err: 'bad' });
    }
  } catch (err) { console.error(err); return out_({ ok: false, err: 'server' }); }
}

/** 先生用コードが合っているときだけ f を行う。10分間に10回まちがえると、しばらく受けつけない */
function teacher_(q, f) {
  const n = Number(cache_().get('miss') || 0);
  if (n >= 10) return { ok: false, err: 'locked' };
  const key = String(conf_().getRange('B1').getValue()).trim();
  if (!key || String(q.t || '').trim() !== key) {
    cache_().put('miss', String(n + 1), 600);
    Utilities.sleep(800);
    return { ok: false, err: 'key' };
  }
  return f(q);
}

/* 問題の内容は、ゲームの「設定コード」と同じ形の文字でしまう */
function okCfg_(c) { return typeof c === 'string' && c.length <= 3000 && /^MTK\.\d\.0(\.[a-f0-9]+){4}\.\d{1,2}\.[一-龠]*\.[01]$/.test(c); }
/** まだ決めていなければ空の文字（ゲームの最初の設定になる） */
function cfg_() {
  const hit = cache_().get('CFG');
  if (hit !== null) return hit;
  const s = conf_(), v = s ? String(s.getRange('B3').getValue()) : '', c = okCfg_(v) ? v : '';
  cache_().put('CFG', c, 21600);
  return c;
}
function scf_(q) {
  if (!okCfg_(q.c)) return { ok: false, err: 'bad' };
  const lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    conf_().getRange('B3').setValue(q.c);
    cache_().put('CFG', q.c, 21600);
  } finally { lock.releaseLock(); }
  return { ok: true };
}

/* ---------- 引っこし（ほかの端末で続きから遊ぶ） ----------
 * あんざんファイターズの受け取り口と同じ方法。7日たった分は、次にだれかがパスキーを作るときに消える */
const SH_MOVE = '引っこし', M_HEAD = ['パスキー', '作成日時', '期限', 'データ（さわらない）'];
const MOVE_DAYS = 7, CUT = 45000, CUTS = 8;
function move_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let s = ss.getSheetByName(SH_MOVE);
  if (!s) { s = ss.insertSheet(SH_MOVE); s.appendRow(M_HEAD); s.setFrozenRows(1); }
  return s;
}
function pkc_(q) {
  const d = typeof q.d === 'string' ? q.d : '';
  if (d.slice(0, 9) !== '{"g":"mt"') return { ok: false, err: 'bad' };
  if (d.length > CUT * CUTS) return { ok: false, err: 'big' };
  const lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    const made = Number(cache_().get('moves') || 0);
    if (made >= 300) return { ok: false, err: 'crowd' }; // いたずらで作り続けられないようにする
    cache_().put('moves', String(made + 1), 600);
    const sh = move_(), now = new Date(), last = sh.getLastRow();
    const v = last > 1 ? sh.getRange(2, 1, last - 1, 3).getValues() : [];
    let old = 0;
    while (old < v.length && !(v[old][2] instanceof Date && v[old][2] > now)) old++;
    if (old) { if (sh.getMaxRows() - 1 <= old) sh.insertRowsAfter(sh.getMaxRows(), 1); sh.deleteRows(2, old); }
    const have = new Set(v.map(function (x) { return String(x[0]); }));
    let k = '';
    do { k = ''; for (let i = 0; i < 10; i++) k += Math.floor(Math.random() * 10); } while (have.has('K' + k));
    const u = new Date(now.getTime() + MOVE_DAYS * 864e5), row = ['K' + k, now, u];
    for (let i = 0; i < d.length; i += CUT) row.push('~' + d.slice(i, i + CUT)); // 先頭の ~ は、数式と読まれないようにするため
    sh.appendRow(row);
    return { ok: true, k: k, u: u.getTime() };
  } finally { lock.releaseLock(); }
}
function pkg_(q) {
  const n = Number(cache_().get('miss_p') || 0);
  if (n >= 300) return { ok: false, err: 'locked' };
  const sh = move_(), last = sh.getLastRow(), k = String(q.k || '');
  if (/^\d{10}$/.test(k) && last > 1) {
    const i = sh.getRange(2, 1, last - 1, 3).getValues().findIndex(function (x) { return x[0] === 'K' + k && x[2] instanceof Date && x[2] > new Date(); });
    if (i >= 0) return { ok: true, d: sh.getRange(i + 2, 4, 1, sh.getLastColumn() - 3).getValues()[0].map(function (s) { return String(s).slice(1); }).join('') };
  }
  cache_().put('miss_p', String(n + 1), 600);
  return { ok: false, err: 'pass' };
}
