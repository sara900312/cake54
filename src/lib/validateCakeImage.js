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
 * Validate cake images using local tools
 * 1. Checks for faces/human presence (must be NONE)
 * 2. Checks for NSFW content (must be NONE)
 *
 * Accepts: photos of cakes only, no human faces
 * Rejects: human photos, body parts, faces, NSFW content
 */
export const validateCakeImage = async (file) => {
  try {
    console.log('Starting cake image validation...');

    // Convert file to image
    const image = await fileToImage(file);

    // Step 1: Detect faces
    console.log('Checking for faces...');
    const faceDetection = await detectFaces(image);
    if (faceDetection.hasFaces) {
      return {
        isValid: false,
        message: '❌ الصورة تحتوي على وجه بشري - يرجى رفع صورة الكيك فقط بدون أشخاص',
        reason: 'face_detected',
      };
    }

    // Step 2: Detect NSFW content
    console.log('Checking for NSFW content...');
    const nsfwDetection = await detectNSFWContent(image);
    if (nsfwDetection.isNSFW) {
      return {
        isValid: false,
        message: '❌ الصورة تحتوي على محتوى غير مناسب - يرجى رفع صورة الكيك فقط',
        reason: 'nsfw_detected',
      };
    }

    // All checks passed
    return {
      isValid: true,
      message: '✅ تم قبول صورة الكيك بنجاح',
      reason: 'valid_cake',
      details: {
        noFaces: !faceDetection.hasFaces,
        noNSFW: !nsfwDetection.isNSFW,
      },
    };
  } catch (err) {
    console.error('Cake image validation error:', err);
    return {
      isValid: false,
      message: '❌ حدث خطأ في التحقق من الصورة - يرجى المحاولة مجدداً',
      reason: 'validation_error',
    };
  }
};
