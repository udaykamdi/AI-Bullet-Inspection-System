// src/utils/teachableMachineInspector.js
const tf = require('@tensorflow/tfjs');
const https = require('https');

class TeachableMachineInspector {
  constructor(modelUrl) {
    this.modelUrl = modelUrl;
    this.model = null;
    this.labels = ['GOOD', 'NOT RIFLE BULLET', 'DEFECTED']; // Fixed labels based on user requirements
    this.isInitialized = false;
  }

  async initialize() {
    try {
      console.log('Initializing Teachable Machine model from:', this.modelUrl);

      // Load the model
      this.model = await tf.loadLayersModel(this.modelUrl + 'model.json');

      this.isInitialized = true;
      console.log('Teachable Machine model initialized successfully');
      console.log('Labels:', this.labels);

      return true;
    } catch (error) {
      console.error('Failed to initialize Teachable Machine model:', error);
      throw error;
    }
  }

  async inspectImage(imagePath) {
    if (!this.isInitialized) {
      await this.initialize();
    }

    try {
      const sharp = require('sharp');

      // Preprocess the image
      const { data, info } = await sharp(imagePath)
        .resize(224, 224, { fit: 'cover' }) // Teachable Machine standard size
        .ensureAlpha()
        .raw()
        .toBuffer({ resolveWithObject: true });

      // Convert to tensor and normalize
      const imageTensor = tf.tidy(() => {
        // Convert RGBA to RGB
        const rgbData = new Uint8Array(info.width * info.height * 3);
        for (let i = 0, j = 0; i < data.length; i += 4, j += 3) {
          rgbData[j] = data[i];     // R
          rgbData[j + 1] = data[i + 1]; // G
          rgbData[j + 2] = data[i + 2]; // B
        }

        // Create tensor and normalize to [0, 1]
        const tensor = tf.tensor3d(rgbData, [info.height, info.width, 3])
          .toFloat()
          .div(255.0)
          .expandDims(0); // Add batch dimension

        return tensor;
      });

      // Make prediction
      const predictions = await this.model.predict(imageTensor).data();

      // Clean up tensor
      imageTensor.dispose();

      // Get the class with highest probability
      const maxProbability = Math.max(...predictions);
      const predictedClassIndex = predictions.indexOf(maxProbability);
      const predictedClass = this.labels[predictedClassIndex];

      // Determine pass/fail based on predicted class
      const passed = predictedClass === 'GOOD';

      // Map predictions to labels with percentages
      const classPredictions = this.labels.map((label, index) => ({
        className: label,
        probability: predictions[index] || 0
      }));

      // Sort by probability for better display
      classPredictions.sort((a, b) => b.probability - a.probability);

      return {
        passed,
        confidence: maxProbability.toFixed(4),
        predictedClass,
        classPredictions,
        defectDetails: this.analyzeDefects(classPredictions, passed)
      };
    } catch (error) {
      console.error('Error during image inspection:', error);
      throw error;
    }
  }

  analyzeDefects(classPredictions, passed) {
    const defects = [];

    // Find DEFECTED class prediction
    const defectedPrediction = classPredictions.find(p => p.className === 'DEFECTED');
    if (defectedPrediction && defectedPrediction.probability > 0.1) {
      defects.push({
        type: 'DEFECTED',
        description: `Image classified as DEFECTED with ${(defectedPrediction.probability * 100).toFixed(2)}% confidence`,
        severity: defectedPrediction.probability > 0.7 ? 'high' :
                  defectedPrediction.probability > 0.4 ? 'medium' : 'low',
        position: 'general'
      });
    }

    // Find NOT RIFLE BULLET class prediction
    const notRifleBulletPrediction = classPredictions.find(p => p.className === 'NOT RIFLE BULLET');
    if (notRifleBulletPrediction && notRifleBulletPrediction.probability > 0.1) {
      defects.push({
        type: 'NOT RIFLE BULLET',
        description: `Image classified as NOT RIFLE BULLET with ${(notRifleBulletPrediction.probability * 100).toFixed(2)}% confidence`,
        severity: notRifleBulletPrediction.probability > 0.7 ? 'high' :
                  notRifleBulletPrediction.probability > 0.4 ? 'medium' : 'low',
        position: 'general'
      });
    }

    return defects;
  }
}

module.exports = TeachableMachineInspector;
