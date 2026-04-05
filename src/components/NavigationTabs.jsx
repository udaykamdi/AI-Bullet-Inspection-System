import React from "react";

const NavigationTabs = ({ user, activeTab, onTabChange, onLogout }) => {
  const tabStyle = (tabName, activeColor) =>
    `relative py-4 px-8 font-semibold text-sm tracking-wide transition-all duration-300
    ${
      activeTab === tabName
        ? activeColor === "purple" ? "text-purple-400" : `text-${activeColor}-400`
        : "text-gray-400 hover:text-gray-200"
    }`;

  const activeIndicator = (tabName, activeColor) =>
    activeTab === tabName && (
      <span
        className={`absolute left-0 bottom-0 w-full h-[3px] ${activeColor === "purple" ? "bg-purple-500" : `bg-${activeColor}-500`} rounded-full transition-all duration-300`}
      />
    );

  return (
    <div className="sticky top-0 z-50 backdrop-blur-xl bg-white/70 dark:bg-[#0f172a]/80 border-b border-gray-200 dark:border-gray-800 shadow-xl">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex items-center justify-between">

          {/* LEFT TABS */}
          <div className="flex space-x-4">

            {user.role === "employee" && (
              <button
                className={tabStyle("inspection", "blue")}
                onClick={() => onTabChange("inspection")}
              >
                Inspection
                {activeIndicator("inspection", "blue")}
              </button>
            )}

            {user.role === "employee" && (
              <button
                className={tabStyle("history", "red")}
                onClick={() => onTabChange("history")}
              >
                My Reports
                {activeIndicator("history", "red")}
              </button>
            )}

            {user.role === "employee" && (
              <button
                className={tabStyle("profile", "green")}
                onClick={() => onTabChange("profile")}
              >
                Profile
                {activeIndicator("profile", "green")}
              </button>
            )}

            {user.role === "admin" && (
              <button
                className={tabStyle("dashboard", "blue")}
                onClick={() => onTabChange("dashboard")}
              >
                Dashboard
                {activeIndicator("dashboard", "blue")}
              </button>
            )}

            {user.role === "admin" && (
              <button
                className={tabStyle("history", "red")}
                onClick={() => onTabChange("history")}
              >
                All Reports
                {activeIndicator("history", "red")}
              </button>
            )}

            {user.role === "admin" && (
              <button
                className={tabStyle("graphs", "purple")}
                onClick={() => onTabChange("graphs")}
              >
                Graphs
                {activeIndicator("graphs", "purple")}
              </button>
            )}

            {user.role === "admin" && (
              <button
                className={tabStyle("employees", "green")}
                onClick={() => onTabChange("employees")}
              >
                Employees
                {activeIndicator("employees", "green")}
              </button>
            )}

            {user.role === "admin" && (
              <button
                className={tabStyle("settings", "yellow")}
                onClick={() => onTabChange("settings")}
              >
                Settings
                {activeIndicator("settings", "yellow")}
              </button>
            )}
          </div>

          {/* RIGHT SIDE */}
          <div className="flex items-center space-x-4">

            {/* Logout Button */}
            <button
              onClick={onLogout}
              className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold shadow-lg transition-all duration-200 hover:scale-105"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NavigationTabs;
