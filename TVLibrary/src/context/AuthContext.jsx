
import {
  createContext,
  useContext,
  useState,
  useEffect,
} from "react";

import {
  registerUser,
  loginUser,
  logoutUser,
  getCurrentSession,
} from "../services/authService";

//create authentication context
const AuthContext = createContext(null);

//custom hook for accessing authentication information
export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return context;
}

//authProvider manages authentication for application
export function AuthProvider({ children }) {
  //restore existing valid session when the app opens
  const [session, setSession] = useState(() => getCurrentSession());

  //get the current user from the session
  const user = session?.user || null;

  //check whether someone is logged in
  const isAuthenticated = user !== null;

  //register a new user
  async function register(username, password) {
    return await registerUser(username, password);
  }

  //log in existing user
  async function login(username, password) {
    const loginData = await loginUser(username, password);

    //save the session in React state
    setSession(loginData);

    return loginData.user;
  }

  //log out the current user
  function logout() {
    logoutUser();
    setSession(null);
  }

  //check whether the current user has specific role
  function hasRole(role) {
    return user?.role === role;
  }

  //automatically log out user when their session expires
  useEffect(() => {
    if (!session?.expiresAt) {
      return;
    }

    const timeRemaining = session.expiresAt - Date.now();

    if (timeRemaining <= 0) {
      logoutUser();
      setSession(null);
      return;
    }

    const expirationTimer = setTimeout(() => {
      logoutUser();
      setSession(null);
    }, timeRemaining);

    return () => clearTimeout(expirationTimer);
  }, [session?.expiresAt]);

  //information and functions available to the rest of app
  const value = {
    user,
    token: session?.token || null,
    expiresAt: session?.expiresAt || null,
    isAuthenticated,
    loading: false,
    register,
    login,
    logout,
    hasRole,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
