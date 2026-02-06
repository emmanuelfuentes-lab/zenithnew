/** 🚀 ZENITH-APEX V149.6 | STABILIZED FORGE UI + PROJECTION **/

const EXTERNAL_ID = "1AlaSjcAKQUGOi1MF-wJSCAXIwHKaGe36pdaChTrXC0Q";

function doGet() {
  return HtmlService.createTemplateFromFile('Index')
    .evaluate()
    .setTitle('Zenith Apex OS')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function loginUser(email, password) {
  const sheet = SpreadsheetApp.getActive().getSheetByName('Users');
  const data = sheet.getDataRange().getValues();

  for (let i = 1; i < data.length; i++) {
    if (data[i][0] === email && data[i][1] === password) {
      return { success: true, name: data[i][2], email };
    }
  }
  return { success: false, message: 'Invalid credentials' };
}

function registerUser(email, password) {
  const sheet = SpreadsheetApp.getActive().getSheetByName('Users');
  sheet.appendRow([email, password, email.split('@')[0]]);
  return { success: true };
}

function getTrackerData() {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    
    const getSheetJSON = (name) => {
      const s = ss.getSheetByName(name);
      if (!s || s.getLastRow() < 1) return { headers: [], rows: [] };
      const data = s.getDataRange().getDisplayValues();
      if (data.length < 2) return { headers: data[0] || [], rows: [] };
      
      let rows = data.slice(1).map((r, i) => ({ values: r, rowNum: i + 2 }));
      if (name === "History") rows.reverse();
      return { headers: data[0] || [], rows: rows };
    };

    const mainSheet = ss.getSheetByName("Lead Status");
    const getVal = (col) => {
      if (!mainSheet) return [];
      const r = mainSheet.getRange(2, col).getDataValidation();
      return r ? r.getCriteriaValues()[0] : [];
    };

    return {
      pipeline: getSheetJSON("Lead Status"),
      registry: getSheetJSON("Registry"),
      history: getSheetJSON("History"),
      dropdowns: { 
        colB: getVal(2), 
        colC: getVal(3), 
        colD: getVal(4), 
        binary: ["PROCESSING", "DONE"] 
      },
      logs: getLogs(),
      user: Session.getActiveUser().getEmail().split('@')[0].toUpperCase()
    };
  } catch(e) { 
    console.error(e);
    return { error: e.toString() }; 
  }
}

function createEntry(view, formData) {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) return "Queue Timeout";
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    if (view === 'pipeline') {
      const sheet = ss.getSheetByName('Lead Status');
      sheet.appendRow([formData.name, formData.colB, formData.colC, formData.colD, "", formData.status]);
      logAction(`FORGE_LEAD: ${formData.name}`);
    } else {
      const sheet = ss.getSheetByName('Registry');
      sheet.appendRow([formData.client, formData.gid, formData.qcCol, "0", formData.sRow, formData.eRow]);
      logAction(`FORGE_REG: ${formData.client}`);
    }
    return "Forge Success";
  } catch(e) { 
    return "Forge Fail: " + e.toString(); 
  } finally { 
    lock.releaseLock(); 
  }
}

function updateSheetCell(sheetName, rowNum, colNum, newValue) {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const s = ss.getSheetByName(sheetName);
    if (!s) return "Err: Sheet Not Found";
    
    s.getRange(rowNum, colNum + 1).setValue(newValue);
    
    // Logic for Teleporting rows between Pipeline and History
    if (colNum === 5) {
      const rowValues = s.getRange(rowNum, 1, 1, s.getLastColumn()).getValues()[0];
      if (sheetName === "Lead Status" && newValue === "DONE") {
        const historySheet = ss.getSheetByName("History") || ss.insertSheet("History");
        historySheet.appendRow(rowValues);
        s.deleteRow(rowNum); 
        logAction(`ARCHIVED: ${rowValues[0]}`); 
        return "Teleport";
      }
      if (sheetName === "History" && newValue === "PROCESSING") {
        const leadSheet = ss.getSheetByName("Lead Status") || ss.insertSheet("Lead Status");
        leadSheet.appendRow(rowValues);
        s.deleteRow(rowNum); 
        logAction(`RESTORED: ${rowValues[0]}`); 
        return "Teleport";
      }
    }
    logAction(`UPDATE: ${newValue}`); 
    return "OK";
  } catch(e) { return "Err: " + e.toString(); }
}

function deleteEntry(view, rowNum) {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheetMap = { 'pipeline': 'Lead Status', 'registry': 'Registry', 'history': 'History' };
    const s = ss.getSheetByName(sheetMap[view]);
    if (!s) return "Del Err: Sheet missing";
    
    const name = s.getRange(rowNum, 1).getValue();
    s.deleteRow(rowNum); 
    logAction(`ERASED: ${name}`); 
    return "Del OK";
  } catch(e) { return "Del Err"; }
}

function getNexusData() {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const regSheet = ss.getSheetByName("Registry");
    if (!regSheet || regSheet.getLastRow() < 2) return { totalQC: 0, clientData: {} };
    
    const regData = regSheet.getRange(2, 1, regSheet.getLastRow() - 1, 7).getDisplayValues();
    const extSS = SpreadsheetApp.openById(EXTERNAL_ID);
    const allSheets = extSS.getSheets();
    
    let totalQC = 0; 
    let clientData = {};
    
    regData.forEach(row => {
      const [client, gid, colLet, , sRow, eRow] = row;
      if (!gid || !colLet) return;
      
      const sheet = allSheets.find(s => s.getSheetId() == gid);
      if (sheet) {
        const data = sheet.getDataRange().getValues();
        const qcIdx = colToIdx(colLet);
        let sites = [];
        
        const start = (parseInt(sRow) - 1) || 1;
        const end = Math.min(data.length, (parseInt(eRow) || 500));
        
        for (let r = start; r < end; r++) {
          if (!data[r] || !data[r][1]) continue;
          let val = (data[r][qcIdx] === "PROCESSING") ? 1 : parseInt(data[r][qcIdx]);
          if (!isNaN(val) && val > 0) { 
            totalQC += val; 
            sites.push({ 
              loc: data[r][1], 
              qc: val, 
              url: `https://docs.google.com/spreadsheets/d/${EXTERNAL_ID}/edit#gid=${gid}` 
            }); 
          }
        }
        if (sites.length) clientData[client] = (clientData[client] || []).concat(sites);
      }
    });
    return { totalQC, clientData };
  } catch(e) {
    return { error: e.toString(), totalQC: 0, clientData: {} };
  }
}

function getHubDirectory() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const settingsSheet = ss.getSheetByName("Settings");
  if (!settingsSheet) return {};

  const data = settingsSheet.getDataRange().getValues();
  const directory = {};

  for (let i = 1; i < data.length; i++) {
    const [folderName, fileName, fileUrl] = data[i];
    if (!folderName || !fileName || !fileUrl) continue;

    if (!directory[folderName]) directory[folderName] = [];
    directory[folderName].push({ name: fileName, link: fileUrl });
  }
  return directory;
}

function logAction(msg) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const s = ss.getSheetByName("ActivityLog") || ss.insertSheet("ActivityLog");
  s.appendRow([new Date(), Session.getActiveUser().getEmail().split('@')[0].toUpperCase(), msg]);
}

function getLogs() {
  const s = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("ActivityLog");
  if (!s || s.getLastRow() < 1) return [];
  const startRow = Math.max(1, s.getLastRow() - 19);
  const numRows = Math.min(20, s.getLastRow());
  return s.getRange(startRow, 1, numRows, 3).getDisplayValues().reverse();
}

function colToIdx(l) { 
  let s = l.toString().toUpperCase(), n = 0; 
  for (let i = 0; i < s.length; i++) n = n * 26 + s.charCodeAt(i) - 64; 
  return n - 1; 
}