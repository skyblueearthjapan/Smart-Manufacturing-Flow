/**
 * 生産工程表ビューア - サーバーサイドスクリプト
 *
 * Googleスプレッドシートの生産工程表をWebアプリで表示するためのGASコード
 */

const CONFIG = {
  // ★ スプレッドシートIDは不要（このスクリプトが紐づいているスプレッドシートを自動で使用）
  // 別のスプレッドシートを使いたい場合のみ SPREADSHEET_ID を設定
  SPREADSHEET_ID: '',  // 空欄なら紐づいたスプレッドシートを使用
  SHEET_NAME: '生産工程表',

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
 * スプレッドシートからデータを取得
 * @returns {Object} { values: string[][] }
 */
function getSheetData() {
  // SPREADSHEET_ID が空なら紐づいたスプレッドシートを使用、設定されていればそのIDで開く
  const ss = CONFIG.SPREADSHEET_ID
    ? SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID)
    : SpreadsheetApp.getActiveSpreadsheet();
  const sh = ss.getSheetByName(CONFIG.SHEET_NAME);
  if (!sh) throw new Error('Sheet not found: ' + CONFIG.SHEET_NAME);

  const maxCol = colLetterToNumber_(CONFIG.MAX_COL_LETTER);

  const startRow = CONFIG.START_ROW;
  const startCol = CONFIG.START_COL;
  const numRows = CONFIG.MAX_ROW - startRow + 1;
  const numCols = maxCol - startCol + 1;

  const values = sh.getRange(startRow, startCol, numRows, numCols).getDisplayValues();
  return { values };
}
