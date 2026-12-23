/**
 * まなびタウン　教師モードの受け取り口（Google Apps Script）
 *
 * スプレッドシートの「拡張機能 → Apps Script」に貼りつけて使います。
 * はじめて使うときだけ、関数「setup」を実行してください。
 *
 * すること
 *   ・先生用コードを確かめる
 *   ・先生が決めた問題の内容をしまい、児童の端末にわたす
 * 児童の名前や記録は受け取りません。
 *
 * シート
 *   設定 … 先生用コード（B1）、問題の内容（B3。教師モードで変えます。手で書きかえないでください）
 */

/** この受け取り口の版。変えたら数を上げて、新しいバージョンでデプロイし直す */
const VERSION = 1;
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
