import { app, BrowserWindow } from 'electron';
import path from 'path';
import { fileURLToPath } from 'url';
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
// More reliable way to detect production vs development
const isDev = process.env.NODE_ENV === 'development' || (!process.env.NODE_ENV && !app.isPackaged);
function createWindow() {
    // Create the browser window.
    const mainWindow = new BrowserWindow({
        show: false, // Don't show until we set it up
        autoHideMenuBar: true, // Hides the menu bar
        icon: isDev ? path.join(__dirname, '../build-assets/icon.png') : path.join(process.resourcesPath, 'build-assets/icon.png'),
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
            webSecurity: isDev ? false : true, // Disable web security in development for easier debugging
            preload: path.join(__dirname, 'preload.js'),
            // Windows-specific improvements
            experimentalFeatures: true,
            // Better font rendering on Windows
            backgroundThrottling: false,
            // Disable zoom functionality
            zoomFactor: 1.0,
            enableWebSQL: false,
        },
        // Windows-specific window options
        ...(process.platform === 'win32' && {
            titleBarStyle: 'hidden',
            frame: false,
            transparent: false,
            vibrancy: undefined, // Disable vibrancy on Windows
        }),
    });
    // Disable zoom functionality
    mainWindow.webContents.setZoomFactor(1.0);
    mainWindow.webContents.setVisualZoomLevelLimits(1, 1);
    // Prevent zoom shortcuts
    mainWindow.webContents.on('before-input-event', (event, input) => {
        // Block Ctrl/Cmd + Plus/Minus/0 (zoom shortcuts)
        if ((input.control || input.meta) && (input.key === '+' || input.key === '-' || input.key === '0')) {
            event.preventDefault();
        }
        // Block Ctrl/Cmd + mouse wheel zoom
        if ((input.control || input.meta) && input.type === 'mouseWheel') {
            event.preventDefault();
        }
    });
    // Hide menu bar completely and set full screen after window is ready
    mainWindow.once('ready-to-show', () => {
        mainWindow.setMenuBarVisibility(false); // Completely hides menu bar
        mainWindow.maximize();
        mainWindow.setKiosk(true);
        mainWindow.setFullScreen(true);
        mainWindow.show();
    });
    // Load the app
    if (isDev) {
        mainWindow.loadURL('http://localhost:5173');
        mainWindow.webContents.openDevTools();
    }
    else {
        // In production, determine the correct path based on whether app is packaged
        let indexPath;
        if (app.isPackaged) {
            // When packaged, the dist files are in the resources directory
            indexPath = path.join(process.resourcesPath, 'dist', 'index.html');
        }
        else {
            // When running from npm scripts (not packaged)
            indexPath = path.join(__dirname, '../dist/index.html');
        }
        mainWindow.loadFile(indexPath);
    }
    // Handle web security and CSP
    mainWindow.webContents.session.webRequest.onHeadersReceived((details, callback) => {
        callback({
            responseHeaders: {
                ...details.responseHeaders,
                'Content-Security-Policy': [
                    'default-src \'self\' \'unsafe-inline\' data: blob: ws://localhost:* http://localhost:* https://dev.api.gtech-ecom.gone.vn https://*.gtech-ecom.gone.vn;' +
                        'connect-src \'self\' https://dev.api.gtech-ecom.gone.vn https://*.gtech-ecom.gone.vn ws://localhost:* http://localhost:*;' +
                        'img-src \'self\' data: https: http:;' +
                        'font-src \'self\' data:;'
                ]
            }
        });
    });
    // Handle loading errors
    mainWindow.webContents.on('did-fail-load', (event, errorCode, errorDescription, validatedURL) => {
        console.error(`Failed to load: ${validatedURL} - ${errorDescription} (${errorCode})`);
        if (!isDev) {
            // In production, if the main page fails to load, show a simple error page
            mainWindow.loadURL(`data:text/html;charset=utf-8,
        <html>
          <body style="font-family: Arial, sans-serif; padding: 50px; text-align: center;">
            <h1>Application Error</h1>
            <p>Failed to load the application. Please check the installation and try again.</p>
            <p>Error: ${errorDescription}</p>
          </body>
        </html>
      `);
        }
    });
}
// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
app.whenReady().then(createWindow);
// Quit when all windows are closed, except on macOS.
app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});
app.on('activate', () => {
    // On macOS it's common to re-create a window in the app when the
    // dock icon is clicked and there are no other windows open.
    if (BrowserWindow.getAllWindows().length === 0) {
        createWindow();
    }
});
