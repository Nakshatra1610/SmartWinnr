import axios from 'axios';

const api = axios.create({
    baseURL: '/api',
    headers: {
        'Content-Type': 'application/json'
    }
});

// Request interceptor to add token
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor for error handling
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            // Token expired or invalid
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

// Auth API
export const authAPI = {
    register: (data) => api.post('/auth/register', data),
    login: (data) => api.post('/auth/login', data),
    getMe: () => api.get('/auth/me'),
    logout: () => api.post('/auth/logout')
};

// Rooms API
export const roomsAPI = {
    getRooms: () => api.get('/rooms'),
    createRoom: (data) => api.post('/rooms', data),
    getRoom: (id) => api.get(`/rooms/${id}`),
    joinRoom: (id) => api.post(`/rooms/${id}/join`),
    deleteRoom: (id) => api.delete(`/rooms/${id}`)
};

// Messages API
export const messagesAPI = {
    getMessages: (roomId, params) => api.get(`/messages/${roomId}`, { params }),
    uploadFile: (formData) => {
        return api.post('/messages/upload', formData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        });
    }
};

export default api;
