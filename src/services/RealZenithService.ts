// Real implementation connecting to Google Apps Script
// This expects to be running INSIDE the Google Web App container

declare global {
  interface Window {
    google: {
      script: {
        run: {
          withSuccessHandler: (callback: (data: any) => void) => {
            withFailureHandler: (callback: (err: any) => void) => any;
            [key: string]: any;
          };
        };
      };
    };
  }
}

export const ZenithService = {
  authenticate: (email: string, pass: string) => {
    return new Promise<any>((resolve, reject) => {
      // NOTE: You must add a 'loginUser(email, pass)' function to your Google Apps Script
      // that checks the 'Users' sheet and returns { success: true, name: '...' }
      if (typeof window.google === 'undefined') {
        console.warn('Google Script not found (Local Mode)');
        reject('GOOGLE_SCRIPT_NOT_FOUND');
        return;
      }
      window.google.script.run.
      withSuccessHandler(resolve).
      withFailureHandler(reject).
      loginUser(email, pass);
    });
  },

  register: (email: string, pass: string) => {
    return new Promise<any>((resolve, reject) => {
      // NOTE: You must add a 'registerUser(email, pass)' function to your Google Apps Script
      if (typeof window.google === 'undefined') {
        reject('GOOGLE_SCRIPT_NOT_FOUND');
        return;
      }
      window.google.script.run.
      withSuccessHandler(resolve).
      withFailureHandler(reject).
      registerUser(email, pass);
    });
  },

  getTrackerData: (email: string) => {
    return new Promise<any>((resolve, reject) => {
      if (typeof window.google === 'undefined') {
        reject('GOOGLE_SCRIPT_NOT_FOUND');
        return;
      }
      window.google.script.run.
      withSuccessHandler(resolve).
      withFailureHandler(reject).
      getTrackerData();
    });
  },

  createEntry: (view: string, formData: any, user: string) => {
    return new Promise<any>((resolve, reject) => {
      if (typeof window.google === 'undefined') {
        reject('GOOGLE_SCRIPT_NOT_FOUND');
        return;
      }
      window.google.script.run.
      withSuccessHandler(resolve).
      withFailureHandler(reject).
      createEntry(view, formData);
    });
  },

  updateSheetCell: (
  view: string,
  row: number,
  col: number,
  val: string,
  user: string) =>
  {
    // Map view names to sheet names to match GAS expectation
    const map = {
      pipeline: 'Lead Status',
      registry: 'Registry',
      history: 'History'
    };
    const realSheet = map[view as keyof typeof map] || view;

    return new Promise<any>((resolve, reject) => {
      if (typeof window.google === 'undefined') {
        reject('GOOGLE_SCRIPT_NOT_FOUND');
        return;
      }
      window.google.script.run.
      withSuccessHandler(resolve).
      withFailureHandler(reject).
      updateSheetCell(realSheet, row, col, val);
    });
  },

  deleteEntry: (view: string, row: number, user: string) => {
    return new Promise<any>((resolve, reject) => {
      if (typeof window.google === 'undefined') {
        reject('GOOGLE_SCRIPT_NOT_FOUND');
        return;
      }
      window.google.script.run.
      withSuccessHandler(resolve).
      withFailureHandler(reject).
      deleteEntry(view, row);
    });
  },

  getNexusData: () => {
    return new Promise<any>((resolve, reject) => {
      if (typeof window.google === 'undefined') {
        reject('GOOGLE_SCRIPT_NOT_FOUND');
        return;
      }
      window.google.script.run.
      withSuccessHandler(resolve).
      withFailureHandler(reject).
      getNexusData();
    });
  },

  getHubDirectory: () => {
    return new Promise<any>((resolve, reject) => {
      if (typeof window.google === 'undefined') {
        reject('GOOGLE_SCRIPT_NOT_FOUND');
        return;
      }
      window.google.script.run.
      withSuccessHandler(resolve).
      withFailureHandler(reject).
      getHubDirectory();
    });
  }
};