const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('node:path');

// Handle creating/removing shortcuts on Windows when installing/uninstalling.
if (require('electron-squirrel-startup')) {
  app.quit();
}

let mainWindow = null;
let authWindow = null;

const createAuthWindow = () => {
  authWindow = new BrowserWindow({
    width: 900,
    height: 700,
    resizable: false,
    webPreferences: {
      preload: AUTH_WINDOW_PRELOAD_WEBPACK_ENTRY,
      nodeIntegration: false,
      contextIsolation: true,
      webSecurity: false,
    },
  });

  authWindow.loadURL(AUTH_WINDOW_WEBPACK_ENTRY);
  authWindow.setMenu(null);

  // Set CSP to allow connections to localhost:8000
  authWindow.webContents.session.webRequest.onHeadersReceived((details, callback) => {
    callback({
      responseHeaders: {
        ...details.responseHeaders,
        'Content-Security-Policy': ["default-src 'self' 'unsafe-inline' 'unsafe-eval' data: http://localhost:*; connect-src 'self' http://localhost:* ws://localhost:*; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: http: https:;"]
      }
    });
  });
  
  // Open DevTools in development
  if (process.env.NODE_ENV === 'development') {
    authWindow.webContents.openDevTools();
  }

  authWindow.on('closed', () => {
    authWindow = null;
  });
};

const createMainWindow = () => {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    webPreferences: {
      preload: MAIN_WINDOW_PRELOAD_WEBPACK_ENTRY,
      nodeIntegration: false,
      contextIsolation: true,
      webSecurity: false,
    },
  });

  mainWindow.loadURL(MAIN_WINDOW_WEBPACK_ENTRY);
  
  // Open DevTools in development
  if (process.env.NODE_ENV === 'development') {
    mainWindow.webContents.openDevTools();
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
};

// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
// Some APIs can only be used after this event occurs.
app.whenReady().then(() => {
  createAuthWindow();

  // On OS X it's common to re-create a window in the app when the
  // dock icon is clicked and there are no other windows open.
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      if (authWindow) {
        createAuthWindow();
      } else {
        createMainWindow();
      }
    }
  });
});

// IPC handlers for authentication
ipcMain.handle('login-success', (event, userData) => {
  if (authWindow) {
    authWindow.close();
  }
  createMainWindow();
  return { success: true };
});

// IPC handler for bullet inspection
ipcMain.handle('inspect-bullet', async (event, imageData, fileName) => {
  try {
    const FormData = require('form-data');
    const http = require('http');
    const fs = require('fs');
    const path = require('path');
    
    // Convert base64 to buffer
    const base64Data = imageData.replace(/^data:image\/\w+;base64,/, '');
    const buffer = Buffer.from(base64Data, 'base64');
    
    // Create a temporary file
    const tempDir = path.join(app.getPath('temp'), 'ai-inspection');
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
    }
    
    const tempFilePath = path.join(tempDir, fileName || 'bullet.jpg');
    fs.writeFileSync(tempFilePath, buffer);
    
    // Create form data
    const form = new FormData();
    form.append('image', fs.createReadStream(tempFilePath));
    form.append('employeeId', 'system');
    form.append('employeeName', 'System User');
    
    // Get form data as buffer
    const formHeaders = form.getHeaders();
    
    // Create a promise wrapper for the http request
    const result = await new Promise((resolve, reject) => {
      const options = {
        hostname: 'localhost',
        port: 5000,
        path: '/api/inspect-bullet',
        method: 'POST',
        headers: formHeaders
      };
      
      const req = http.request(options, (res) => {
        let data = '';
        
        res.on('data', (chunk) => {
          data += chunk;
        });
        
        res.on('end', () => {
          try {
            if (res.statusCode !== 200 && res.statusCode !== 201) {
              reject(new Error(`HTTP ${res.statusCode}: ${data}`));
            } else {
              resolve(JSON.parse(data));
            }
          } catch (e) {
            reject(new Error(`Failed to parse response: ${e.message}`));
          }
        });
      });
      
      req.on('error', (error) => {
        reject(error);
      });
      
      // Pipe the form data to the request
      form.pipe(req);
    });
    
    // Clean up temp file
    fs.unlinkSync(tempFilePath);
    
    return result;
  } catch (error) {
    console.error('Bullet inspection error:', error);
    throw error;
  }
});

ipcMain.handle('logout', () => {
  if (mainWindow) {
    mainWindow.close();
  }
  createAuthWindow();
  return { success: true };
});

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// In this file you can include the rest of your app's specific main process
// code. You can also put them in separate files and import them here.
