// main.js
const { app, BrowserWindow, ipcMain, dialog, Menu } = require('electron');
const path = require('path');
const fs = require('fs');
const db = require('./js/database.js');

let mainWindow;

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1200,
        height: 800,
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
            preload: path.join(__dirname, 'preload.js')
        },
        icon: path.join(__dirname, 'assets/icon.png'),
        title: 'نظام قطع غيار الشاحنات',
        show: false
    });

    mainWindow.loadFile('src/index.html');

    mainWindow.once('ready-to-show', () => {
        mainWindow.show();
        mainWindow.maximize();
    });

    // قائمة التطبيق
    const menuTemplate = [
        {
            label: 'الملف',
            submenu: [
                {
                    label: 'مزامنة مع الخادم',
                    click: () => mainWindow.webContents.send('open-sync-page')
                },
                {
                    label: 'نسخ احتياطي',
                    click: () => mainWindow.webContents.send('backup-data')
                },
                { type: 'separator' },
                {
                    label: 'خروج',
                    click: () => app.quit()
                }
            ]
        },
        {
            label: 'عرض',
            submenu: [
                { role: 'reload' },
                { role: 'togglefullscreen' },
                { type: 'separator' },
                { role: 'zoomin' },
                { role: 'zoomout' },
                { role: 'resetzoom' }
            ]
        },
        {
            label: 'مساعدة',
            submenu: [
                {
                    label: 'أدوات المطور',
                    click: () => {
                        if (mainWindow) {
                            mainWindow.webContents.openDevTools();
                        }
                    }
                },
                { type: 'separator' },
                {
                    label: 'عن البرنامج',
                    click: () => {
                        dialog.showMessageBox(mainWindow, {
                            type: 'info',
                            title: 'عن البرنامج',
                            message: 'نظام إدارة قطع غيار الشاحنات\nالإصدار 2.0',
                            detail: 'تطبيق سطح مكتب يعمل بدون إنترنت\nيستخدم تخزين JSON محلي\nجميع الحقوق محفوظة © 2024'
                        });
                    }
                }
            ]
        }
    ];

    const menu = Menu.buildFromTemplate(menuTemplate);
    Menu.setApplicationMenu(menu);
}

app.whenReady().then(() => {
    createWindow();

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

// ====================== دوال قاعدة البيانات ======================

// جلب جميع السجلات
ipcMain.handle('db-get-all', async (event, { table, filters }) => {
    try {
        return db.getAll(table, filters);
    } catch (error) {
        console.error('db-get-all error:', error);
        return [];
    }
});

// جلب سجل بالمعرف
ipcMain.handle('db-get-by-id', async (event, { table, id }) => {
    try {
        return db.getById(table, id);
    } catch (error) {
        console.error('db-get-by-id error:', error);
        return null;
    }
});

// إنشاء سجل جديد
ipcMain.handle('db-create', async (event, { table, data }) => {
    try {
        return db.create(table, data);
    } catch (error) {
        console.error('db-create error:', error);
        return null;
    }
});

// تحديث سجل
ipcMain.handle('db-update', async (event, { table, id, data }) => {
    try {
        return db.update(table, id, data);
    } catch (error) {
        console.error('db-update error:', error);
        return null;
    }
});

// حذف سجل
ipcMain.handle('db-delete', async (event, { table, id }) => {
    try {
        return db.delete(table, id);
    } catch (error) {
        console.error('db-delete error:', error);
        return false;
    }
});

// بحث
ipcMain.handle('db-search', async (event, { table, fields, term }) => {
    try {
        return db.search(table, fields, term);
    } catch (error) {
        console.error('db-search error:', error);
        return [];
    }
});

// إحصائيات
ipcMain.handle('db-get-stats', async () => {
    try {
        return db.getStats();
    } catch (error) {
        console.error('db-get-stats error:', error);
        return {};
    }
});

// تصدير جميع البيانات
ipcMain.handle('db-export-all', async () => {
    try {
        return db.exportAllData();
    } catch (error) {
        console.error('db-export-all error:', error);
        return {};
    }
});

// استيراد جميع البيانات
ipcMain.handle('db-import-all', async (event, { data }) => {
    try {
        db.importData(data);
        return { success: true };
    } catch (error) {
        console.error('db-import-all error:', error);
        return { success: false, message: error.message };
    }
});

// ====================== دوال النسخ الاحتياطي ======================

// نسخ احتياطي
ipcMain.handle('backup-data', async () => {
    try {
        const backupPath = db.backup();
        return { success: true, path: backupPath };
    } catch (error) {
        console.error('backup-data error:', error);
        return { success: false, message: error.message };
    }
});

// استعادة نسخة
ipcMain.handle('restore-backup', async (event, { backupPath }) => {
    try {
        db.restoreBackup(backupPath);
        return { success: true };
    } catch (error) {
        console.error('restore-backup error:', error);
        return { success: false, message: error.message };
    }
});

// ====================== دوال المزامنة مع الخادم ======================

// تصدير إلى الخادم
ipcMain.handle('sync-to-server', async (event, { serverUrl, apiKey, localData }) => {
    try {
        // هنا يمكن إضافة كود إرسال البيانات إلى الخادم
        console.log('Sync to server:', { serverUrl, apiKey });
        return { success: true, message: 'تمت المزامنة بنجاح' };
    } catch (error) {
        console.error('sync-to-server error:', error);
        return { success: false, message: error.message };
    }
});

// استيراد من الخادم
ipcMain.handle('sync-from-server', async (event, { serverUrl, apiKey }) => {
    try {
        // هنا يمكن إضافة كود استقبال البيانات من الخادم
        console.log('Sync from server:', { serverUrl, apiKey });
        return { success: true, data: {} };
    } catch (error) {
        console.error('sync-from-server error:', error);
        return { success: false, message: error.message };
    }
});

// ====================== دوال الملفات العامة ======================

// حفظ ملف
ipcMain.handle('save-file', async (event, { content, filename }) => {
    try {
        const { filePath } = await dialog.showSaveDialog(mainWindow, {
            defaultPath: filename,
            filters: [
                { name: 'JSON Files', extensions: ['json'] },
                { name: 'All Files', extensions: ['*'] }
            ]
        });

        if (filePath) {
            fs.writeFileSync(filePath, content);
            return { success: true, path: filePath };
        }
        return { success: false, message: 'تم إلغاء العملية' };
    } catch (error) {
        console.error('save-file error:', error);
        return { success: false, message: error.message };
    }
});

// فتح ملف
ipcMain.handle('open-file', async (event, { filters }) => {
    try {
        const { filePaths } = await dialog.showOpenDialog(mainWindow, {
            properties: ['openFile'],
            filters: filters || [
                { name: 'JSON Files', extensions: ['json'] },
                { name: 'All Files', extensions: ['*'] }
            ]
        });

        if (filePaths && filePaths[0]) {
            const content = fs.readFileSync(filePaths[0], 'utf-8');
            return { success: true, path: filePaths[0], content };
        }
        return { success: false, message: 'لم يتم اختيار ملف' };
    } catch (error) {
        console.error('open-file error:', error);
        return { success: false, message: error.message };
    }
});

// ====================== دوال إضافية ======================

// فتح أدوات المطور
ipcMain.handle('open-dev-tools', () => {
    if (mainWindow) {
        mainWindow.webContents.openDevTools();
    }
});

// إعادة تحميل الصفحة
ipcMain.handle('reload-app', () => {
    if (mainWindow) {
        mainWindow.reload();
    }
});

// إغلاق التطبيق
ipcMain.handle('quit-app', () => {
    app.quit();
});