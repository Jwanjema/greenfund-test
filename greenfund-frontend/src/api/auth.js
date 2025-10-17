import axiosInstance from './axios';

export const authService = {
  // FastAPI uses OAuth2PasswordRequestForm at /api/token
  login: async (email, password) => {
    const params = new URLSearchParams();
    params.append('username', email);
    params.append('password', password);
    const response = await axiosInstance.post('/token', params, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    });
    if (response.data.access_token) {
      localStorage.setItem('token', response.data.access_token);
    }
    return response.data;
  },

  // Backend expects full_name, email, password at /api/register
  register: async (userData) => {
    const payload = {
      full_name: userData.full_name || userData.name || '',
      email: userData.email,
      password: userData.password,
    };
    const response = await axiosInstance.post('/register', payload);
    return response.data;
  },

  // Placeholder password reset request (to integrate with backend later)
  requestPasswordReset: async (email) => {
    // If backend endpoint exists, call it here, e.g.:
    // const response = await axiosInstance.post('/password-reset-request', { email });
    // return response.data;
    return Promise.resolve({ success: true, message: 'If this email exists, a reset link has been sent.' });
  },

  logout: () => {
    localStorage.removeItem('token');
  },

  getCurrentUser: () => {
    const token = localStorage.getItem('token');
    return token ? { token } : null;
  },
};

export default authService;