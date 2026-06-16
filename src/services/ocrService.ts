import { createWorker } from "tesseract.js";

export async function extractTextFromImage(file: File): Promise<string> {
  const worker = await createWorker("por+eng");
  try {
    const result = await worker.recognize(file);
    return result.data.text;
  } finally {
    await worker.terminate();
  }
}
