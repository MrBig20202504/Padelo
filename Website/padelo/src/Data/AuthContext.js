import React, { createContext, useContext, useState, useEffect } from 'react';
import { jwtDecode } from "jwt-decode";

const AuthContext = createContext();
export const AuthProvider = ({ children }) => {
  const mockUser = {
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
  const [user, setUser] = useState(null);
  const [token, setToken] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedToken = localStorage.getItem('authToken');
    const storedUser = localStorage.getItem('authUser');
    if (storedToken && storedUser) {
      try {
        const decoded = jwtDecode(storedToken);
        if (decoded.exp * 1000 > Date.now()) {
          setToken(storedToken);
          setUser(JSON.parse(storedUser));
          setIsLoggedIn(true);
        } else {
          logout();
        }
      } catch (error) {
        logout();
      }
    } else if (!user) {
      setUser(mockUser.user);
      setToken(mockUser.token);
      setIsLoggedIn(true);
    }
    setLoading(false);
  }, []);

  const updateAccount = (userData) => {
    localStorage.setItem('authUser', JSON.stringify(userData));
    setUser(userData);
  };

  const login = (userData, authToken) => {
    localStorage.setItem('authToken', authToken);
    localStorage.setItem('authUser', JSON.stringify(userData));
    setIsLoggedIn(true);
    setUser(userData);
    setToken(authToken);
  };

  // const logout = () => {
  //   window.location.href = `/signin`;
  //   localStorage.removeItem('authToken');
  //   localStorage.removeItem('authUser');
  //   setIsLoggedIn(false);
  //   setUser(null);
  //   setToken('');
  // };

  const logout = () => {
    window.location.href = `/signin`;
    localStorage.removeItem('authToken');
    localStorage.removeItem('authUser');
    setIsLoggedIn(false);
    setUser(null);
    setToken('');
  };

  if (loading) {
    return <div>Loading...</div>;
  }
  return (
    <AuthContext.Provider value={{
      isLoggedIn,
      user,
      updateAccount,
      token,
      login,
      logout
    }}>
      {children}
    </AuthContext.Provider>
  );
};
export const useAuth = () => useContext(AuthContext);