// Simulating the Google Apps Script Backend
// This service manages the "Spreadsheet" state in localStorage to persist data

interface SheetRow {
  [key: string]: any;
}

interface User {
  email: string;
  password: string; // In a real app, this would be hashed
  name: string;
}

// Initial Mock Data
const INITIAL_DATA = {
  users: [
  { email: 'admin@arasaka.com', password: 'admin', name: 'SABURO ARASAKA' },
  { email: 'v@afterlife.biz', password: 'johnny', name: 'V' }],

  leadStatus: [
  ['NAME', 'CLIENT', 'DEPOT', 'STAGE', 'NOTES', 'STATUS'],
  [
  'PROJECT_CYNOSURE',
  'ARASAKA',
  'SECURE_VAULT',
  'ALPHA',
  'CRITICAL_ASSET',
  'PROCESSING'],

  [
  'BLACKWALL_GATEWAY',
  'NETWATCH',
  'CYBERSPACE',
  'BETA',
  'UNSTABLE',
  'PROCESSING'],

  ['RELIC_2.0', 'ARASAKA', 'LAB_04', 'FINAL', 'READY_FOR_DEPLOY', 'DONE']],

  registry: [
  ['CLIENT', 'GID', 'QC_COL', 'IGNORED', 'START_ROW', 'END_ROW'],
  [
  'ARASAKA',
  '1AlaSjcAKQUGOi1MF-wJSCAXIwHKaGe36pdaChTrXC0Q',
  'C',
  '0',
  '2',
  '500'],

  [
  'MILITECH',
  '1AlaSjcAKQUGOi1MF-wJSCAXIwHKaGe36pdaChTrXC0Q',
  'D',
  '0',
  '2',
  '500']],


  history: [
  ['NAME', 'CLIENT', 'DEPOT', 'STAGE', 'NOTES', 'STATUS'],
  ['OLD_WAR_DATA', 'MILITECH', 'ARCHIVE', 'FINAL', 'CLASSIFIED', 'DONE']],

  activityLog: [[new Date().toISOString(), 'SYSTEM', 'System Initialized']],
  settings: [
  ['FOLDER', 'FILE_NAME', 'URL'],
  ['CLASSIFIED', 'PROJECT_ORION', 'https://example.com/orion'],
  ['PUBLIC', 'NIGHT_CITY_MAP', 'https://example.com/map']]

};

class ZenithServiceImpl {
  private data: typeof INITIAL_DATA;

  constructor() {
    const stored = localStorage.getItem('ZENITH_DB');
    if (stored) {
      this.data = JSON.parse(stored);
    } else {
      this.data = JSON.parse(JSON.stringify(INITIAL_DATA));
      this.save();
    }
  }

  private save() {
    localStorage.setItem('ZENITH_DB', JSON.stringify(this.data));
  }

  private logAction(user: string, msg: string) {
    this.data.activityLog.push([new Date().toISOString(), user, msg]);
    this.save();
  }

  // --- Authentication ---

  async authenticate(
  email: string,
  pass: string)
  : Promise<{success: boolean;name?: string;error?: string;}> {
    // Simulate network delay
    await new Promise((r) => setTimeout(r, 800));

    const user = this.data.users.find(
      (u) => u.email.toLowerCase() === email.toLowerCase()
    );

    if (!user) return { success: false, error: 'USER_NOT_FOUND_404' };
    if (user.password !== pass)
    return { success: false, error: 'INVALID_CREDENTIALS_401' };

    this.logAction(user.name, 'LOGIN_SUCCESS');
    return { success: true, name: user.name };
  }

  async register(
  email: string,
  pass: string)
  : Promise<{success: boolean;name?: string;error?: string;}> {
    await new Promise((r) => setTimeout(r, 800));

    if (
    this.data.users.find((u) => u.email.toLowerCase() === email.toLowerCase()))
    {
      return { success: false, error: 'USER_EXISTS_409' };
    }

    const name = email.
    split('@')[0].
    split(/[._]/).
    map((p) => p.toUpperCase()).
    join(' ');
    this.data.users.push({ email, password: pass, name });
    this.save();

    this.logAction(name, 'USER_REGISTERED');
    return { success: true, name };
  }

  // --- Data Retrieval (getTrackerData) ---

  async getTrackerData(userEmail: string) {
    const userName = userEmail.split('@')[0].toUpperCase();

    const formatSheet = (rows: string[][], isHistory = false) => {
      if (rows.length < 2) return { headers: rows[0] || [], rows: [] };
      let dataRows = rows.slice(1).map((r, i) => ({ values: r, rowNum: i + 2 })); // 1-based index + header
      if (isHistory) dataRows.reverse();
      return { headers: rows[0], rows: dataRows };
    };

    return {
      pipeline: formatSheet(this.data.leadStatus),
      registry: formatSheet(this.data.registry),
      history: formatSheet(this.data.history, true),
      dropdowns: {
        colB: ['ARASAKA', 'MILITECH', 'KANG_TAO', 'NETWATCH'], // Mock dropdowns
        colC: ['NIGHT_CITY', 'ORBITAL', 'BADLANDS', 'CYBERSPACE'],
        colD: ['ALPHA', 'BETA', 'FINAL', 'ARCHIVED'],
        binary: ['PROCESSING', 'DONE']
      },
      logs: this.data.activityLog.
      slice(-20).
      reverse().
      map((l) => {
        // Format date to HH:MM:SS
        const d = new Date(l[0]);
        return [`[LOG] ${d.toLocaleTimeString()}`, l[1], l[2]];
      }),
      user: userName
    };
  }

  // --- CRUD Operations ---

  async createEntry(
  view: 'pipeline' | 'registry',
  formData: any,
  user: string)
  {
    if (view === 'pipeline') {
      this.data.leadStatus.push([
      formData.name,
      formData.colB,
      formData.colC,
      formData.colD,
      '',
      formData.status]
      );
      this.logAction(user, `FORGE_LEAD: ${formData.name}`);
    } else {
      this.data.registry.push([
      formData.client,
      formData.gid,
      formData.qcCol,
      '0',
      formData.sRow,
      formData.eRow]
      );
      this.logAction(user, `FORGE_REG: ${formData.client}`);
    }
    this.save();
    return 'Forge Success';
  }

  async updateSheetCell(
  view: 'pipeline' | 'registry' | 'history',
  rowNum: number,
  colIdx: number,
  newValue: string,
  user: string)
  {
    // rowNum is 1-based index from the sheet representation
    const arrayIdx = rowNum - 1;

    let targetSheet: string[][] | null = null;
    let sheetName = '';

    if (view === 'pipeline') {
      targetSheet = this.data.leadStatus;
      sheetName = 'Lead Status';
    } else if (view === 'registry') {
      targetSheet = this.data.registry;
      sheetName = 'Registry';
    } else if (view === 'history') {
      targetSheet = this.data.history;
      sheetName = 'History';
    }

    if (!targetSheet || !targetSheet[arrayIdx]) return 'Err: Row Not Found';

    // Update the value
    targetSheet[arrayIdx][colIdx] = newValue;

    // Logic for Teleporting rows (Pipeline <-> History)
    // Column 5 (index 5) is STATUS
    if (colIdx === 5) {
      const rowValues = [...targetSheet[arrayIdx]];

      if (view === 'pipeline' && newValue === 'DONE') {
        // Move to History
        this.data.history.push(rowValues);
        this.data.leadStatus.splice(arrayIdx, 1);
        this.logAction(user, `ARCHIVED: ${rowValues[0]}`);
        this.save();
        return 'Teleport';
      }

      if (view === 'history' && newValue === 'PROCESSING') {
        // Move to Pipeline
        this.data.leadStatus.push(rowValues);
        this.data.history.splice(arrayIdx, 1);
        this.logAction(user, `RESTORED: ${rowValues[0]}`);
        this.save();
        return 'Teleport';
      }
    }

    this.logAction(user, `UPDATE: ${newValue}`);
    this.save();
    return 'OK';
  }

  async deleteEntry(
  view: 'pipeline' | 'registry' | 'history',
  rowNum: number,
  user: string)
  {
    const arrayIdx = rowNum - 1;
    let targetSheet: string[][] | null = null;

    if (view === 'pipeline') targetSheet = this.data.leadStatus;else
    if (view === 'registry') targetSheet = this.data.registry;else
    if (view === 'history') targetSheet = this.data.history;

    if (!targetSheet || !targetSheet[arrayIdx]) return 'Del Err';

    const name = targetSheet[arrayIdx][0];
    targetSheet.splice(arrayIdx, 1);

    this.logAction(user, `ERASED: ${name}`);
    this.save();
    return 'Del OK';
  }

  // --- Nexus / Hub Data ---

  async getNexusData() {
    // In a real app, this would fetch from external sheets.
    // Here we mock the aggregation logic based on the Registry.

    let totalQC = 0;
    const clientData: Record<string, any[]> = {};

    // Mock external data source
    const MOCK_EXTERNAL_DATA = [
    { loc: 'TOWER_HQ', qc: 99 },
    { loc: 'DOCKS', qc: 85 },
    { loc: 'BADLANDS_OUTPOST', qc: 45 },
    { loc: 'ORBITAL_STATION', qc: 100 }];


    this.data.registry.slice(1).forEach((row) => {
      const [client, gid, colLet] = row;
      // Simulate finding data for this client
      // We'll just assign random mock data for demo purposes
      const sites = MOCK_EXTERNAL_DATA.map((d) => ({
        ...d,
        qc: Math.floor(Math.random() * 100), // Randomize slightly to show "Real-time"
        url: '#'
      }));

      const validSites = sites.filter((s) => s.qc > 0);
      totalQC += validSites.reduce((acc, s) => acc + s.qc, 0);

      if (validSites.length) {
        clientData[client] = (clientData[client] || []).concat(validSites);
      }
    });

    return { totalQC, clientData };
  }

  async getHubDirectory() {
    const directory: Record<string, any[]> = {};
    this.data.settings.slice(1).forEach((row) => {
      const [folder, name, url] = row;
      if (!directory[folder]) directory[folder] = [];
      directory[folder].push({ name, link: url });
    });
    return directory;
  }
}

export const ZenithService = new ZenithServiceImpl();