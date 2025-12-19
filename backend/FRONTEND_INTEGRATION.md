# 🔗 Frontend Integration Guide

Complete guide to connect your React Native BlueDollar app to the backend API.

---

## 📁 File Structure for Frontend

Create these files in your React Native project:

```
MUSDWalletFrontend/
├── src/
│   ├── api/
│   │   ├── client.ts          # Axios instance configuration
│   │   ├── auth.ts             # Authentication API calls
│   │   ├── wallet.ts           # Wallet API calls
│   │   ├── family.ts           # Family contacts API calls
│   │   ├── transactions.ts     # Transaction API calls
│   │   ├── merchant.ts         # Merchant API calls
│   │   └── refunds.ts          # Refund API calls
│   ├── hooks/
│   │   ├── useAuth.ts          # Authentication hook
│   │   └── useApi.ts           # Generic API hook
│   └── utils/
│       └── storage.ts          # AsyncStorage wrapper
```

---

## 1️⃣ API Client Setup

### `src/api/client.ts`

```typescript
import axios, { AxiosInstance, AxiosError } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Configuration
const API_BASE_URL = __DEV__
  ? 'http://localhost:3000/api/v1'  // Development (use your machine's IP for device testing)
  : 'https://api.bluedollar.com/api/v1'; // Production

// For testing on physical device, use your machine's local IP:
// const API_BASE_URL = 'http://192.168.1.XXX:3000/api/v1';

// Create axios instance
const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - Add auth token
apiClient.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('@access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - Handle token refresh
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest: any = error.config;

    // If 401 and not already retried, try to refresh token
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = await AsyncStorage.getItem('@refresh_token');

        if (refreshToken) {
          const response = await axios.post(`${API_BASE_URL}/auth/refresh`, {
            refreshToken,
          });

          const { accessToken } = response.data.data;
          await AsyncStorage.setItem('@access_token', accessToken);

          // Retry original request
          originalRequest.headers.Authorization = `Bearer ${accessToken}`;
          return apiClient(originalRequest);
        }
      } catch (refreshError) {
        // Refresh failed - logout user
        await AsyncStorage.multiRemove(['@access_token', '@refresh_token', '@user_data']);
        // Navigate to login screen
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default apiClient;
```

---

## 2️⃣ Authentication API

### `src/api/auth.ts`

```typescript
import apiClient from './client';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface RegisterData {
  email: string;
  password: string;
  display_name?: string;
  dollar_name?: string;
  phone?: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export const authApi = {
  /**
   * Register a new user
   */
  register: async (data: RegisterData) => {
    const response = await apiClient.post('/auth/register', data);
    const { user, accessToken, refreshToken } = response.data.data;

    // Store tokens and user data
    await AsyncStorage.multiSet([
      ['@access_token', accessToken],
      ['@refresh_token', refreshToken],
      ['@user_data', JSON.stringify(user)],
    ]);

    return user;
  },

  /**
   * Login user
   */
  login: async (data: LoginData) => {
    const response = await apiClient.post('/auth/login', data);
    const { user, accessToken, refreshToken } = response.data.data;

    // Store tokens and user data
    await AsyncStorage.multiSet([
      ['@access_token', accessToken],
      ['@refresh_token', refreshToken],
      ['@user_data', JSON.stringify(user)],
    ]);

    return user;
  },

  /**
   * Logout user
   */
  logout: async () => {
    try {
      await apiClient.post('/auth/logout');
    } catch (error) {
      console.error('Logout API error:', error);
    } finally {
      // Clear local storage regardless of API call result
      await AsyncStorage.multiRemove(['@access_token', '@refresh_token', '@user_data']);
    }
  },

  /**
   * Get current user profile
   */
  getCurrentUser: async () => {
    const response = await apiClient.get('/auth/me');
    const user = response.data.data;

    // Update stored user data
    await AsyncStorage.setItem('@user_data', JSON.stringify(user));

    return user;
  },
};
```

---

## 3️⃣ Wallet API

### `src/api/wallet.ts`

```typescript
import apiClient from './client';

export const walletApi = {
  /**
   * Create a new wallet
   */
  createWallet: async (walletType: 'main' | 'collection_box' = 'main') => {
    const response = await apiClient.post('/wallets/create', {
      wallet_type: walletType,
    });
    return response.data.data;
  },

  /**
   * Import wallet from mnemonic
   */
  importWallet: async (mnemonic: string, walletType: 'main' | 'collection_box' = 'main') => {
    const response = await apiClient.post('/wallets/import', {
      mnemonic,
      wallet_type: walletType,
    });
    return response.data.data;
  },

  /**
   * Get all user wallets
   */
  getUserWallets: async () => {
    const response = await apiClient.get('/wallets');
    return response.data.data;
  },

  /**
   * Get wallet balance
   */
  getWalletBalance: async (walletId: string) => {
    const response = await apiClient.get(`/wallets/${walletId}/balance`);
    return response.data.data;
  },

  /**
   * Send transaction
   */
  sendTransaction: async (
    walletId: string,
    toAddress: string,
    amount: number,
    unit: 'bch' | 'sat' = 'sat'
  ) => {
    const response = await apiClient.post('/wallets/send', {
      wallet_id: walletId,
      to_address: toAddress,
      amount,
      unit,
    });
    return response.data.data;
  },

  /**
   * Generate payment request QR data
   */
  generatePaymentRequest: async (walletId: string, amount: number, description?: string) => {
    const response = await apiClient.post('/wallets/payment-request', {
      wallet_id: walletId,
      amount,
      description,
    });
    return response.data.data;
  },
};
```

---

## 4️⃣ Family Contacts API

### `src/api/family.ts`

```typescript
import apiClient from './client';

export interface FamilyContact {
  name: string;
  relationship?: string;
  email?: string;
  phone?: string;
  country_code?: string;
  send_method?: string;
  wallet_address?: string;
  notes?: string;
  is_favorite?: boolean;
}

export const familyApi = {
  /**
   * Get all family contacts
   */
  getAll: async (page = 1, limit = 50, search = '') => {
    const response = await apiClient.get('/family', {
      params: { page, limit, search },
    });
    return response.data;
  },

  /**
   * Create family contact
   */
  create: async (contact: FamilyContact) => {
    const response = await apiClient.post('/family', contact);
    return response.data.data;
  },

  /**
   * Update family contact
   */
  update: async (id: string, contact: Partial<FamilyContact>) => {
    const response = await apiClient.put(`/family/${id}`, contact);
    return response.data.data;
  },

  /**
   * Delete family contact
   */
  delete: async (id: string) => {
    const response = await apiClient.delete(`/family/${id}`);
    return response.data.data;
  },

  /**
   * Toggle favorite status
   */
  toggleFavorite: async (id: string) => {
    const response = await apiClient.patch(`/family/${id}/favorite`);
    return response.data.data;
  },
};
```

---

## 5️⃣ Transactions API

### `src/api/transactions.ts`

```typescript
import apiClient from './client';

export const transactionsApi = {
  /**
   * Get all transactions
   */
  getAll: async (params?: {
    page?: number;
    limit?: number;
    type?: string;
    status?: string;
    from_date?: string;
    to_date?: string;
  }) => {
    const response = await apiClient.get('/transactions', { params });
    return response.data;
  },

  /**
   * Get transaction by ID
   */
  getById: async (id: string) => {
    const response = await apiClient.get(`/transactions/${id}`);
    return response.data.data;
  },

  /**
   * Get transaction statistics
   */
  getStats: async (period: '7d' | '30d' | '90d' | '1y' = '30d') => {
    const response = await apiClient.get('/transactions/stats', {
      params: { period },
    });
    return response.data.data;
  },
};
```

---

## 6️⃣ Merchant API

### `src/api/merchant.ts`

```typescript
import apiClient from './client';

export const merchantApi = {
  /**
   * Register as merchant
   */
  register: async (data: {
    business_name: string;
    business_type?: string;
    city?: string;
    country?: string;
    phone?: string;
    email?: string;
  }) => {
    const response = await apiClient.post('/merchant/register', data);
    return response.data.data;
  },

  /**
   * Get merchant profile
   */
  getProfile: async () => {
    const response = await apiClient.get('/merchant/profile');
    return response.data.data;
  },

  /**
   * Set staff badge
   */
  setBadge: async (badgeType: 'employee' | 'manager' | 'owner') => {
    const response = await apiClient.post('/merchant/badge', {
      badge_type: badgeType,
    });
    return response.data.data;
  },

  /**
   * Get staff badge
   */
  getBadge: async () => {
    const response = await apiClient.get('/merchant/badge');
    return response.data.data;
  },
};
```

---

## 7️⃣ Refunds API

### `src/api/refunds.ts`

```typescript
import apiClient from './client';

export const refundsApi = {
  /**
   * Request refund
   */
  request: async (transactionId: string, amount: number, reason: string) => {
    const response = await apiClient.post('/refunds/request', {
      transaction_id: transactionId,
      amount,
      reason,
      type: 'async',
    });
    return response.data.data;
  },

  /**
   * Get customer refunds
   */
  getCustomerRefunds: async (page = 1, limit = 20) => {
    const response = await apiClient.get('/refunds/customer', {
      params: { page, limit },
    });
    return response.data;
  },

  /**
   * Get merchant refunds
   */
  getMerchantRefunds: async (page = 1, limit = 20, status?: string) => {
    const response = await apiClient.get('/refunds/merchant', {
      params: { page, limit, status },
    });
    return response.data;
  },

  /**
   * Approve or reject refund
   */
  updateStatus: async (id: string, status: 'approved' | 'rejected') => {
    const response = await apiClient.patch(`/refunds/${id}/status`, { status });
    return response.data.data;
  },

  /**
   * Cancel refund
   */
  cancel: async (id: string) => {
    const response = await apiClient.delete(`/refunds/${id}/cancel`);
    return response.data.data;
  },
};
```

---

## 8️⃣ Custom Hooks

### `src/hooks/useAuth.ts`

```typescript
import { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authApi } from '../api/auth';

export const useAuth = () => {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const userData = await AsyncStorage.getItem('@user_data');
      const token = await AsyncStorage.getItem('@access_token');

      if (userData && token) {
        setUser(JSON.parse(userData));
        setIsAuthenticated(true);
      }
    } catch (error) {
      console.error('Auth check error:', error);
    } finally {
      setLoading(false);
    }
  };

  const register = async (data: any) => {
    try {
      const user = await authApi.register(data);
      setUser(user);
      setIsAuthenticated(true);
      return user;
    } catch (error) {
      throw error;
    }
  };

  const login = async (email: string, password: string) => {
    try {
      const user = await authApi.login({ email, password });
      setUser(user);
      setIsAuthenticated(true);
      return user;
    } catch (error) {
      throw error;
    }
  };

  const logout = async () => {
    try {
      await authApi.logout();
      setUser(null);
      setIsAuthenticated(false);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const refreshUser = async () => {
    try {
      const user = await authApi.getCurrentUser();
      setUser(user);
      return user;
    } catch (error) {
      console.error('Refresh user error:', error);
    }
  };

  return {
    user,
    loading,
    isAuthenticated,
    register,
    login,
    logout,
    refreshUser,
  };
};
```

---

## 9️⃣ Usage Examples

### Login Screen

```typescript
import React, { useState } from 'react';
import { View, TextInput, TouchableOpacity, Text, Alert } from 'react-native';
import { useAuth } from '../hooks/useAuth';

export const LoginScreen = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login, loading } = useAuth();

  const handleLogin = async () => {
    try {
      await login(email, password);
      // Navigation will be handled by auth state change
    } catch (error: any) {
      Alert.alert('Login Failed', error.response?.data?.message || 'An error occurred');
    }
  };

  return (
    <View>
      <TextInput
        value={email}
        onChangeText={setEmail}
        placeholder="Email"
        keyboardType="email-address"
        autoCapitalize="none"
      />
      <TextInput
        value={password}
        onChangeText={setPassword}
        placeholder="Password"
        secureTextEntry
      />
      <TouchableOpacity onPress={handleLogin} disabled={loading}>
        <Text>Login</Text>
      </TouchableOpacity>
    </View>
  );
};
```

### Create Wallet Screen

```typescript
import React, { useState } from 'react';
import { View, TouchableOpacity, Text, Alert } from 'react-native';
import { walletApi } from '../api/wallet';

export const CreateWalletScreen = () => {
  const [loading, setLoading] = useState(false);

  const handleCreateWallet = async () => {
    try {
      setLoading(true);
      const wallet = await walletApi.createWallet('main');

      // IMPORTANT: Show mnemonic to user and make them save it
      Alert.alert(
        'Wallet Created!',
        `Address: ${wallet.address}\n\nMnemonic (SAVE THIS):\n${wallet.mnemonic}`,
        [
          {
            text: 'I Saved It',
            onPress: () => {
              // Navigate to wallet screen
            },
          },
        ],
        { cancelable: false }
      );
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.message || 'Failed to create wallet');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View>
      <TouchableOpacity onPress={handleCreateWallet} disabled={loading}>
        <Text>Create Wallet</Text>
      </TouchableOpacity>
    </View>
  );
};
```

### Family Contacts Screen

```typescript
import React, { useState, useEffect } from 'react';
import { View, FlatList, Text, TouchableOpacity } from 'react-native';
import { familyApi } from '../api/family';

export const FamilyContactsScreen = () => {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadContacts();
  }, []);

  const loadContacts = async () => {
    try {
      setLoading(true);
      const response = await familyApi.getAll();
      setContacts(response.data);
    } catch (error) {
      console.error('Load contacts error:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleFavorite = async (id: string) => {
    try {
      await familyApi.toggleFavorite(id);
      loadContacts();
    } catch (error) {
      console.error('Toggle favorite error:', error);
    }
  };

  return (
    <FlatList
      data={contacts}
      keyExtractor={(item: any) => item.id}
      renderItem={({ item }) => (
        <View>
          <Text>{item.name}</Text>
          <Text>{item.relationship}</Text>
          <TouchableOpacity onPress={() => toggleFavorite(item.id)}>
            <Text>{item.is_favorite ? '⭐' : '☆'}</Text>
          </TouchableOpacity>
        </View>
      )}
      refreshing={loading}
      onRefresh={loadContacts}
    />
  );
};
```

---

## 🔟 Testing on Device

### iOS Simulator
```typescript
const API_BASE_URL = 'http://localhost:3000/api/v1';
```

### Android Emulator
```typescript
const API_BASE_URL = 'http://10.0.2.2:3000/api/v1';
```

### Physical Device (Same Network)
```typescript
// Find your machine's local IP
// macOS: ifconfig | grep "inet "
// Windows: ipconfig
const API_BASE_URL = 'http://192.168.1.XXX:3000/api/v1';
```

---

## ✅ Checklist

- [ ] Install axios in React Native project
- [ ] Create API client with interceptors
- [ ] Implement all API modules
- [ ] Create useAuth hook
- [ ] Update AppContext to use real API
- [ ] Replace mock data with API calls
- [ ] Test authentication flow
- [ ] Test wallet creation
- [ ] Test all CRUD operations
- [ ] Handle error cases
- [ ] Add loading states
- [ ] Implement offline support (optional)

---

## 🚀 Quick Start

```bash
# In your React Native project
npm install axios @react-native-async-storage/async-storage

# Copy the API files to your project
# Update the contexts to use real API calls
# Test with the backend running on localhost:3000
```

---

**🎉 Your frontend is now ready to connect to the backend!**
