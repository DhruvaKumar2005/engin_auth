import api from './api';

export const authService = {
  login: async (credentials) => {
    try {
      console.log('Logging in user:', credentials.email);
      const response = await api.post('/login', credentials);
      
      // Check if login was actually successful
      if (!response.data.success) {
        throw { message: response.data.message || 'Login failed' };
      }
      
      // Store token if provided by backend
      if (response.data.token) {
        localStorage.setItem('authToken', response.data.token);
      }
      
      return response.data;
    } catch (error) {
      console.error('Login error:', error);
      
      if (error.code === 'ERR_NETWORK') {
        throw { message: 'Cannot connect to server. Please check if the backend is running.' };
      }
      
      // Throw the actual error from backend
      throw error.response?.data || error;
    }
  },

  register: async (userData) => {
    try {
      console.log('Registering user:', userData);
      const response = await api.post('/register', userData);
      
      // Check if registration was successful
      if (!response.data.success) {
        throw { message: response.data.message || 'Registration failed' };
      }
      
      return response.data;
    } catch (error) {
      console.error('Registration error:', error);
      
      if (error.code === 'ERR_NETWORK') {
        throw { message: 'Cannot connect to server. Please check if the backend is running.' };
      }
      
      throw error.response?.data || error;
    }
  },

  logout: async () => {
    try {
      const response = await api.post('/logout');
      localStorage.removeItem('authToken');
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: error.message };
    }
  },

  sendVerifyOtp: async () => {
    try {
      const response = await api.post('/send-verify-otp');
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: error.message };
    }
  },

  verifyEmail: async (otpData) => {
    try {
      const response = await api.post('/verify-account', otpData);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: error.message };
    }
  },

  isAuthenticated: async () => {
    try {
      const response = await api.post('/is-auth');
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: error.message };
    }
  },

  sendResetOtp: async (email) => {
    try {
      const response = await api.post('/send-reset-otp', { email });
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: error.message };
    }
  },

  resetPassword: async (resetData) => {
    try {
      const response = await api.post('/reset-password', resetData);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: error.message };
    }
  }
};
