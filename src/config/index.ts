// NETWORK
const rawApiHost = (
  process.env.NEXT_PUBLIC_API_URL ||
  process.env.NEXT_PUBLIC_APP_URL ||
  'http://localhost:8080'
).replace(/\/+$/, '');

const API_BASE_URL = rawApiHost.endsWith('/api/v1')
  ? rawApiHost
  : `${rawApiHost}/api/v1`;

const NETWORK_CONFIG = {
  HOST: rawApiHost,
  API_BASE_URL,
  BASE_URL: process.env.NEXT_PUBLIC_WEB_URL || 'http://localhost:3000',
  TIMEOUT: 30000,
  RETRY: false,
  DISPLAY_ERROR: process.env.NEXT_PUBLIC_DISPLAY_ERROR === 'true',
  USE_TOKEN: true,
  WITH_METADATA: false,
};

// PATHNAME
const PATHNAME = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  VERIFY_EMAIL: '/verify-email',
  FORGOT_PASSWORD: '/forgot-password',
  RESET_PASSWORD: '/reset-password',
  ONBOARDING: '/onboarding',
  DASHBOARD: '/dashboard',
  MY_BOOKINGS: '/lich-cua-toi',
  ADMIN: '/admin',
  PERMISSION_DENIED: '/permission-denied',
};

// LAYOUT
const LAYOUT_CONFIG = {
  useSidebar: true,
  useNavbar: true,
  useFooter: true,
  useBottomNavigator: true,
};

// LANGUAGE
const LANGUAGE = {
  DEFAULT: 'vi',
};

// FIREBASE
// Also update firebase-messaging-sw.js file if update this value

const FIREBASE_DEV = {
  apiKey: 'AIzaSyCKkv7LL9tO5D0U4Cnfi3CM-OFpuyseq_M',
  authDomain: 'nextjs-core.firebaseapp.com',
  projectId: 'nextjs-core',
  storageBucket: 'nextjs-core.appspot.com',
  messagingSenderId: '905897922179',
  appId: '1:905897922179:web:b075e0fe50ba8bbafa15b6',
  measurementId: 'G-ZDEHHJF4SZ',
};

const FIREBASE = {
  apiKey: 'AIzaSyCKkv7LL9tO5D0U4Cnfi3CM-OFpuyseq_M',
  authDomain: 'nextjs-core.firebaseapp.com',
  projectId: 'nextjs-core',
  storageBucket: 'nextjs-core.appspot.com',
  messagingSenderId: '905897922179',
  appId: '1:905897922179:web:b075e0fe50ba8bbafa15b6',
  measurementId: 'G-ZDEHHJF4SZ',
};

const config = {
  NETWORK_CONFIG,
  PATHNAME,
  LAYOUT_CONFIG,
  LANGUAGE,
  FIREBASE,
  FIREBASE_DEV,
};

export default config;
