import { app, BrowserWindow } from "electron";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const APP_NAME = "Deskmate";
const DEV_SERVER_URL = "http://127.0.0.1:5173";

let dashboardWindow = null;

// APPLICATION CONFIGURATION

app.setName(APP_NAME);

const isDevelopment = !app.isPackaged;

// DASHBOARD WINDOW

function createDashboardWindow() {
  if (dashboardWindow && !dashboardWindow.isDestroyed()) {
    dashboardWindow.focus();
    return dashboardWindow;
  }

  dashboardWindow = new BrowserWindow({
    width: 1100,
    height: 680,

    minWidth: 800,
    minHeight: 550,

    maxWidth: 1366,
    maxHeight: 768,

    center: true,
    show: false,
    backgroundColor: "#0c0c0d",

    title: APP_NAME,
    autoHideMenuBar: true,

    webPreferences: {
      preload: path.join(__dirname, "preload.js"),

      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  // Show window when ready
  dashboardWindow.once("ready-to-show", () => {
    dashboardWindow?.show();
  });

  // Prevent unwanted new windows
  dashboardWindow.webContents.setWindowOpenHandler(() => {
    return { action: "deny" };
  });

  // Load application
  if (isDevelopment) {
    dashboardWindow.loadURL(DEV_SERVER_URL);
  } else {
    dashboardWindow.loadFile(path.join(__dirname, "../dist/index.html"));
  }

  dashboardWindow.on("closed", () => {
    dashboardWindow = null;
  });

  return dashboardWindow;
}

// application lifecycle

const gotSingleInstanceLock = app.requestSingleInstanceLock();

if (!gotSingleInstanceLock) {
  app.quit();
} else {
  app.on("second-instance", () => {
    if (dashboardWindow) {
      if (dashboardWindow.isMinimized()) {
        dashboardWindow.restore();
      }

      dashboardWindow.focus();
    } else {
      createDashboardWindow();
    }
  });

  app.whenReady().then(() => {
    createDashboardWindow();

    app.on("activate", () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        createDashboardWindow();
      }
    });
  });

  app.on("window-all-closed", () => {
    // Deskmate currently targets Linux and Windows.
    app.quit();
  });
}
