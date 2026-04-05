import React from "react";

const ReportModal = ({ report, user, onClose, onExport }) => {
  if (!report) return null;

  const isStatusPass = (status) =>
    typeof status === "string" &&
    status.toLowerCase().startsWith("pass");

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 animate-fadeIn">
      
      {/* Modal Card */}
      <div className="bg-white/80 dark:bg-[#0f172a]/90 backdrop-blur-xl border border-gray-200 dark:border-gray-800 
                      rounded-2xl shadow-2xl max-w-3xl w-full mx-4 max-h-[90vh] overflow-y-auto
                      animate-slideUp transition-all duration-500">

        {/* Header */}
        <div className="bg-gradient-to-r from-cyan-600 to-blue-700 px-6 py-4 rounded-t-2xl flex justify-between items-center shadow-lg">
          <h2 className="text-xl font-bold tracking-wide text-white">
            Inspection Report Details
          </h2>

          <button
            onClick={onClose}
            className="text-white hover:scale-110 transition-transform duration-300"
          >
            ✕
          </button>
        </div>

        <div className="p-8 space-y-8">

          {/* Report Basic Info */}
          <div className="flex justify-between">
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Report ID
              </p>
              <p className="text-lg font-semibold text-gray-900 dark:text-gray-200">
                {report.id}
              </p>
            </div>

            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Date & Time
              </p>
              <p className="text-lg font-semibold text-gray-900 dark:text-gray-200">
                {report.date}
              </p>
            </div>
          </div>

          {/* Status Badge */}
          <div
            className={`p-5 rounded-xl border ${
              isStatusPass(report.status)
                ? "bg-green-100/60 dark:bg-green-900/40 border-green-500"
                : "bg-red-100/60 dark:bg-red-900/40 border-red-500"
            }`}
          >
            <div className="flex justify-between items-center">
              <h3
                className={`text-lg font-bold ${
                  isStatusPass(report.status)
                    ? "text-green-700 dark:text-green-400"
                    : "text-red-700 dark:text-red-400"
                }`}
              >
                Status: {report.status}
              </h3>

              <span className="text-2xl">
                {isStatusPass(report.status) ? "✔" : "⚠"}
              </span>
            </div>
          </div>

          {/* Metrics Grid */}
          <div className="grid grid-cols-2 gap-6">

            <div className="bg-gray-100 dark:bg-gray-800 p-5 rounded-xl shadow-inner">
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Item Type
              </p>
              <p className="text-lg font-semibold text-gray-900 dark:text-gray-200">
                {report.item}
              </p>
            </div>

            <div className="bg-gray-100 dark:bg-gray-800 p-5 rounded-xl shadow-inner">
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Defects Detected
              </p>
              <p className="text-lg font-semibold text-gray-900 dark:text-gray-200">
                {typeof report.defects === 'number' ? report.defects : 0}
              </p>
            </div>

            <div className="bg-gray-100 dark:bg-gray-800 p-5 rounded-xl shadow-inner">
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Confidence Score
              </p>
              <p className="text-lg font-semibold text-cyan-600 dark:text-cyan-400">
                {(report.confidence * 100).toFixed(1)}%
              </p>
            </div>

            {user.role === "admin" && (
              <div className="bg-gray-100 dark:bg-gray-800 p-5 rounded-xl shadow-inner">
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Operator
                </p>
                <p className="text-lg font-semibold text-gray-900 dark:text-gray-200">
                  {report.employeeName}
                </p>
              </div>
            )}
          </div>

          {/* Defect Details */}
          {Array.isArray(report.defectDetails) &&
            report.defectDetails.length > 0 && (
              <div className="bg-gray-100 dark:bg-gray-800 p-6 rounded-xl">
                <p className="text-sm font-semibold text-gray-600 dark:text-gray-400 mb-4">
                  Defect Analysis
                </p>

                <div className="space-y-4">
                  {report.defectDetails.map((defect, index) => (
                    <div
                      key={index}
                      className="bg-white dark:bg-gray-900 p-4 rounded-xl border border-gray-200 dark:border-gray-700 flex justify-between items-center shadow-sm"
                    >
                      <div>
                        <p className="font-semibold text-gray-900 dark:text-gray-200">
                          {defect.type}
                        </p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          {defect.description}
                        </p>
                      </div>

                      <span
                        className={`px-3 py-1 text-xs font-semibold rounded-full ${
                          defect.severity === "Critical"
                            ? "bg-red-600 text-white"
                            : defect.severity === "High"
                            ? "bg-orange-500 text-white"
                            : defect.severity === "Medium"
                            ? "bg-yellow-500 text-white"
                            : "bg-green-500 text-white"
                        }`}
                      >
                        {defect.severity}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

          {/* Action Buttons */}
          <div className="flex gap-6 pt-4">

            <button
              onClick={() => onExport(report)}
              className="flex-1 py-3 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 text-white font-semibold shadow-lg hover:scale-105 transition-all duration-300"
            >
              Export as PDF
            </button>

            <button
              onClick={onClose}
              className="flex-1 py-3 rounded-xl border border-gray-400 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-all"
            >
              Close
            </button>

          </div>

        </div>
      </div>
    </div>
  );
};

export default ReportModal;
