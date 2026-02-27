import { app, BrowserWindow, ipcMain } from 'electron';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { Low } from 'lowdb';
import { JSONFile } from 'lowdb/node';

const __dirname = dirname(fileURLToPath(import.meta.url));

// LowDB Setup
const file = join(app.getPath('userData'), 'db.json');
const adapter = new JSONFile(file);
const db = new Low(adapter, {
  settings: { password: null },
  diaries: [],
  poems: [],
  goals: { categories: [], years: {} },
  prayers: []
});

async function initDB() {
  await db.read();
  db.data ||= { 
    settings: { password: null }, 
    diaries: [], 
    poems: [], 
    goals: { categories: [], years: {} },
    prayers: []
  };
  await db.write();
}

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  // In production, app.isPackaged is true.
  // In development, we can check !app.isPackaged or if we are running via npm script
  const isDev = !app.isPackaged || process.env.npm_lifecycle_event === 'electron';
  const startUrl = isDev
    ? 'http://localhost:5173'
    : `file://${join(__dirname, '../dist/index.html')}`;

  mainWindow.loadURL(startUrl);
  
  if (isDev) {
    mainWindow.webContents.openDevTools();
  }
}

app.whenReady().then(async () => {
    await initDB();
    createWindow();

    // IPC Handlers
    ipcMain.handle('db-read', () => db.data);
    ipcMain.handle('db-write', async (event, data) => {
        db.data = data;
        await db.write();
        return true;
    });

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
