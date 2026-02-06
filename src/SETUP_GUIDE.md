
# Zenith Apex OS - Google Apps Script Integration Guide

This guide explains how to connect the React frontend to your Google Sheets backend using Google Apps Script (GAS).

## Phase 1: Google Sheet Setup

1.  Create a new Google Sheet.
2.  Rename the spreadsheet to **"Zenith Apex Database"** (or similar).
3.  Create the following tabs (sheets) with these exact names and header rows (Row 1):

    *   **Lead Status** (Pipeline)
        *   Headers: `NAME`, `CLIENT`, `DEPOT`, `STAGE`, `NOTES`, `STATUS`
    *   **Registry**
        *   Headers: `CLIENT`, `GID`, `QC_COL`, `IGNORED`, `START_ROW`, `END_ROW`
    *   **History**
        *   Headers: `NAME`, `CLIENT`, `DEPOT`, `STAGE`, `NOTES`, `STATUS`
    *   **ActivityLog**
        *   Headers: `TIMESTAMP`, `USER`, `ACTION`
    *   **Settings**
        *   Headers: `FOLDER`, `FILE_NAME`, `URL`
    *   **Users** (For Authentication)
        *   Headers: `EMAIL`, `PASSWORD`, `NAME`
        *   *Add yourself manually first: `your@email.com`, `password123`, `YOUR NAME`*

## Phase 2: Google Apps Script Deployment

1.  In your Google Sheet, go to **Extensions > Apps Script**.
2.  Delete any code in `Code.gs` and paste your original `ZENITH-APEX` script code.
3.  **IMPORTANT**: You must add the `doPost` or modify `doGet` to serve the React app if you plan to host it within Google, OR enable CORS if hosting externally (advanced).
    *   *For this guide, we assume you are hosting the React App on Vercel/Netlify and using a wrapper or simply pasting the build.*
    *   **Simpler Approach**: Use the provided `GoogleAppsScriptService.ts` logic which assumes the React app runs *inside* the Google Apps Script HTML service.

4.  **Deploy**:
    *   Click **Deploy > New Deployment**.
    *   Select type: **Web App**.
    *   Execute as: **Me**.
    *   Who has access: **Anyone** (or "Anyone with Google Account" if internal).
    *   Click **Deploy**.

## Phase 3: Connecting React to GAS

The current project uses a mock service (`ZenithService.ts`) to simulate the backend so it works in the browser immediately. To connect to the real script:

### 1. The "Google" Global Object
When running inside a Google Web App, the `google.script.run` object is automatically available. In React (local development), it is not.

### 2. Switch to the Real Service
I have created a file `services/RealZenithService.ts` (see code below). You need to swap the import in `components/ZenithOS.tsx` and `components/CyberpunkLoader.tsx`.

**Change this:**
```typescript
import { ZenithService } from '../services/ZenithService'
```

**To this:**
```typescript
import { ZenithService } from '../services/RealZenithService'
```

### 3. Building for Production
Google Apps Script requires a **single HTML file** containing all CSS and JS.

1.  Run `npm run build` in this project.
2.  You will get an `index.html` and assets.
3.  You need a tool like `vite-plugin-singlefile` or a post-build script to inline all JS/CSS into the HTML.
4.  Copy the content of that final `index.html`.
5.  Paste it into a file named `Index.html` inside your Google Apps Script editor.
6.  Deploy again.

## Phase 4: Troubleshooting

*   **"google is not defined"**: This happens if you run the app locally (localhost). You must mock `google.script.run` locally or only test the real backend when deployed to GAS.
*   **Authentication Fails**: Ensure your "Users" sheet has the correct columns and data.
*   **Styles Missing**: Ensure `tailwind.config.js` styles were properly built and inlined into the HTML.

---

## Appendix: The Real Service Code

Copy this into `src/services/RealZenithService.ts`:

```typescript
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
      // You need to add a 'loginUser' function to your Google Apps Script!
      // Or use getTrackerData to fetch user list and check locally (less secure but easier)
      window.google.script.run
        .withSuccessHandler(resolve)
        .withFailureHandler(reject)
        .loginUser(email, pass); 
    });
  },

  register: (email: string, pass: string) => {
    return new Promise<any>((resolve, reject) => {
      window.google.script.run
        .withSuccessHandler(resolve)
        .withFailureHandler(reject)
        .registerUser(email, pass); // Needs to be added to GAS
    });
  },

  getTrackerData: (email: string) => {
    return new Promise<any>((resolve, reject) => {
      window.google.script.run
        .withSuccessHandler(resolve)
        .withFailureHandler(reject)
        .getTrackerData();
    });
  },

  createEntry: (view: string, formData: any, user: string) => {
    return new Promise<any>((resolve, reject) => {
      window.google.script.run
        .withSuccessHandler(resolve)
        .withFailureHandler(reject)
        .createEntry(view, formData);
    });
  },

  updateSheetCell: (sheetName: string, row: number, col: number, val: string, user: string) => {
    // Map view names to sheet names if necessary, or pass view directly
    const map = { 'pipeline': 'Lead Status', 'registry': 'Registry', 'history': 'History' };
    const realSheet = map[sheetName as keyof typeof map] || sheetName;
    
    return new Promise<any>((resolve, reject) => {
      window.google.script.run
        .withSuccessHandler(resolve)
        .withFailureHandler(reject)
        .updateSheetCell(realSheet, row, col, val);
    });
  },

  deleteEntry: (view: string, row: number, user: string) => {
    return new Promise<any>((resolve, reject) => {
      window.google.script.run
        .withSuccessHandler(resolve)
        .withFailureHandler(reject)
        .deleteEntry(view, row);
    });
  },
  
  getNexusData: () => {
    return new Promise<any>((resolve, reject) => {
      window.google.script.run
        .withSuccessHandler(resolve)
        .withFailureHandler(reject)
        .getNexusData();
    });
  },

  getHubDirectory: () => {
    return new Promise<any>((resolve, reject) => {
      window.google.script.run
        .withSuccessHandler(resolve)
        .withFailureHandler(reject)
        .getHubDirectory();
    });
  }
};
```
