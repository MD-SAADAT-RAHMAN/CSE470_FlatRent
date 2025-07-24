import axios from 'axios';

// Create an instance of Axios with default settings
const api = axios.create({
  baseURL: 'http://localhost:5001/api',  // Make sure the base URL points to your backend
  timeout: 1000,
});

export default api;