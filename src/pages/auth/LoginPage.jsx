import React, { useState } from "react";

const LoginPage = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    name: "",
    employeeId: "",
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onLogin(formData, isLogin);
  };

  return (
    <div className="min-h-screen bg-[#0B0F14] flex items-center justify-center relative overflow-hidden transition-all duration-500">

      {/* Tactical Grid Background */}
      <div
        className="absolute inset-0 opacity-5"
        style={{
          backgroundImage:
            "linear-gradient(to right, #16A34A 1px, transparent 1px), linear-gradient(to bottom, #16A34A 1px, transparent 1px)",
          backgroundSize: "60px 60px",
        }}
      ></div>

      {/* Subtle radial glow */}
      <div className="absolute w-[600px] h-[600px] bg-green-600/10 rounded-full blur-3xl"></div>

      <div className="w-full max-w-md relative z-10">

        {/* Header */}
        <div className="text-center mb-8">

          {/* Radar Crosshair */}
          <div className="relative w-24 h-24 mx-auto mb-6 flex items-center justify-center">

            {/* Pulse Ring */}
            <div className="absolute w-24 h-24 rounded-full border border-green-500 animate-ping opacity-30"></div>

            {/* Outer Circle */}
            <div className="w-20 h-20 rounded-full border-2 border-green-500 flex items-center justify-center relative">
              <div className="w-10 h-10 border border-green-500 rounded-full"></div>
              <div className="absolute w-full h-[2px] bg-green-500"></div>
              <div className="absolute h-full w-[2px] bg-green-500"></div>
            </div>
          </div>

          <h1 className="text-3xl font-bold text-green-500 tracking-widest">
            AI BULLET INSPECTION
          </h1>

          <p className="text-gray-400 text-xs mt-2 tracking-wide">
            Secure Bullet Quality Control System
          </p>
        </div>

        {/* Tactical Card */}
        <div className="bg-[#111827] border border-green-500/30 rounded-xl p-8 green-shadow-lg backdrop-blur-md">

          {/* System Status Line */}
          <div className="flex items-center justify-center mb-6 text-xs text-green-400 tracking-wide">
            <span className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></span>
            Secure Authentication Required
          </div>

          <h2 className="text-lg font-semibold text-gray-200 mb-6 text-center tracking-wide">
            {isLogin ? "System Access Login" : "Operator Registration"}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">

            {!isLogin && (
              <>
                <div>
                  <label className="block text-xs text-gray-400 mb-1 tracking-wide">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    className="w-full px-4 py-2 bg-[#1F2937] border border-gray-600 rounded-lg text-gray-200 focus:border-green-500 focus:ring-1 focus:ring-green-500 focus:outline-none transition"
                    placeholder="Enter full name"
                  />
                </div>

                <div>
                  <label className="block text-xs text-gray-400 mb-1 tracking-wide">
                    Employee ID
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.employeeId}
                    onChange={(e) =>
                      setFormData({ ...formData, employeeId: e.target.value })
                    }
                    className="w-full px-4 py-2 bg-[#1F2937] border border-gray-600 rounded-lg text-gray-200 focus:border-green-500 focus:ring-1 focus:ring-green-500 focus:outline-none transition"
                    placeholder="INS-2026-001"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-xs text-gray-400 mb-1 tracking-wide">
                Email Address
              </label>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                className="w-full px-4 py-2 bg-[#1F2937] border border-gray-600 rounded-lg text-gray-200 focus:border-green-500 focus:ring-1 focus:ring-green-500 focus:outline-none transition"
                placeholder="inspector@defence.ai"
              />
            </div>

            <div>
              <label className="block text-xs text-gray-400 mb-1 tracking-wide">
                Password
              </label>
              <input
                type="password"
                required
                value={formData.password}
                onChange={(e) =>
                  setFormData({ ...formData, password: e.target.value })
                }
                className="w-full px-4 py-2 bg-[#1F2937] border border-gray-600 rounded-lg text-gray-200 focus:border-green-500 focus:ring-1 focus:ring-green-500 focus:outline-none transition"
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-lg text-black font-bold bg-green-500 hover:bg-green-400 transition-all duration-300 tracking-wide shadow-lg hover:shadow-green-500/30"
            >
              {isLogin ? "ACCESS SYSTEM" : "REGISTER OPERATOR"}
            </button>

            {/* Toggle Link */}
            <div className="text-center mt-4 text-xs">
              {isLogin ? (
                <>
                  <span className="text-gray-500">
                    Don’t have an account?{" "}
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsLogin(false)}
                    className="text-green-400 hover:text-green-300 font-semibold"
                  >
                    Register
                  </button>
                </>
              ) : (
                <>
                  <span className="text-gray-500">
                    Already registered?{" "}
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsLogin(true)}
                    className="text-green-400 hover:text-green-300 font-semibold"
                  >
                    Login
                  </button>
                </>
              )}
            </div>

          </form>
        </div>

        <p className="text-center text-[10px] text-gray-600 mt-6 tracking-wide">
          © 2026 AI Visual Inspection System | By Uday Kamdi
        </p>

      </div>
    </div>
  );
};

export default LoginPage;
