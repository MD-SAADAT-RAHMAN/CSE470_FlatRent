// frontend/src/services/api.js
// this is used to make API calls to the backend server and aoid full URL typing in every request
import axios from 'axios'; // axios a popular javaScript library for making HTTP requests like GET, POST, PUT, DELETE etc. lets easily talk to the backend server

// Create an instance of Axios with default settings
const api = axios.create({
  baseURL: 'http://localhost:5001/api',  // Make sure the base URL points to your backend
  timeout: 1000, // Set a timeout for requests if it excees 1000 ms then it will fail
});

export default api;