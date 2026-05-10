import Tesseract from 'tesseract.js';
import * as faceapi from '@vladmandic/face-api';
import * as nsfwjs from 'nsfwjs';
import * as tf from '@tensorflow/tfjs-core';
import '@tensorflow/tfjs-backend-webgl';

let nsfwModel = null;
let faceApiModelsLoaded = false;

/**
 * Load face-api models for face detection
 */
const loadFaceApiModels = async () => {
  if (faceApiModelsLoaded) return true;
  try {
    const MODEL_URL = 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model/';
    await Promise.all([
      faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
    ]);
    faceApiModelsLoaded = true;
    return true;
  } catch (error) {
    console.error('Error loading face-api models:', error);
    return false;
  }
};

/**
 * Load NSFW model
 */
const loadNSFWModel = async () => {
  if (nsfwModel) return nsfwModel;
  try {
    nsfwModel = await nsfwjs.load();
    return nsfwModel;
  } catch (error) {
    console.error('Error loading NSFW model:', error);
    return null;
  }
};

/**
 * Convert File to HTMLImageElement
 */
const fileToImage = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = e.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

/**
 * Detect faces in image using face-api
 */
const detectFaces = async (image) => {
  try {
    const loaded = await loadFaceApiModels();
    if (!loaded) return { hasFaces: false, count: 0 };

    const detections = await faceapi.detectAllFaces(image, new faceapi.TinyFaceDetectorOptions());
    return {
      hasFaces: detections.length > 0,
      count: detections.length,
    };
  } catch (error) {
    console.error('Face detection error:', error);
    return { hasFaces: false, count: 0 };
  }
};

/**
 * Detect NSFW content
 */
const detectNSFWContent = async (image) => {
  try {
    const model = await loadNSFWModel();
    if (!model) return { isNSFW: false };

    const predictions = await model.classify(image);
    const nsfwPrediction = predictions.find(p => p.className === 'Porn' || p.className === 'Sexy');
    const isNSFW = nsfwPrediction && nsfwPrediction.probability > 0.3;

    return { isNSFW };
  } catch (error) {
    console.error('NSFW detection error:', error);
    return { isNSFW: false };
  }
};

/**
 * Detect text in image using OCR
 */
const detectText = async (file) => {
  try {
    const result = await Tesseract.recognize(file, 'ara+eng', {
      logger: (m) => {
        // Suppress logs
      },
    });

    const text = result.data.text || '';
    const confidence = result.data.confidence || 0;

    // Check if there's meaningful text/numbers
    const hasText = text.trim().length > 10; // At least 10 characters
    const hasNumbers = /\d{3,}/.test(text); // At least 3 consecutive digits

    return {
      hasText,
      hasNumbers,
      hasContent: hasText || hasNumbers,
      confidence,
      text: text.substring(0, 100), // First 100 chars for debugging
    };
  } catch (error) {
    console.error('OCR error:', error);
    return {
      hasText: false,
      hasNumbers: false,
      hasContent: false,
      confidence: 0,
      text: '',
    };
  }
};

/**
 * Validate payment proof images using local tools
 * 1. Checks for faces/human presence (must be NONE)
 * 2. Checks for NSFW content (must be NONE)
 * 3. Checks for text/numbers via OCR (must have SOME)
 *
 * Accepts: receipts with text/numbers, no faces
 * Rejects: human photos, body parts, faces, NSFW content, images without text
 */
export const validatePaymentProof = async (file) => {
  try {
    console.log('Starting payment proof validation...');

    // Convert file to image
    const image = await fileToImage(file);

    // Step 1: Detect faces
    console.log('Checking for faces...');
    const faceDetection = await detectFaces(image);
    if (faceDetection.hasFaces) {
      return {
        isValid: false,
        message: '❌ الصورة تحتوي على وجه بشري - يرجى رفع صورة وصل الدفع فقط',
        reason: 'face_detected',
      };
    }

    // Step 2: Detect NSFW content
    console.log('Checking for NSFW content...');
    const nsfwDetection = await detectNSFWContent(image);
    if (nsfwDetection.isNSFW) {
      return {
        isValid: false,
        message: '❌ الصورة تحتوي على محتوى غير مناسب - يرجى رفع صورة وصل دفع فقط',
        reason: 'nsfw_detected',
      };
    }

    // Step 3: Detect text/numbers
    console.log('Analyzing text content with OCR...');
    const textDetection = await detectText(file);
    if (!textDetection.hasContent) {
      return {
        isValid: false,
        message: '❌ الصورة لا تحتوي على نصوص أو أرقام - يرجى رفع صورة وصل الدفع (بيان تحويل بنكي أو إيصال)',
        reason: 'no_text',
      };
    }

    // All checks passed
    return {
      isValid: true,
      message: '✅ تم قبول صورة وصل الدفع بنجاح',
      reason: 'valid_proof',
      details: {
        hasText: textDetection.hasText,
        hasNumbers: textDetection.hasNumbers,
        noFaces: !faceDetection.hasFaces,
        noNSFW: !nsfwDetection.isNSFW,
      },
    };
  } catch (err) {
    console.error('Payment proof validation error:', err);
    return {
      isValid: false,
      message: '❌ حدث خطأ في التحقق من الصورة - يرجى المحاولة مجدداً',
      reason: 'validation_error',
    };
  }
};
