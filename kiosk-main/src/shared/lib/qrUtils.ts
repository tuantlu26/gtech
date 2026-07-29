import QRCode from 'qrcode';

/**
 * Generate QR code data URL from ticket number
 * @param ticketNumber - Ticket number to encode
 * @param options - QR code generation options
 * @returns Promise that resolves to base64 data URL
 */
export const generateQRFromTicketNumber = async (
  ticketNumber: string,
  options?: {
    width?: number;
    margin?: number;
    color?: {
      dark?: string;
      light?: string;
    };
    errorCorrectionLevel?: 'L' | 'M' | 'Q' | 'H';
  }
): Promise<string> => {
  const defaultOptions = {
    width: 256,
    margin: 2,
    color: {
      dark: '#000000',
      light: '#FFFFFF',
    },
    errorCorrectionLevel: 'M' as const,
    ...options,
  };

  try {
    const qrDataURL = await QRCode.toDataURL(ticketNumber, defaultOptions);
    return qrDataURL;
  } catch (error) {
    console.error('Failed to generate QR code:', error);
    throw new Error('QR code generation failed');
  }
};

/**
 * Generate QR code as SVG string from ticket number
 * @param ticketNumber - Ticket number to encode
 * @param options - QR code generation options
 * @returns Promise that resolves to SVG string
 */
export const generateQRSVGFromTicketNumber = async (
  ticketNumber: string,
  options?: {
    width?: number;
    margin?: number;
    color?: {
      dark?: string;
      light?: string;
    };
    errorCorrectionLevel?: 'L' | 'M' | 'Q' | 'H';
  }
): Promise<string> => {
  const defaultOptions = {
    width: 256,
    margin: 2,
    color: {
      dark: '#000000',
      light: '#FFFFFF',
    },
    errorCorrectionLevel: 'M' as const,
    ...options,
  };

  try {
    const qrSVG = await QRCode.toString(ticketNumber, {
      type: 'svg',
      ...defaultOptions,
    });
    return qrSVG;
  } catch (error) {
    console.error('Failed to generate QR code SVG:', error);
    throw new Error('QR code SVG generation failed');
  }
};

/**
 * Generate multiple QR codes from an array of ticket numbers
 * @param ticketNumbers - Array of ticket numbers
 * @param options - QR code generation options
 * @returns Promise that resolves to array of data URLs
 */
export const generateMultipleQRCodes = async (
  ticketNumbers: string[],
  options?: {
    width?: number;
    margin?: number;
    color?: {
      dark?: string;
      light?: string;
    };
    errorCorrectionLevel?: 'L' | 'M' | 'Q' | 'H';
  }
): Promise<string[]> => {
  try {
    const qrPromises = ticketNumbers.map(ticketNumber =>
      generateQRFromTicketNumber(ticketNumber, options)
    );
    return await Promise.all(qrPromises);
  } catch (error) {
    console.error('Failed to generate multiple QR codes:', error);
    throw new Error('Multiple QR code generation failed');
  }
};