import AsyncStorage from '@react-native-async-storage/async-storage';
import { jwtDecode } from "jwt-decode";
import React, { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { Text, View } from 'react-native';

interface User {
  id: any;
  firstName: string;
  lastName: string;
  email: string;
  password: null;
  phoneNumber: string;
  address: string;
  role: string;
  profilePicture: string;
  dateOfBirth: string;
  createdAt: null;
  enabled: boolean;
  behavior: null;
  lastSeen: string;
  online: boolean;
  searchTerm: null;
  notificationToken: string;
  hobbies: string;
  country: string;
  gender: string;
  race: string;
  hobbiesList: string[];
}

interface AuthData {
  authenticated: boolean;
  token: string;
  user: User;
}

interface AuthContextType {
  isLoggedIn: boolean;
  user: AuthData | any;
  token: string;
  login: (userData: AuthData, authToken: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const mockUser: AuthData = {
    "authenticated": true,
    "token": "eyJhbGciOiJIUzUxMiJ9.eyJpc3MiOiJodHRwOi8vbG9jYWxob3N0OjgwODAiLCJzdWIiOiJuYW0uaHV5bmguY2l0MjBAZWl1LmVkdS52biIsImV4cCI6MTc1NTUwMjA2OCwiaWF0IjoxNzU1NDk4NDY4fQ.M_FVRaAuY2N5cLQV8ZP5FQU33_POkh9dmY7LNthOy2cDMrKku8UlQmtW6lx3ejToXCZfwZ61f8JEw2XaxpM1MQ",
    "user": {
      "id": 15,
      "firstName": "Nam",
      "lastName": "Huynh Nhat",
      "email": "nam.huynh.cit20@eiu.edu.vn",
      "password": null,
      "phoneNumber": "0234567890",
      "address": "address",
      "role": "USER",
      "profilePicture": "https://storage.googleapis.com/padelo-avatar/avatar.jpg",
      "dateOfBirth": "2007-08-14T17:00:00.000+00:00",
      "createdAt": null,
      "enabled": true,
      "behavior": null,
      "lastSeen": "2025-08-17T12:56:33.000+00:00",
      "online": false,
      "searchTerm": null,
      "notificationToken": "c6EHYAA0e5J9AuU8DVFo92:APA91bHF-wTNeTGNXiM5Ne6OoWbfp3zXh2gMgQom-w85McqIou_u3jweX_-h730b8amNQ98iTuu-mbD2XAykpemPfgRQEkgWvEI6xuTuuYpGrpQoodwEwLc",
      "hobbies": "[\"3D printing\", \"amateur radio\", \"Scrapbook\", \"Acting\", \"Baton twirling\", \"Candle making\", \"Calligraphy\", \"Cabaret\", \"Book restoration\", \"Board games\"]",
      "country": "Viet Nam",
      "gender": "male",
      "race": "Asian/Pacific Islander",
      "hobbiesList": [
        "3D printing",
        "amateur radio",
        "Scrapbook",
        "Acting",
        "Baton twirling",
        "Candle making",
        "Calligraphy",
        "Cabaret",
        "Book restoration",
        "Board games"
      ]
    }
  };

  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState<AuthData | null>(null);
  const [token, setToken] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadAuthData = async () => {
      try {
        const storedToken = await AsyncStorage.getItem('authToken');
        const storedUser = await AsyncStorage.getItem('authUser');
        if (storedToken && storedUser) {
          const decoded: any = jwtDecode(storedToken);
          if (decoded.exp * 1000 > Date.now()) {
            setToken(storedToken);
            setUser(JSON.parse(storedUser));
            setIsLoggedIn(true);
          } else {
            await logout();
          }
        }
      } catch (error) {
        await logout();
      } finally {
        setLoading(false);
      }
    };
    loadAuthData();
  }, []);

  const login = async (userData: AuthData, authToken: string) => {
    await AsyncStorage.setItem('authToken', authToken);
    await AsyncStorage.setItem('authUser', JSON.stringify(userData));
    setIsLoggedIn(true);
    setUser(userData);
    setToken(authToken);
  };

  const logout = async () => {
    await AsyncStorage.removeItem('authToken');
    await AsyncStorage.removeItem('authUser');
    setIsLoggedIn(false);
    setUser(null);
    setToken('');
  };

  if (loading) {
    return <View><Text>Loading...</Text></View>;
  }

  return (
    <AuthContext.Provider value={{
      isLoggedIn,
      user,
      token,
      login,
      logout
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};