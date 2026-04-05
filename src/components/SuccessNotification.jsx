import React, { useEffect } from "react";

const SuccessNotification = ({ message, subMessage, onClose }) => {

  useEffect(() => {
    const timer = setTimeout(() => {
      if (onClose) onClose();
    }, 4000); // auto close after 4s

    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className="fixed top-24 right-6 z-50 animate-slideFadeIn">

      <div className="
        backdrop-blur-xl
        bg-green-500/90 dark:bg-green-700/80
        border border-green-400/50
        text-white
        px-6 py-4
        rounded-2xl
        shadow-2xl
        flex items-start space-x-4
        min-w-[320px]
        hover:scale-105
        transition-all duration-300
      ">

        {/* Icon */}
        <div className="flex-shrink-0 mt-1">
          <div className="relative">
            <span className="absolute inline-flex h-6 w-6 rounded-full bg-green-300 opacity-75 animate-ping"></span>
            <svg
              className="relative h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
        </div>

        {/* Text */}
        <div className="flex-1">
          <p className="font-semibold tracking-wide">
            {message}
          </p>
          {subMessage && (
            <p className="text-sm text-green-100 mt-1">
              {subMessage}
            </p>
          )}
        </div>

        {/* Close Button */}
        <button
          onClick={onClose}
          className="ml-4 text-green-100 hover:text-white transition-colors"
        >
          ✕
        </button>

      </div>
    </div>
  );
};

export default SuccessNotification;
