/**
 * Generic utilities for handling base64 images
 * Can be used for any base64 image conversion and download operations
 */

/**
 * Converts a base64 string to a data URI
 * @param base64String - The base64 string to convert
 * @param mimeType - The MIME type of the image (default: 'image/png')
 * @returns The data URI string
 */
export const convertBase64ToDataUri = (
  base64String: string,
  mimeType: string = "image/png"
): string => {
  if (!base64String) {
    return "";
  }

  const dataUri = `data:${mimeType};base64,${base64String}`;

  return dataUri;
};

/**
 * Downloads a base64 image with a specified filename
 * @param base64String - The base64 string of the image
 * @param filename - The filename for the downloaded image
 * @param mimeType - The MIME type of the image (default: 'image/png')
 */
export const downloadBase64Image = (
  base64String: string,
  filename: string,
  mimeType: string = "image/png"
): void => {
  if (!base64String) {
    return;
  }

  try {
    const dataUri = convertBase64ToDataUri(base64String, mimeType);

    const link = document.createElement("a");
    link.href = dataUri;
    link.download = filename;

    // Append to body, click, and remove
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } catch (error) {
    console.error("❌ [DEBUG] Base64 Utils - Download failed:", error);
  }
};

/**
 * Validates if a string is a valid base64 string
 * @param str - The string to validate
 * @returns true if valid base64, false otherwise
 */
export const isValidBase64 = (str: string): boolean => {
  if (!str) {
    return false;
  }

  try {
    const isValid = btoa(atob(str)) === str;

    return isValid;
  } catch (error) {
    console.warn("⚠️ [DEBUG] Base64 Utils - Validation failed:", error);
    return false;
  }
};

/**
 * Gets the size of a base64 string in bytes
 * @param base64String - The base64 string
 * @returns The size in bytes
 */
export const getBase64ImageSize = (base64String: string): number => {
  if (!base64String) {
    return 0;
  }

  const size = (base64String.length * 3) / 4;

  return size;
};

/**
 * Converts a base64 string to a Blob object
 * @param base64String - The base64 string to convert
 * @param mimeType - The MIME type of the blob (default: 'image/png')
 * @returns The Blob object
 */
export const base64ToBlob = (
  base64String: string,
  mimeType: string = "image/png"
): Blob => {
  if (!base64String) {
    return new Blob([], { type: mimeType });
  }

  try {
    const byteCharacters = atob(base64String);
    const byteNumbers = new Array(byteCharacters.length);

    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }

    const byteArray = new Uint8Array(byteNumbers);
    const blob = new Blob([byteArray], { type: mimeType });

    return blob;
  } catch (error) {
    console.error("❌ [DEBUG] Base64 Utils - Blob conversion failed:", error);
    return new Blob([], { type: mimeType });
  }
};

/**
 * Converts a File object to a base64 string
 * @param file - The File object to convert
 * @returns Promise that resolves to the base64 string
 */
export const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      const result = reader.result as string;

      // Remove data URI prefix if present
      const base64String = result.includes(",") ? result.split(",")[1] : result;
      resolve(base64String);
    };

    reader.onerror = (error) => {
      console.error("❌ [DEBUG] Base64 Utils - File conversion failed:", {
        fileName: file.name,
        error: error.target?.error?.message || "Unknown error",
      });
      reject(error);
    };

    reader.readAsDataURL(file);
  });
};
