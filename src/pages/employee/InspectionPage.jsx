import React, { useState } from 'react';
import MultiAngleImageUpload from '@/components/MultiAngleImageUpload';
import '@/styles/scan-animation.css';

const InspectionPage = ({ user, onInspectionComplete, isProcessing, setIsProcessing }) => {
  const [selectedImage, setSelectedImage] = useState(null);
  const [inspectionResults, setInspectionResults] = useState(null);
  const [isUploading, setIsUploading] = useState(false);

  const isStatusPass = (status) =>
    typeof status === 'string' && status.toLowerCase().startsWith('pass');

  const handleImageSelect = (imageData) => {
    setSelectedImage(imageData);
    setInspectionResults(null);
  };

  const handleRunInspection = async (results) => {
    try {
      setIsUploading(true);
      setIsProcessing && setIsProcessing(true);

      // Convert base64 to blob
      const base64Data = selectedImage.split(',')[1];
      const byteCharacters = atob(base64Data);
      const byteArrays = [];
      const sliceSize = 512;

      for (let offset = 0; offset < byteCharacters.length; offset += sliceSize) {
        const slice = byteCharacters.slice(offset, offset + sliceSize);
        const byteNumbers = new Array(slice.length);
        for (let i = 0; i < slice.length; i++) {
          byteNumbers[i] = slice.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        byteArrays.push(byteArray);
      }
      const blob = new Blob(byteArrays, { type: 'image/png' });

      // Create form data
      const formData = new FormData();
      formData.append('image', blob, `inspection-${Date.now()}.png`);
      formData.append('employeeId', user?.employeeId || '');
      formData.append('employeeName', user?.name || '');

      // Upload to server
      const apiUrl = window.API_BASE_URL ? `${window.API_BASE_URL}/inspect-bullet` : 'http://localhost:5000/api/inspect-bullet';

      const serverResponse = await fetch(apiUrl, {
        method: 'POST',
        body: formData
      });

      const data = await serverResponse.json();

      if (!serverResponse.ok) {
        throw new Error(data.error || 'Inspection failed');
      }

      // Set inspection results
      setInspectionResults(data.result);
      onInspectionComplete({ ...data.result, image: selectedImage });
    } catch (error) {
      console.error('Inspection error:', error);
      alert('Inspection failed: ' + error.message);
    } finally {
      setIsUploading(false);
      setIsProcessing && setIsProcessing(false);
    }
  };

  const handleGenerateReport = () => {
    if (!inspectionResults) return;

    const report = {
      id: inspectionResults.id || `INS-${Date.now()}`,
      date: inspectionResults.timestamp || new Date().toLocaleString(),
      item: 'Bullet Inspection',
      status: inspectionResults.status,
      defects: inspectionResults.defects,
      defectDetails: Array.isArray(inspectionResults.defectDetails) 
        ? inspectionResults.defectDetails.map(defect => ({
          type: defect.type || defect.defectType || 'Unknown',
          severity: defect.severity || 'Medium',
          description: defect.description || 'No description'
        }))
        : [],
      confidence: inspectionResults.confidence,
      employeeId: user?.employeeId,
      employeeName: user?.name,
      image: selectedImage,
      details: inspectionResults.details || {}
    };

    window.dispatchEvent(new CustomEvent('exportReport', { detail: report }));
  };

  const handleClearImage = () => {
    setSelectedImage(null);
    setInspectionResults(null);
  };

  return (
    <div className="relative grid grid-cols-1 lg:grid-cols-2 gap-8 transition-all duration-500">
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

      {/* ================= LEFT SIDE ================= */}
      <MultiAngleImageUpload
        onImageSelect={handleImageSelect}
        onRunInspection={handleRunInspection}
        isProcessing={isProcessing}
      />

      {/* ================= RIGHT SIDE (RESULTS) ================= */}
      <div className="
        rounded-2xl green-shadow-lg overflow-hidden
        backdrop-blur-lg
        bg-white/80 dark:bg-gray-900/60
        border border-green-500/30
        transition-all duration-500
      ">

        {/* HEADER */}
        <div className="
          bg-gradient-to-r from-gray-100 to-gray-200
          dark:from-gray-800 dark:to-gray-900
          px-6 py-4 border-b border-gray-200 dark:border-gray-700
        ">
          <h2 className="text-lg font-bold text-gray-800 dark:text-white flex items-center">
            Inspection Results
          </h2>
        </div>

        <div className="p-6">

          {inspectionResults && !isProcessing && !isUploading ? (
            <div className="space-y-6">

              {/* STATUS CARD */}
              <div className={`
                p-5 rounded-xl transition-all duration-300
                ${isStatusPass(inspectionResults.status)
                  ? 'bg-green-100 dark:bg-green-900/40'
                  : 'bg-red-100 dark:bg-red-900/40'}
              `}>
                <div className="flex justify-between items-center">
                  <h3 className={`
                    text-xl font-bold
                    ${isStatusPass(inspectionResults.status)
                      ? 'text-green-700 dark:text-green-300'
                      : 'text-red-700 dark:text-red-300'}
                  `}>
                    {inspectionResults.status}
                  </h3>

                  <span className="text-sm font-medium opacity-80">
                    {isStatusPass(inspectionResults.status)
                      ? "System Approved"
                      : "Quality Failure"}
                  </span>
                </div>
              </div>

              {/* STATS GRID */}
              <div className="grid grid-cols-2 gap-4">

                <div className="
                  p-4 rounded-xl
                  bg-gray-100 dark:bg-gray-800
                  transition-all
                ">
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Defects Detected
                  </p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {inspectionResults.defectDetails
                      ? inspectionResults.defectDetails.length
                      : 0}
                  </p>
                </div>

                <div className="
                  p-4 rounded-xl
                  bg-gray-100 dark:bg-gray-800
                  transition-all
                ">
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Confidence Score
                  </p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {(inspectionResults.confidence * 100).toFixed(1)}%
                  </p>
                </div>
              </div>

              {/* DETAILS */}
              <div className="
                p-4 rounded-xl
                bg-gray-100 dark:bg-gray-800
              ">
                <p className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                  Analysis Breakdown
                </p>

                <div className="space-y-4 text-sm">

                  {/* Overall Defects Section */}
                  {inspectionResults.defectDetails && inspectionResults.defectDetails.length > 0 ? (
                    <div className="
                      border-l-4 border-red-400
                      pl-4 py-2
                      bg-white dark:bg-gray-900
                      rounded-md shadow-sm
                    ">
                      <p className="font-semibold text-gray-800 dark:text-white">
                        Detected Defects
                      </p>
                      <ul className="mt-2 list-disc list-inside text-red-600 dark:text-red-400">
                        {inspectionResults.defectDetails.map((defect, idx) => (
                          <li key={idx}>
                            {defect.type}
                            {defect.severity &&
                              ` (Severity: ${defect.severity})`}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : (
                    <div className="
                      border-l-4 border-green-400
                      pl-4 py-2
                      bg-white dark:bg-gray-900
                      rounded-md shadow-sm
                    ">
                      <p className="font-semibold text-gray-800 dark:text-white">
                        Quality Status
                      </p>
                      <p className="mt-2 text-green-600 dark:text-green-400">
                        No defects detected - bullet meets quality standards
                      </p>
                    </div>
                  )}

                  {/* Technical Details */}
                  {inspectionResults.details &&
                  typeof inspectionResults.details === 'object' &&
                  inspectionResults.details.classPredictions ? (
                    <div className="
                      border-l-4 border-blue-400
                      pl-4 py-2
                      bg-white dark:bg-gray-900
                      rounded-md shadow-sm
                    ">
                      <p className="font-semibold text-gray-800 dark:text-white mb-2">
                        AI Classification Results
                      </p>
                      <div className="space-y-2">
                        {inspectionResults.details.classPredictions.map((prediction, idx) => (
                          <div key={idx} className="flex justify-between items-center">
                            <span className="text-sm text-gray-600 dark:text-gray-400">
                              {prediction.className}:
                            </span>
                            <span className="text-sm font-bold text-gray-800 dark:text-white">
                              {(prediction.probability * 100).toFixed(1)}%
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="
                      border-l-4 border-blue-400
                      pl-4 py-2
                      bg-white dark:bg-gray-900
                      rounded-md shadow-sm
                    ">
                      <p className="font-semibold text-gray-800 dark:text-white">
                        Technical Analysis
                      </p>
                      <p className="mt-2 text-gray-600 dark:text-gray-400">
                        Confidence: {(inspectionResults.confidence * 100).toFixed(1)}%
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* REPORT BUTTON */}
              <button
                onClick={handleGenerateReport}
                className="
                  w-full py-3 rounded-xl
                  bg-blue-600 hover:bg-blue-700
                  dark:bg-blue-500 dark:hover:bg-blue-600
                  text-white font-semibold
                  shadow-lg transition-all duration-300
                  hover:scale-[1.02]
                "
              >
                Generate Report
              </button>

            </div>

          ) : (
            <div className="
              h-64 flex flex-col items-center justify-center
              border-2 border-dashed border-gray-300 dark:border-gray-700
              rounded-xl text-center
              text-gray-500 dark:text-gray-400
            ">
              <p className="text-sm">
                No inspection results yet
              </p>
              <p className="text-xs mt-2">
                Upload images and run inspection to view analysis
              </p>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default InspectionPage;
