import React, { useRef, useState } from 'react';


const MultiAngleImageUpload = ({
  onImageSelect,
  onRunInspection,
  isProcessing
}) => {
  const fileInputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [validationError, setValidationError] = useState(null);
  const [isValidImage, setIsValidImage] = useState(null);

  /* ----------------------------------------
     FILE HANDLING
  ---------------------------------------- */

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) processFile(file);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);

    const file = event.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      processFile(file);
    }
  };

  const handleDragOver = (event) => {
    event.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => setIsDragging(false);

  const processFile = async (file) => {
    const reader = new FileReader();

    reader.onload = async (e) => {
      const imageData = e.target.result;
      setSelectedImage(imageData);

      try {
        const img = new Image();
        img.onload = async () => {
          // Basic validation - just check if it's an image
          if (img.width > 0 && img.height > 0) {
            setValidationError(null);
            setIsValidImage(true);
            onImageSelect && onImageSelect(imageData);
          } else {
            setValidationError('Invalid image file');
            setIsValidImage(false);
          }
        };
        img.src = imageData;
      } catch (error) {
        setValidationError('Failed to process image: ' + error.message);
        setIsValidImage(false);
      }
    };

    reader.readAsDataURL(file);
  };

  /* ----------------------------------------
     RUN INSPECTION
  ---------------------------------------- */

  const handleRunInspectionClick = async () => {
    if (!selectedImage || !isValidImage) return;

    try {
      // Call the parent's onRunInspection which will handle the server upload
      onRunInspection && onRunInspection({});
    } catch (error) {
      setValidationError('Inspection failed: ' + error.message);
    }
  };

  const handleClearImage = () => {
    setSelectedImage(null);
    setValidationError(null);
    setIsValidImage(null);
    onImageSelect && onImageSelect(null);
  };

  /* ----------------------------------------
     UI
  ---------------------------------------- */

  return (
    <div
      className="
        rounded-2xl green-shadow-lg p-6
        backdrop-blur-lg
        bg-white/80 dark:bg-gray-900/60
        border border-green-500/30
        transition-all duration-500
      "
    >
      <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-4">
        Bullet Inspection Upload
      </h2>

      <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
        Upload an image of the bullet for AI inspection using Teachable Machine model.
      </p>

      {!selectedImage && (
        <div
          className={`
            border-2 border-dashed rounded-xl p-12 text-center
            transition-all duration-300 cursor-pointer
            ${
              isDragging
                ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                : 'border-gray-300 dark:border-gray-700'
            }
          `}
          onClick={() => fileInputRef.current.click()}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
        >
          <p className="text-gray-600 dark:text-gray-400">
            Drag & drop image here or click to browse
          </p>
        </div>
      )}

      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileSelect}
        accept="image/*"
        className="hidden"
      />

      {selectedImage && (
        <div className="mt-6 space-y-4">

          {/* VALIDATION ERROR */}
          {validationError && (
            <div className="p-4 rounded-lg bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 text-sm">
              {validationError}
            </div>
          )}

          {/* IMAGE PREVIEW */}
          <div className="relative">
            <img
              src={selectedImage}
              alt="Inspection"
              className={`
                w-full rounded-xl border-2
                ${isValidImage === false
                  ? 'border-red-500'
                  : 'border-gray-300 dark:border-gray-700'}
              `}
            />
          </div>

          {/* ACTION BUTTON */}
          <button
            onClick={handleRunInspectionClick}
            disabled={isProcessing || !isValidImage}
            className={`
              w-full py-3 rounded-xl text-white font-semibold
              transition-all duration-300
              ${
                isProcessing || !isValidImage
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-blue-600 hover:bg-blue-700 hover:scale-[1.02]'
              }
            `}
          >
            {isProcessing
              ? 'Processing Inspection...'
              : 'Run AI Inspection'}
          </button>

          {/* CLEAR IMAGE BUTTON */}
          <button
            onClick={handleClearImage}
            disabled={isProcessing}
            className={`
              w-full py-3 rounded-xl text-white font-semibold
              transition-all duration-300
              ${
                isProcessing
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-gray-600 hover:bg-gray-700 hover:scale-[1.02]'
              }
            `}
          >
            Clear Image
          </button>
        </div>
      )}
    </div>
  );
};

export default MultiAngleImageUpload;
