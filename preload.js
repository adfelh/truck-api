// preload.js
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
    // دوال قاعدة البيانات
    dbGetAll: (table, filters) => ipcRenderer.invoke('db-get-all', { table, filters }),
    dbGetById: (table, id) => ipcRenderer.invoke('db-get-by-id', { table, id }),
    dbCreate: (table, data) => ipcRenderer.invoke('db-create', { table, data }),
    dbUpdate: (table, id, data) => ipcRenderer.invoke('db-update', { table, id, data }),
    dbDelete: (table, id) => ipcRenderer.invoke('db-delete', { table, id }),
    dbSearch: (table, fields, term) => ipcRenderer.invoke('db-search', { table, fields, term }),
    dbGetStats: () => ipcRenderer.invoke('db-get-stats'),
    dbBackup: () => ipcRenderer.invoke('db-backup'),
    dbRestore: (backupPath) => ipcRenderer.invoke('db-restore', { backupPath }),

    // المزامنة مع الخادم
    syncToServer: (data) => ipcRenderer.invoke('sync-to-server', data),
    syncFromServer: (data) => ipcRenderer.invoke('sync-from-server', data),

    // ملفات
    saveFile: (content, filename) => ipcRenderer.invoke('save-file', { content, filename }),
    openFile: (filters) => ipcRenderer.invoke('open-file', { filters }),

    // إشعارات
    onOpenSyncPage: (callback) => ipcRenderer.on('open-sync-page', callback),
    onExportData: (callback) => ipcRenderer.on('export-data', callback),
    onImportData: (callback) => ipcRenderer.on('import-data', callback),
    onBackupData: (callback) => ipcRenderer.on('backup-data', callback),

    // عمليات عامة
    showMessage: (type, title, message) => {
        ipcRenderer.send('show-message', { type, title, message });
    }
});