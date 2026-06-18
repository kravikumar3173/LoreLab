import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import './index.css';
import axios from 'axios';

let sessionId = localStorage.getItem("lorelab_session_id");
if (!sessionId) {
  sessionId = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
  localStorage.setItem("lorelab_session_id", sessionId);
}

axios.interceptors.request.use((config) => {
  if (sessionId) {
    config.headers["x-session-id"] = sessionId;
  }
  return config;
});

// Configure base URL for production deployments (e.g. Vercel -> Render)
if (import.meta.env.PROD && import.meta.env.VITE_API_URL) {
  axios.defaults.baseURL = import.meta.env.VITE_API_URL;
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
);
