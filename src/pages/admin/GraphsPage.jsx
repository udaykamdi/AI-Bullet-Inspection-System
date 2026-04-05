import React, { useMemo, useState } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import '@/styles/scan-animation.css';

const GraphsPage = ({ records = [] }) => {
  const [isProcessing, setIsProcessing] = useState(false);

  /* ================= CURRENT MONTH ================= */
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  const [selectedMonth, setSelectedMonth] = useState(currentMonth);
  const [selectedYear, setSelectedYear] = useState(currentYear);

  const months = [
    "January","February","March","April","May","June",
    "July","August","September","October","November","December"
  ];

  /* ================= PREPARE GRAPH DATA ================= */
  const chartData = useMemo(() => {
    const dateMap = {};

    records.forEach((rec) => {
      const dateObj = new Date(rec.date);
      const recordMonth = dateObj.getMonth();
      const recordYear = dateObj.getFullYear();

      // Filter by selected month and year
      if (recordMonth !== selectedMonth || recordYear !== selectedYear) {
        return;
      }

      const dateKey = dateObj.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });

      if (!dateMap[dateKey]) {
        dateMap[dateKey] = {
          date: dateKey,
          notRifleBullet: 0,
          good: 0,
          defected: 0,
          fullDate: dateObj
        };
      }

      // Categorize based on defect type and record status
      if (Array.isArray(rec.defectDetails)) {
        rec.defectDetails.forEach((defect) => {
          if (defect.type === "NOT RIFLE BULLET") {
            dateMap[dateKey].notRifleBullet++;
          } else if (defect.type === "DEFECTED") {
            dateMap[dateKey].defected++;
          }
        });
      }
      
      // Count good items (records without defects)
      if (!Array.isArray(rec.defectDetails) || rec.defectDetails.length === 0) {
        dateMap[dateKey].good++;
      }
    });

    return Object.values(dateMap).sort((a, b) => a.fullDate - b.fullDate);
  }, [records, selectedMonth, selectedYear]);

  return (
    <div className="relative min-h-screen p-6">
      {/* ================= AI SCAN BEAM LOADER ================= */}
      {isProcessing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          {/* Blur Background Overlay */}
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
          
          {/* Loader Container */}
          <div className="relative z-10 flex flex-col items-center justify-center">
            {/* Scanning Beam Animation */}
            <div className="relative w-32 h-32">
              {/* Outer Ring */}
              <div className="absolute inset-0 rounded-full border-4 border-green-500/30" />
              
              {/* Rotating Ring */}
              <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-green-500 animate-spin" />
              
              {/* Inner Ring - Counter Rotation */}
              <div className="absolute inset-4 rounded-full border-4 border-transparent border-b-blue-500 animate-spin" style={{ animationDirection: 'reverse' }} />
              
              {/* Center Pulse */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-16 h-16 bg-green-500/20 rounded-full animate-pulse" />
              </div>
              
              {/* Scanning Beam Effect */}
              <div className="absolute inset-0 rounded-full overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-b from-transparent via-green-500/20 to-transparent animate-scan" />
              </div>
            </div>
            
            {/* Loading Text */}
            <div className="mt-6 text-center space-y-2">
              <p className="text-xl font-semibold text-white">AI Scanning in Progress</p>
              <p className="text-sm text-gray-300">Analyzing bullet quality...</p>
            </div>
          </div>
        </div>
      )}

      {/* HEADER */}
      <div className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold mb-2">Graphs</h1>
          <p className="text-gray-400">
            Inspection analytics and visualization
          </p>
        </div>

        {/* MONTH AND YEAR SELECTORS */}
        <div className="flex gap-4">
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(Number(e.target.value))}
            className="px-3 py-2 rounded-lg bg-gray-800 text-white border border-gray-600"
          >
            {months.map((m, index) => (
              <option key={index} value={index}>
                {m}
              </option>
            ))}
          </select>

          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
            className="px-3 py-2 rounded-lg bg-gray-800 text-white border border-gray-600"
          >
            {[currentYear - 1, currentYear, currentYear + 1].map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* GRAPH CONTAINER */}
      <div className="bg-gray-800 p-6 rounded-xl h-[calc(100vh-120px)] pb-12">

        {chartData.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />

              <XAxis 
                dataKey="date" 
                stroke="#9ca3af"
                tick={{ fill: "#9ca3af" }}
                height={70}
                label={{
                  value: "Date",
                  position: "outsideBottom",
                  offset: 0,
                  fill: "#9ca3af",
                  style: { textAnchor: "middle" }
                }}
              />
              <YAxis 
                stroke="#9ca3af"
                tick={{ fill: "#9ca3af" }}
                label={{
                  value: "Count",
                  angle: -90,
                  position: "insideLeft",
                  fill: "#9ca3af",
                  style: { textAnchor: "middle" }
                }}
              />

              <Tooltip 
                contentStyle={{
                  backgroundColor: "#1f2937",
                  border: "1px solid #374151",
                  borderRadius: "8px",
                  color: "#f3f4f6"
                }}
              />

              {/* NOT RIFLE BULLET LINE - YELLOW */}
              <Line
                type="monotone"
                dataKey="notRifleBullet"
                stroke="#fbbf24"
                strokeWidth={3}
                name="Not Rifle Bullet"
                dot={{ fill: "#fbbf24", strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6 }}
              />

              {/* GOOD LINE - GREEN */}
              <Line
                type="monotone"
                dataKey="good"
                stroke="#10b981"
                strokeWidth={3}
                name="Good"
                dot={{ fill: "#10b981", strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6 }}
              />

              {/* DEFECTED LINE - RED */}
              <Line
                type="monotone"
                dataKey="defected"
                stroke="#ef4444"
                strokeWidth={3}
                name="Defected"
                dot={{ fill: "#ef4444", strokeWidth: 2, r: 4 }}
                activeDot={{ r: 6 }}
              />

            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-full flex items-center justify-center">
            <p className="text-gray-500">
              No data available
            </p>
          </div>
        )}

      </div>
    </div>
  );
};

export default GraphsPage;
