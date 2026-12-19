// 買いたいものリスト：スプレッドシート読み書き用プログラム
// このファイルの中身を、スプレッドシートの「拡張機能 → Apps Script」に貼り付けて使います。

// 合言葉はコードに書かず、スクリプトプロパティ「TOKEN」に保存します。
// 初回は関数「setupToken」を一度実行すると、ランダムな合言葉が作られて実行ログに表示されます。
// （プロジェクトの設定 → スクリプト プロパティ で、自分で決めた値を入れてもかまいません）
function getToken_() {
  return PropertiesService.getScriptProperties().getProperty('TOKEN') || '';
}

function setupToken() {
  const props = PropertiesService.getScriptProperties();
  let token = props.getProperty('TOKEN');
  if (!token) {
    token = Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '').slice(0, 8);
    props.setProperty('TOKEN', token);
  }
  Logger.log('合言葉: ' + token);
}

// 合言葉が未設定なら、どのリクエストも通さない
function checkToken_(t) {
  const token = getToken_();
  return token.length >= 16 && t === token;
}

const LIST_SHEET = 'リスト';
const BOUGHT_SHEET = '購入済み';
const PRIORITIES = ['最優先', '高', '中', '低'];

// GET: 欲しいもの（items）と購入済み（bought）を返す
function doGet(e) {
  if (!e || !e.parameter || !checkToken_(e.parameter.token)) return reply_({ ok: false, error: 'token' });
  return reply_({ ok: true, items: readItems_(), bought: readBought_() });
}

// POST の中身（どれも省略可）
//   items        … 欲しいものリストを丸ごと書き換え
//   bought       … 購入済みを丸ごと書き換え
//   appendBought … 購入済みの最後に追加（「購入した」操作）
//   appendItems  … 欲しいものリストの最後に追加（「リストに戻す」操作）
function doPost(e) {
  let body;
  try { body = JSON.parse(e.postData.contents); } catch (err) { return reply_({ ok: false, error: 'json' }); }
  if (!body || !checkToken_(body.token)) return reply_({ ok: false, error: 'token' });
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    if (Array.isArray(body.items)) writeRows_(LIST_SHEET, body.items.map(itemRow_));
    if (Array.isArray(body.bought)) writeRows_(BOUGHT_SHEET, body.bought.map(boughtRow_));
    if (Array.isArray(body.appendBought)) appendRows_(BOUGHT_SHEET, body.appendBought.map(boughtRow_));
    if (Array.isArray(body.appendItems)) appendRows_(LIST_SHEET, body.appendItems.map(itemRow_));
  } finally {
    lock.releaseLock();
  }
  return reply_({ ok: true, items: readItems_(), bought: readBought_() });
}

const COLS = 7;
const HEADERS = {
  'リスト': ['優先度', 'カテゴリ', 'メーカー', '品名', '金額', 'メモ', 'サブカテゴリ'],
  '購入済み': ['購入日', 'カテゴリ', 'メーカー', '品名', '金額', 'メモ', 'サブカテゴリ']
};

function sheet_(name) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.getRange(1, 1, 1, COLS).setValues([HEADERS[name]]).setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  return sh;
}

function rows_(name) {
  const sh = sheet_(name);
  const n = sh.getLastRow() - 1;
  if (n < 1) return [];
  return sh.getRange(2, 1, n, COLS).getValues().filter(r => r.join('') !== '');
}

const money_ = v => Math.max(0, Number(String(v).replace(/[^\d.]/g, '')) || 0);

function readItems_() {
  return rows_(LIST_SHEET).map(r => {
    const p = PRIORITIES.indexOf(String(r[0]).trim());
    return { pr: p >= 0 ? p + 1 : 3, cat: String(r[1]), maker: String(r[2]), name: String(r[3]), price: money_(r[4]), memo: String(r[5]), sub: String(r[6]) };
  });
}

function readBought_() {
  const tz = SpreadsheetApp.getActiveSpreadsheet().getSpreadsheetTimeZone();
  return rows_(BOUGHT_SHEET).map(r => {
    let d = r[0];
    if (d instanceof Date) d = Utilities.formatDate(d, tz, 'yyyy-MM-dd');
    else d = String(d).replace(/\//g, '-');
    return { date: d, cat: String(r[1]), maker: String(r[2]), name: String(r[3]), price: money_(r[4]), memo: String(r[5]), sub: String(r[6]) };
  });
}

// 「=」などで始まる文字が数式として動かないように、先頭に ' を付ける
function safeText_(v, max) {
  const s = String(v == null ? '' : v).slice(0, max || 500);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function itemRow_(x) {
  return [PRIORITIES[(Number(x.pr) || 3) - 1] || '中', safeText_(x.cat), safeText_(x.maker), safeText_(x.name), Math.max(0, Number(x.price) || 0), safeText_(x.memo, 2000), safeText_(x.sub)];
}

function boughtRow_(x) {
  const m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(String(x.date || ''));
  const d = m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : new Date();
  return [d, safeText_(x.cat), safeText_(x.maker), safeText_(x.name), Math.max(0, Number(x.price) || 0), safeText_(x.memo, 2000), safeText_(x.sub)];
}

function writeRows_(name, rows) {
  const sh = sheet_(name);
  const last = sh.getLastRow();
  if (last > 1) sh.getRange(2, 1, last - 1, COLS).clearContent();
  rows = rows.slice(0, 5000);
  if (rows.length) sh.getRange(2, 1, rows.length, COLS).setValues(rows);
}

function appendRows_(name, rows) {
  if (!rows.length) return;
  const sh = sheet_(name);
  let last = sh.getLastRow();
  // 途中の空行の後ろではなく、データの最後の行の次に追加する
  while (last > 1 && sh.getRange(last, 1, 1, COLS).getValues()[0].join('') === '') last--;
  sh.getRange(last + 1, 1, rows.length, COLS).setValues(rows);
}

function reply_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
