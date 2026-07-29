// Constants riêng cho parking service
// export const PARKING_CONFIG = {
//   // Base URLs cho parking API
//   API_BASE_URL:
//     import.meta.env.VITE_PARKING_API_URL || 'http://api-pk8.demo.kztek.io.vn',
//   OAUTH_BASE_URL:
//     import.meta.env.VITE_PARKING_OAUTH_URL ||
//     'http://auth-pk8.demo.kztek.io.vn',

//   // LocalStorage keys riêng cho parking
//   STORAGE_KEYS: {
//     ACCESS_TOKEN: 'parking_access_token',
//     TOKEN_EXPIRY: 'parking_token_expiry',
//     USER_INFO: 'parking_user_info',
//     SETTINGS: 'parking_settings',
//   },

//   // Client credentials cho OAuth
//   OAUTH: {
//     CLIENT_ID:
//       import.meta.env.VITE_PARKING_CLIENT_ID ||
//       '34c5f942-aec6-48ec-8547-ed947b7606d2',
//     CLIENT_SECRET:
//       import.meta.env.VITE_PARKING_CLIENT_SECRET || 'CU8cEU3yJ4hCEd6QAB',
//     GRANT_TYPE: 'client_credentials' as const,
//   },

//   // Timeout và retry settings
//   REQUEST_TIMEOUT: 30000, // 30 seconds
//   MAX_RETRY_ATTEMPTS: 3,

//   // Token refresh settings
//   TOKEN_REFRESH_BUFFER: 5 * 60 * 1000, // 5 minutes buffer before expiry
// } as const

// Environment check
export const isDevelopment = import.meta.env.DEV
export const isProduction = import.meta.env.PROD
// 6e3c47f79584.ngrok.app/api/v1/proxy/port3001/connect/token'
// Constants riêng cho parking service
export const PARKING_CONFIG = {
  // Base URLs cho parking API
  API_BASE_URL: 'https://iparking-proxy-tang-2.ngrok.app/api/proxy/5000',
  OAUTH_BASE_URL: 'https://iparking-proxy-tang-2.ngrok.app/api/proxy/3001',

  // LocalStorage keys riêng cho parking
  STORAGE_KEYS: {
    ACCESS_TOKEN: 'parking_access_token',
    REFRESH_TOKEN: 'parking_refresh_token',
    TOKEN_EXPIRY: 'parking_token_expiry',
    USER_INFO: 'parking_user_info',
    SETTINGS: 'parking_settings',
  },

  // Client credentials cho OAuth
  OAUTH: {
    CLIENT_ID: '34c5f942-aec6-48ec-8547-ed947b7606d2',
    CLIENT_SECRET: 'CU8cEU3yJ4hCEd6QAB',
    GRANT_TYPE: 'client_credentials' as const,
  },

  // Timeout và retry settings
  REQUEST_TIMEOUT: 30000, // 30 seconds
  MAX_RETRY_ATTEMPTS: 3,

  // Token refresh settings
  TOKEN_REFRESH_BUFFER: 5 * 60 * 1000, // 5 minutes buffer before expiry
} as const
