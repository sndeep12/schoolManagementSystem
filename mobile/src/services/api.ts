import axios from 'axios';

const API_BASE_URL = 'http://10.0.2.2:5000/api'; // Android Emulator
// Use 'http://localhost:5000/api' for web or iOS simulator

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// TODO: Add Firebase Auth token interceptor
// api.interceptors.request.use(async (config) => {
//   const token = await getFirebaseToken();
//   if (token) {
//     config.headers.Authorization = `Bearer ${token}`;
//   }
//   return config;
// });

export default api;
