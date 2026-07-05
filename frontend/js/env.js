/* ============================================================
   BSA Frontend — Environment Configuration
   API URL configuration for dev/production
   ============================================================ */

const ENV = {
  // Change this to your backend URL in production
  API_URL: 'http://localhost:5000/api',
};

// Allow override from global variable (set at build/deploy time)
if (typeof window !== 'undefined' && window.__BSA_API_URL__) {
  ENV.API_URL = window.__BSA_API_URL__;
}
