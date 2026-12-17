import Tesseract from "tesseract.js";

export async function extractTextFromImage(imagePath) {
  try {
    const result = await Tesseract.recognize(
      imagePath,
      "eng+rus",   // ❗ uzbni O‘CHIRDIK
      {
        tessedit_pageseg_mode: 6
      }
    );

    const text = result.data.text.trim();
    return text.length > 10 ? text : null;

  } catch (e) {
    console.error("OCR ERROR:", e);
    return null;
  }
}
