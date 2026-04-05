import React from 'react';

const MultiAngleInspectionResults = ({ results, onGenerateReport }) => {
  if (!results) {
    return (
      <div className="
        rounded-2xl p-12 text-center
        backdrop-blur-lg
        bg-white/70 dark:bg-gray-900/60
        border border-white/20
        shadow-2xl
      ">
        <p className="text-gray-600 dark:text-gray-400">
          No inspection results available.
        </p>
        <p className="text-xs text-gray-500 dark:text-gray-500 mt-2">
          Upload an image and run AI inspection.
        </p>
      </div>
    );
  }

  // Determine pass/fail based on highest probability class
  const getStatus = () => {
    if (!results.details?.classPredictions) return 'Unknown';
    
    const predictions = results.details.classPredictions;
    const goodPrediction = predictions.find(p => p.className.toUpperCase() === 'GOOD');
    const notRifleBulletPrediction = predictions.find(p => p.className.toUpperCase() === 'NOT RIFLE BULLET');
    const defectedPrediction = predictions.find(p => p.className.toUpperCase() === 'DEFECTED');
    
    if (goodPrediction && goodPrediction.probability > 0.5) return 'Passed';
    if (defectedPrediction && defectedPrediction.probability > 0.5) return 'Failed';
    return 'Review Required';
  };

  const status = getStatus();
  const isPass = status === 'Passed';

  return (
    <div className="space-y-6">

      {/* OVERALL STATUS */}
      <div className={`
        rounded-2xl p-6 shadow-xl
        backdrop-blur-lg border
        ${isPass
          ? 'bg-green-500/10 border-green-400/40'
          : 'bg-red-500/10 border-red-400/40'}
      `}>
        <div className="flex justify-between items-center">
          <div>
            <h3 className={`text-xl font-bold ${
              isPass
                ? 'text-green-600 dark:text-green-400'
                : 'text-red-600 dark:text-red-400'
            }`}>
              {status}
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              AI Classification Result
            </p>
          </div>

          <div className="text-right">
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Confidence
            </p>
            <p className="text-2xl font-bold text-gray-800 dark:text-white">
              {(results.confidence * 100).toFixed(1)}%
            </p>
          </div>
        </div>
      </div>

      {/* CLASSIFICATION RESULTS */}
      {results.details?.classPredictions && (
        <div className="
          rounded-2xl p-6
          bg-white/80 dark:bg-gray-900/60
          backdrop-blur-lg
          border border-white/20
          shadow-lg
        ">
          <h4 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">
            Classification Results
          </h4>

          <div className="space-y-4">
            {results.details.classPredictions.map((prediction, index) => (
              <div key={index} className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    {prediction.className}
                  </span>
                  <span className="text-sm font-bold text-gray-800 dark:text-white">
                    {(prediction.probability * 100).toFixed(1)}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 h-2 rounded-full">
                  <div
                    className={`h-2 rounded-full transition-all duration-700 ${
                      prediction.className.toUpperCase() === 'GOOD'
                        ? 'bg-green-500'
                        : prediction.className.toUpperCase() === 'DEFECTED'
                        ? 'bg-red-500'
                        : 'bg-yellow-500'
                    }`}
                    style={{ width: `${prediction.probability * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* DEFECT SUMMARY */}
      {results.defects && results.defects > 0 && results.defectDetails && results.defectDetails.length > 0 && (
        <div className="
          rounded-2xl p-6
          bg-white/80 dark:bg-gray-900/60
          backdrop-blur-lg
          border border-white/20
          shadow-lg
        ">
          <h4 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">
            Detected Issues ({results.defects})
          </h4>

          <div className="space-y-3">
            {results.defectDetails.map((defect, index) => (
              <div
                key={index}
                className="bg-red-500/10 p-4 rounded-xl border border-red-200/20"
              >
                <div className="flex justify-between items-start mb-2">
                  <p className="text-sm font-semibold text-gray-800 dark:text-white">
                    {defect.type}
                  </p>
                  <span className={`text-xs px-2 py-1 rounded-full font-semibold ${
                    defect.severity === 'high'
                      ? 'bg-red-500/20 text-red-600 dark:text-red-400'
                      : defect.severity === 'medium'
                      ? 'bg-yellow-500/20 text-yellow-600 dark:text-yellow-400'
                      : 'bg-green-500/20 text-green-600 dark:text-green-400'
                  }`}>
                    {defect.severity} severity
                  </span>
                </div>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  {defect.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* GENERATE REPORT BUTTON */}
      <button
        onClick={onGenerateReport}
        className="
          w-full py-3 rounded-xl
          bg-blue-600 hover:bg-blue-700
          dark:bg-blue-500 dark:hover:bg-blue-600
          text-white font-semibold
          transition-all duration-300 hover:scale-[1.02]
        "
      >
        Generate Detailed Report
      </button>

    </div>
  );
};

export default MultiAngleInspectionResults;
