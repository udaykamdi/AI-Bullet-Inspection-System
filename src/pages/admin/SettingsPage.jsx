import React, { useState } from 'react';

const SettingsPage = () => {
  const [autoSave, setAutoSave] = useState(true);
  const [exportFormat, setExportFormat] = useState("PDF Report");

  return (
    <div
      className="
        rounded-2xl green-shadow-lg overflow-hidden
        backdrop-blur-lg
        bg-white/80 dark:bg-gray-900/60
        border border-green-500/30
        transition-all duration-500
      "
    >
      {/* HEADER */}
      <div
        className="
          bg-gradient-to-r 
          from-gray-100 to-gray-200
          dark:from-gray-800 dark:to-gray-900
          px-6 py-5 border-b border-gray-200 dark:border-gray-700
        "
      >
        <h2 className="text-xl font-bold text-gray-800 dark:text-white">
          System Settings
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Configure inspection and export preferences
        </p>
      </div>

      {/* CONTENT */}
      <div className="p-6 space-y-8">

        {/* EXPORT FORMAT */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
            Default Export Format
          </label>

          <select
            value={exportFormat}
            onChange={(e) => setExportFormat(e.target.value)}
            className="
              block w-full px-4 py-2 rounded-xl
              bg-white dark:bg-gray-800
              border border-gray-300 dark:border-gray-600
              text-gray-800 dark:text-white
              focus:outline-none focus:ring-2 focus:ring-blue-500
              transition-all
            "
          >
            <option>PDF Report</option>
            <option>CSV Data</option>
            <option>JSON Data</option>
            <option>Image with Annotations</option>
          </select>
        </div>

        {/* AUTO SAVE TOGGLE */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
            Auto-save Inspection Results
          </label>

          <div className="flex items-center space-x-4">
            <button
              onClick={() => setAutoSave(!autoSave)}
              className={`
                relative inline-flex h-7 w-14 rounded-full
                transition-colors duration-300 focus:outline-none
                ${autoSave 
                  ? "bg-blue-600 dark:bg-blue-500" 
                  : " подоз-gray-300 dark:bg-gray-700"}
              `}
            >
              <span
                className={`
                  inline-block h-6 w-6 transform rounded-full
                  bg-white shadow-lg transition-transform duration-300
                  ${autoSave ? "translate-x-7" : "translate-x-1"}
                `}
              />
            </button>

            <span className="text-sm text-gray-600 dark:text-gray-400">
              {autoSave ? "Enabled" : "Disabled"}
            </span>
          </div>
        </div>

        {/* SAVE BUTTON */}
        <div className="pt-4">
          <button
            className="
              w-full py-3 px-4 rounded-xl
              bg-blue-600 hover:bg-blue-700
              dark:bg-blue-500 dark:hover:bg-blue-600
              text-white font-semibold shadow-lg
              transition-all duration-300 hover:scale-[1.02]
            "
          >
            Save Settings
          </button>
        </div>

      </div>
    </div>
  );
};

export default SettingsPage;
