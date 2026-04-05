import React, { useState, useMemo } from 'react';

const ReportsPage = ({ user, records, onViewReport, onExportReport, onDeleteReport }) => {
  const isStatusPass = (status) =>
    typeof status === 'string' && status.toLowerCase().startsWith('pass');
  
  // Sorting state
  const [sortConfig, setSortConfig] = useState({
    key: 'date',
    direction: 'desc'
  });
  
  // Month filter state
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  
  const months = [
    "January","February","March","April","May","June",
    "July","August","September","October","November","December"
  ];
  
  // Process records for sorting and filtering
  const processedRecords = useMemo(() => {
    // Filter records by selected month
    const filteredRecords = records.filter(record => {
      const recordDate = new Date(record.date);
      return recordDate.getMonth() === selectedMonth;
    });
    
    // Sort records based on configuration
    const sortableRecords = [...filteredRecords];
    if (sortConfig.key === 'employeeName') {
      sortableRecords.sort((a, b) => {
        const nameA = a.employeeName || '';
        const nameB = b.employeeName || '';
        return sortConfig.direction === 'asc' 
          ? nameA.localeCompare(nameB) 
          : nameB.localeCompare(nameA);
      });
    } else if (sortConfig.key === 'status') {
      sortableRecords.sort((a, b) => {
        const statusA = a.status || '';
        const statusB = b.status || '';
        // For pass/fail sorting, we need to sort by pass status first
        const isPassA = isStatusPass(statusA);
        const isPassB = isStatusPass(statusB);
        
        if (sortConfig.direction === 'asc') {
          // Pass First: pass records should come before fail records
          return isPassA === isPassB ? 0 : isPassA ? -1 : 1;
        } else {
          // Fail First: fail records should come before pass records
          return isPassA === isPassB ? 0 : isPassA ? 1 : -1;
        }
      });
    } else {
      // Default sorting by date (newest first)
      sortableRecords.sort((a, b) => {
        const dateA = new Date(a.date);
        const dateB = new Date(b.date);
        return dateB - dateA;
      });
    }
    
    return sortableRecords;
  }, [records, sortConfig, selectedMonth]);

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
        <div className="flex justify-between items-start">
          <div>
            <h2 className="text-xl font-bold text-gray-800 dark:text-white">
              {user.role === 'admin'
                ? 'All Inspection Reports'
                : 'My Inspection Reports'}
            </h2>

            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              {user.role === 'admin'
                ? 'Monitor inspection activity across all personnel'
                : 'Review your inspection history and export reports'}
            </p>
          </div>

          {/* SORTING CONTROLS */}
          {user.role === 'admin' && (
            <div className="flex flex-wrap gap-4 items-start">
              {/* Employee Name Sort */}
              <div>
                <label className="text-xs text-gray-500 dark:text-gray-400">Sort by Employee:</label>
                <select
                  value={sortConfig.key === 'employeeName' ? (sortConfig.direction === 'asc' ? 'asc' : 'desc') : 'none'}
                  onChange={(e) => {
                    const value = e.target.value;
                    if (value === 'none') {
                      setSortConfig({ key: 'date', direction: 'desc' });
                    } else {
                      setSortConfig({
                        key: 'employeeName',
                        direction: value
                      });
                    }
                  }}
                  className="ml-2 px-2 py-1 rounded-lg bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-white text-sm border border-gray-300 dark:border-gray-600"
                >
                  <option value="none">Default</option>
                  <option value="asc">A-Z</option>
                  <option value="desc">Z-A</option>
                </select>
              </div>

              {/* Pass/Fail Sort */}
              <div>
                <label className="text-xs text-gray-500 dark:text-gray-400">Sort by Status:</label>
                <select
                  value={sortConfig.key === 'status' ? (sortConfig.direction === 'asc' ? 'asc' : 'desc') : 'none'}
                  onChange={(e) => {
                    const value = e.target.value;
                    if (value === 'none') {
                      setSortConfig({ key: 'date', direction: 'desc' });
                    } else {
                      setSortConfig({
                        key: 'status',
                        direction: value
                      });
                    }
                  }}
                  className="ml-2 px-2 py-1 rounded-lg bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-white text-sm border border-gray-300 dark:border-gray-600"
                >
                  <option value="none">Default</option>
                  <option value="asc">Pass</option>
                  <option value="desc">Fail</option>
                </select>
              </div>

              {/* Month Filter */}
              <div>
                <label className="text-xs text-gray-500 dark:text-gray-400">Filter by Month:</label>
                <select
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(Number(e.target.value))}
                  className="ml-2 px-2 py-1 rounded-lg bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-white text-sm border border-gray-300 dark:border-gray-600"
                >
                  {months.map((m, index) => (
                    <option key={index} value={index}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* TABLE */}
      <div className="overflow-x-auto">
        <table className="min-w-full">
          <thead className="bg-gray-100 dark:bg-gray-800">
            <tr className="text-xs uppercase tracking-wider text-gray-600 dark:text-gray-300">
              <th className="px-6 py-4 text-left">ID</th>
              <th className="px-6 py-4 text-left">Date & Time</th>

              {user.role === 'admin' && (
                <th className="px-6 py-4 text-left">Employee</th>
              )}

              <th className="px-6 py-4 text-left">Status</th>
              <th className="px-6 py-4 text-left">Defects</th>
              <th className="px-6 py-4 text-left">Confidence</th>
              <th className="px-6 py-4 text-left">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
            {processedRecords.map((record) => (
              <tr
                key={record.id}
                className="
                  hover:bg-gray-50 dark:hover:bg-gray-800/60
                  transition-colors duration-200
                "
              >
                <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-300">
                  {record.id}
                </td>

                <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-300">
                  {record.date}
                </td>

                {user.role === 'admin' && (
                  <td className="px-6 py-4 text-sm text-gray-800 dark:text-white">
                    {record.employeeName}
                    <span className="text-xs text-gray-500 dark:text-gray-400 ml-2">
                      ({record.employeeId})
                    </span>
                  </td>
                )}

                {/* STATUS */}
                <td className="px-6 py-4">
                  <span
                    className={`
                      px-3 py-1 text-xs font-semibold rounded-full
                      ${
                        isStatusPass(record.status)
                          ? 'bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-400'
                          : 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-400'
                      }
                    `}
                  >
                    {record.status}
                  </span>
                </td>

                <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-300">
                  {typeof record.defects === 'number' ? record.defects : 0}
                </td>

                <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-300">
                  {(record.confidence * 100).toFixed(1)}%
                </td>

                {/* ACTIONS */}
                <td className="px-6 py-4 text-sm font-medium space-x-3">
                  <button
                    onClick={() => onViewReport(record)}
                    className="
                      px-3 py-1 rounded-lg
                      bg-blue-600 hover:bg-blue-700
                      dark:bg-blue-500 dark:hover:bg-blue-600
                      text-white text-xs
                      transition-all duration-200 hover:scale-105
                    "
                  >
                    View
                  </button>

                  <button
                    onClick={() => onExportReport(record)}
                    className="
                      px-3 py-1 rounded-lg
                      bg-gray-600 hover:bg-gray-700
                      dark:bg-gray-700 dark:hover:bg-gray-600
                      text-white text-xs
                      transition-all duration-200 hover:scale-105
                    "
                  >
                    Export
                  </button>

                  <button
                    onClick={() => onDeleteReport(record.id)}
                    className="
                      px-3 py-1 rounded-lg
                      bg-red-600 hover:bg-red-700
                      dark:bg-red-500 dark:hover:bg-red-600
                      text-white text-xs
                      transition-all duration-200 hover:scale-105
                    "
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}

            {processedRecords.length === 0 && (
              <tr>
                <td
                  colSpan={user.role === 'admin' ? 7 : 6}
                  className="text-center py-12 text-gray-500 dark:text-gray-400"
                >
                  No inspection reports available.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ReportsPage;
