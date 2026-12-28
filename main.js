const { app, BrowserWindow } = require('electron');
const path = require('path');

function crearVentana() {
  const win = new BrowserWindow({
    width: 1360,
    height: 860,
    minWidth: 1024,
    minHeight: 700,
    icon: path.join(__dirname, 'icono.png'),
    autoHideMenuBar: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true
    }
  });
  win.maximize();
  win.loadFile('index.html');
}

app.whenReady().then(crearVentana);
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
