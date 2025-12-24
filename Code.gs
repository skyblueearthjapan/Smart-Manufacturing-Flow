/**
 * 生産工程表ビューア - サーバーサイドスクリプト
 *
 * Googleスプレッドシートの生産工程表をWebアプリで表示するためのGASコード
 */

const CONFIG = {
  // スプレッドシートID（設定済み）
  SPREADSHEET_ID: '1PbY621Y5w3gKT7cfMgPTxLDqK0mK_K-A33f78nd2llY',
  SHEET_NAME: '生産工程表',  // 見つからない場合は部分一致または最初のシートを使用

  // 固定範囲（確定）
  MAX_ROW: 1120,
  MAX_COL_LETTER: 'AUH',

  // 表示開始位置
  START_ROW: 29,        // 表が始まる行
  START_COL: 1,         // A列から

  // 固定表示
  FREEZE_COLS: 4,       // 左固定列数
  HEADER_ROWS: 2,       // 上固定行数（29行目＋30行目）

  // 過去日付判定
  DATE_HEADER_ROW_IN_VIEW: 1,     // 表示範囲内で日付が書いてある行（1行目=29行目）
  DATE_START_COL_LETTER: 'ALV'    // 日付列が始まる列
};

/**
 * WebアプリのエントリーポイントGET
 */
function doGet() {
  const t = HtmlService.createTemplateFromFile('index');
  t.config = CONFIG;
  return t.evaluate()
    .setTitle('生産工程表ビューア')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

/**
 * HTMLファイルをインクルードするためのヘルパー関数
 */
function include(filename) {
  return HtmlService.createHtmlOutputFromFile(filename).getContent();
}

/**
 * 列文字を列番号に変換（例: 'A' -> 1, 'AUH' -> 1230）
 */
function colLetterToNumber_(letters) {
  let n = 0;
  for (const ch of letters.toUpperCase()) {
    n = n * 26 + (ch.charCodeAt(0) - 64);
  }
  return n;
}

/**
 * デバッグ用：全シート名を取得（Apps Scriptエディタで実行して確認）
 */
function listAllSheets() {
  const ss = CONFIG.SPREADSHEET_ID
    ? SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID)
    : SpreadsheetApp.getActiveSpreadsheet();
  const sheets = ss.getSheets();
  const names = sheets.map(s => s.getName());
  Logger.log('全シート名: ' + JSON.stringify(names));
  return names;
}

/**
 * シートを取得（完全一致 → 部分一致 → 最初のシート）
 */
function findSheet_(ss, sheetName) {
  // 1. 完全一致
  let sh = ss.getSheetByName(sheetName);
  if (sh) return sh;

  // 2. 部分一致（シート名に「生産工程表」を含む）
  const sheets = ss.getSheets();
  for (const s of sheets) {
    if (s.getName().includes(sheetName) || sheetName.includes(s.getName())) {
      return s;
    }
  }

  // 3. 「生産」を含むシート
  for (const s of sheets) {
    if (s.getName().includes('生産')) {
      return s;
    }
  }

  // 4. 最初のシート
  return sheets[0] || null;
}

/**
 * スプレッドシートからデータを取得
 * @returns {Object} { values: string[][] }
 */
function getSheetData() {
  const ss = CONFIG.SPREADSHEET_ID
    ? SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID)
    : SpreadsheetApp.getActiveSpreadsheet();

  const sh = findSheet_(ss, CONFIG.SHEET_NAME);
  if (!sh) throw new Error('シートが見つかりません');

  const maxCol = colLetterToNumber_(CONFIG.MAX_COL_LETTER);

  const startRow = CONFIG.START_ROW;
  const startCol = CONFIG.START_COL;
  const numRows = CONFIG.MAX_ROW - startRow + 1;
  const numCols = maxCol - startCol + 1;

  const values = sh.getRange(startRow, startCol, numRows, numCols).getDisplayValues();
  return { values, sheetName: sh.getName() };
}
