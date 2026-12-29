const { app, BrowserWindow } = require('electron');
const path = require('path');

const URL_OFICIAL = 'https://' + 'calibrador-buzos-pc.netlify.app';

function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 1280,
    height: 820,
    icon: path.join(__dirname, 'icono.ico'),
    autoHideMenuBar: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true
    }
  });

  mainWindow.maximize();

  mainWindow.loadURL(URL_OFICIAL).catch(() => {
    mainWindow.loadFile('index.html');
  });
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
