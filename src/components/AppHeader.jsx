import React from 'react';

const AppHeader = ({ user }) => {
  return (
    <header className="
      bg-gradient-to-r
      from-indigo-600 via-purple-600 to-pink-600
      dark:from-gray-900 dark:via-gray-800 dark:to-black
      text-white
      shadow-2xl
      transition-all duration-500
    ">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex justify-between items-center">

        {/* LEFT SECTION */}
        <div className="flex items-center space-x-4">
          <div className="bg-white/20 dark:bg-white/10 p-3 rounded-2xl backdrop-blur-sm shadow-lg transition">
            <svg className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
              />
            </svg>
          </div>

          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              AI Visual Quality Inspection
            </h1>
            <p className="text-white/80 text-sm">
              Defense & Ammunition Manufacturing
            </p>
          </div>
        </div>

        {/* RIGHT SECTION */}
        <div className="flex items-center space-x-4">

          {/* USER INFO */}
          <div className="flex items-center space-x-3 bg-white/10 dark:bg-white/5 px-4 py-2 rounded-xl backdrop-blur-sm transition green-shadow">
            {user.profileImage ? (
              <img
                src={user.profileImage}
                alt={user.name}
                className="w-10 h-10 rounded-full object-cover"
              />
            ) : (
              <div className="w-10 h-10 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center text-white font-bold"
                style={{boxShadow: "0 0 10px rgba(59, 130, 246, 0.5), 0 0 20px rgba(59, 130, 246, 0.3)"}}
              >
                {user.name.charAt(0).toUpperCase()}
              </div>
            )}

            <div className="text-right">
              <p className="text-sm font-semibold">{user.name}</p>
            </div>
          </div>

        </div>
      </div>
    </header>
  );
};

export default AppHeader;
