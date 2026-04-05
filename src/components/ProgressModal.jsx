import React from "react";

const ProgressModal = ({ isOpen, progress }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 max-w-md w-full mx-4 shadow-2xl">
        <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-6 text-center">
          Processing Inspection
        </h3>

        {/* Container */}
        <div className="relative h-6 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden shadow-inner">
          {/* Progress Fill */}
          <div
            className="h-full bg-gradient-to-r from-blue-500 to-purple-600 transition-all duration-500"
            style={{ width: `${progress}%` }}
          ></div>
          {/* Bullet */}
          <div
            className="absolute top-1/2 transform -translate-y-1/2 transition-all duration-500"
            style={{ left: `calc(${progress}% - 16px)` }}
          >
            <div className="w-8 h-4 bg-yellow-400 rounded-full relative shadow-md">
              {/* Tip */}
              <div className="absolute right-[-6px] top-1/2 transform -translate-y-1/2 w-0 h-0 border-t-[6px] border-b-[6px] border-l-[6px] border-t-transparent border-b-transparent border-l-yellow-500"></div>
            </div>
          </div>
        </div>

        {/* Percentage Text */}
        <div className="text-center mt-4 text-lg text-gray-600 dark:text-gray-300 font-medium">
          {progress}%
        </div>

        <p className="text-sm text-gray-500 dark:text-gray-400 mt-4 text-center">
          Please wait while we analyze your inspection...
        </p>
      </div>
    </div>
  );
};

export default ProgressModal;
