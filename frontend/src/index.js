// frontend/src/index.js
import React from 'react'; // Import React library for building UI
import ReactDOM from 'react-dom/client'; // for showing react components in browser
import './index.css';
import App from './App';
import reportWebVitals from './reportWebVitals'; // for measuring performance in the app

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />                  {/* start application component */}
  </React.StrictMode>        // identify potential problems in the application
);

reportWebVitals();  // needed for analyzing performance metrics