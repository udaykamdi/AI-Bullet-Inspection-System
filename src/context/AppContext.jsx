import React, { createContext, useContext, useState, useEffect } from 'react';
import { dataManager } from '../utils/dataManager';

const AppContext = createContext();

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

export const AppProvider = ({ children }) => {
  const [inspectionHistory, setInspectionHistory] = useState([]);
  const [settings, setSettings] = useState(null);
  const [theme, setTheme] = useState('dark'); // 🌗 default theme
  const [isLoading, setIsLoading] = useState(true);

  /* ---------------------------------------------------
     INITIAL LOAD
  --------------------------------------------------- */

  useEffect(() => {
    loadInitialData();
  }, []);

  useEffect(() => {
    // Apply theme to <html> for Tailwind dark mode
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const loadInitialData = async () => {
    try {
      setIsLoading(true);

      const [history, loadedSettings] = await Promise.all([
        dataManager.loadHistory(),
        dataManager.loadSettings()
      ]);

      setInspectionHistory(history || []);

      if (loadedSettings) {
        setSettings(loadedSettings);
        setTheme(loadedSettings.theme || 'dark');
      }

    } catch (error) {
      console.error('Error loading initial data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  /* ---------------------------------------------------
     THEME TOGGLE
  --------------------------------------------------- */

  const toggleTheme = async () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);

    const updatedSettings = { ...settings, theme: newTheme };
    await updateSettings(updatedSettings);
  };

  /* ---------------------------------------------------
     HISTORY MANAGEMENT
  --------------------------------------------------- */

  const addToHistory = async (record) => {
    try {
      await dataManager.addToHistory(record);
      setInspectionHistory(prev => [record, ...prev]);
      return true;
    } catch (error) {
      console.error('Error adding to history:', error);
      return false;
    }
  };

  const deleteFromHistory = async (id) => {
    try {
      await dataManager.deleteHistoryRecord(id);
      setInspectionHistory(prev =>
        prev.filter(record => record.id !== id)
      );
      return true;
    } catch (error) {
      console.error('Error deleting from history:', error);
      return false;
    }
  };

  const clearHistory = async () => {
    try {
      await dataManager.clearHistory();
      setInspectionHistory([]);
      return true;
    } catch (error) {
      console.error('Error clearing history:', error);
      return false;
    }
  };

  /* ---------------------------------------------------
     SETTINGS
  --------------------------------------------------- */

  const updateSettings = async (newSettings) => {
    try {
      await dataManager.saveSettings(newSettings);
      setSettings(newSettings);
      return true;
    } catch (error) {
      console.error('Error updating settings:', error);
      return false;
    }
  };

  /* ---------------------------------------------------
     EXPORT SYSTEM (Electron Ready)
  --------------------------------------------------- */

  const exportData = async (format, data) => {
    try {
      const timestamp = new Date()
        .toISOString()
        .replace(/[:.]/g, '-');

      const filename = `inspection-export-${timestamp}.${format}`;

      const filePath = `${settings?.dataStorageLocation || '.'}/${filename}`;

      let success = false;

      switch (format) {
        case 'csv':
          success = await dataManager.exportToCSV(data, filePath);
          break;
        case 'json':
          success = await dataManager.exportToJSON(data, filePath);
          break;
        case 'pdf':
          success = await dataManager.exportToPDF(data, filePath);
          break;
        default:
          console.error('Unsupported export format:', format);
      }

      return success
        ? { success: true, filePath }
        : { success: false };

    } catch (error) {
      console.error('Error exporting data:', error);
      return { success: false };
    }
  };

  /* ---------------------------------------------------
     CONTEXT VALUE
  --------------------------------------------------- */

  const value = {
    inspectionHistory,
    settings,
    theme,
    isLoading,
    toggleTheme,
    addToHistory,
    deleteFromHistory,
    clearHistory,
    updateSettings,
    exportData
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
};
