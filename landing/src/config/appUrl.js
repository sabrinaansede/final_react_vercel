const configuredAppUrl = import.meta.env.VITE_APP_URL || 'https://final-react-vercel.vercel.app';

export const APP_URL = configuredAppUrl.replace(/\/+$/, '');
