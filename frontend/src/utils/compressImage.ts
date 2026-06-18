import imageCompression from "browser-image-compression";

/**
 * Compresses an image client side using browser-image-compression
 */
export async function compressImage(file: File): Promise<{
  compressedFile: File;
  beforeSizeStr: string;
  afterSizeStr: string;
}> {
  const beforeSizeMB = file.size / (1024 * 1024);
  const beforeSizeStr = beforeSizeMB.toFixed(2) + " MB";

  const options = {
    maxSizeMB: 1,
    maxWidthOrHeight: 1200,
    useWebWorker: true,
  };

  try {
    const compressedFile = await imageCompression(file, options);
    const afterSizeMB = compressedFile.size / (1024 * 1024);
    const afterSizeStr = afterSizeMB.toFixed(2) + " MB";
    return { compressedFile, beforeSizeStr, afterSizeStr };
  } catch (error) {
    console.error("Image compression error:", error);
    // Return original if compression fails
    return { compressedFile: file, beforeSizeStr, afterSizeStr: beforeSizeStr };
  }
}
