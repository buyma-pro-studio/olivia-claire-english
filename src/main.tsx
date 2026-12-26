import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

// Register lightweight Service Worker so Galaxy S25 Edge (Chrome / Samsung Internet)
// enables true native full-screen "앱 설치 (Install App)" WebAPK installation!
if ('serviceWorker' in navigator && window.location.protocol === 'https:') {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {
      // Optional enhancement; ignore in restricted environments
    });
  });
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
