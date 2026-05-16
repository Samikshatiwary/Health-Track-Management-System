const Tesseract = require('tesseract.js');

/**
 * Run Tesseract OCR over an image at the given path.
 * Returns the recognized text as a single string.
 *
 * Tesseract caches language data under node_modules on first run; the very
 * first call will be slow as the English model downloads.
 */
const recognizeImage = async (filePath) => {
  const result = await Tesseract.recognize(filePath, 'eng', {
    // logger: (m) => console.log(m),  // uncomment for progress logs
  });
  return result.data.text || '';
};

module.exports = { recognizeImage };
