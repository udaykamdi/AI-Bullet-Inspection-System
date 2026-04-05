import React from 'react';

const DashboardPage = ({ dashboardStats, dbConnected, totalEmployees, onExportAllReports, onAddEmployee }) => {
  const passRate =
    dashboardStats.total > 0
      ? (dashboardStats.passed / dashboardStats.total) * 100
      : 0;

  return (
    <div className="space-y-10 transition-all duration-500">

      {/* ===================== TOP ANALYTICS CARDS ===================== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">

        {/* Total */}
        <div className="p-6 rounded-2xl green-shadow backdrop-blur-lg
          bg-white/80 dark:bg-gray-900/60
          border border-green-500/30
          hover:scale-105 transition-all duration-300">
          <p className="text-sm text-gray-500 dark:text-gray-400">Total Inspections</p>
          <p className="text-3xl font-bold text-gray-800 dark:text-white mt-2">
            {dashboardStats.total}
          </p>
        </div>

        {/* Total Employees */}
        <div className="p-6 rounded-2xl green-shadow backdrop-blur-lg
          bg-white/80 dark:bg-gray-900/60
          border border-green-500/30
          hover:scale-105 transition-all duration-300">
          <p className="text-sm text-gray-500 dark:text-gray-400">Total Employees</p>
          <p className="text-3xl font-bold text-gray-800 dark:text-white mt-2">
            {totalEmployees || 0}
          </p>
        </div>

        {/* Database Status */}
        <div className={`p-6 rounded-2xl ${dbConnected ? 'green-shadow' : 'red-shadow'} backdrop-blur-lg
          bg-white/80 dark:bg-gray-900/60
          border ${dbConnected ? 'border-green-500/30' : 'border-red-500/30'}
          hover:scale-105 transition-all duration-300`}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Database</p>
              <p className={`text-lg font-semibold mt-1 ${dbConnected ? 'text-gray-800 dark:text-white' : 'text-red-600 dark:text-red-400'}`}>
                {dbConnected ? 'Connected' : 'Not Connected'}
              </p>
            </div>
            <div className={`w-4 h-4 rounded-full ${dbConnected ? 'bg-green-500 shadow-green-500/50' : 'bg-red-500 shadow-red-500/50'} shadow-lg animate-pulse`}></div>
          </div>
        </div>

        {/* System Status */}
        <div className="p-6 rounded-2xl green-shadow backdrop-blur-lg
          bg-white/80 dark:bg-gray-900/60
          border border-green-500/30
          hover:scale-105 transition-all duration-300">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">System</p>
              <p className="text-lg font-semibold text-gray-800 dark:text-white mt-1">Active</p>
            </div>
            <div className="w-4 h-4 rounded-full bg-blue-500 shadow-lg shadow-blue-500/50 animate-pulse"></div>
          </div>
        </div>

      </div>

      {/* ===================== PASS RATE ===================== */}
      <div className="p-6 rounded-2xl green-shadow backdrop-blur-lg
        bg-white/80 dark:bg-gray-900/60
        border border-green-500/30 transition-all">

        <p className="font-semibold mb-4 text-gray-800 dark:text-white">
          System Pass Rate
        </p>

        {dashboardStats.total > 0 ? (
          <>
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-4 overflow-hidden">
              <div
                className="bg-green-500 h-4 rounded-full transition-all duration-1000"
                style={{ width: `${passRate}%` }}
              ></div>
            </div>

            <p className="text-sm text-gray-600 dark:text-gray-400 mt-3">
              {passRate.toFixed(1)}% Successful Inspections
            </p>
          </>
        ) : (
          <p className="text-sm text-gray-500 dark:text-gray-400">
            No inspection data available
          </p>
        )}
      </div>

      {/* ===================== DEFECTS ===================== */}
      <div className="p-6 rounded-2xl green-shadow backdrop-blur-lg
        bg-white/80 dark:bg-gray-900/60
        border border-green-500/30
        transition-all">

        <p className="font-semibold mb-4 text-gray-800 dark:text-white">
          Defects byillong Type
        </p>

        {Object.keys(dashboardStats.defectsByType || {}).length > 0 ? (
          <div className="space-y-3">
            {Object.entries(dashboardStats.defectsByType).map(([type, count]) => {
              const percentage =
                dashboardStats.total > 0
                  ? ((count / dashboardStats.total) * 100).toFixed(1)
                  : 0;

              return (
                <div
                  key={type}
                  className="flex justify-between items-center p-4
                    bg-gray-100 dark:bg-gray-800
                    rounded-xl hover:scale-[1.02]
                    transition-all duration-300"
                >
                  <div>
                    <p className="text-sm font-semibold text-gray-800 dark:text-white">
                      {type}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {percentage}% of total inspections
                    </p>
                  </div>

                  <span className="px-3 py-1 text-sm
                    bg-red-100 text-red-600
                    dark:bg-red-900 dark:text-red-300
                    rounded-full font-semibold">
                    {count}
                  </span>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-sm text-gray-500 dark:text-gray-400">
            No defects recorded 🎉
          </p>
        )}
      </div>



    </div>
  );
};

export default DashboardPage;
