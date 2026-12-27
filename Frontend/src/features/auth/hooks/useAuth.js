import { useContext } from "react";
import { AuthContext } from "../auth.context";
import { login, logout, register, updateProfile, verifyEmail } from "../services/auth.api";

export const useAuth = () => {
  const { user, setUser, loading, sessionError, retrySession } = useContext(AuthContext);

  const withUser = async (request) => {
    const data = await request;
    if (data.user) setUser(data.user);
    return data;
  };

  return {
    user,
    loading,
    sessionError,
    retrySession,
    handleLogin: (credentials) => withUser(login(credentials)),
    handleRegister: (details) => withUser(register(details)),
    handleVerifyEmail: (details) => withUser(verifyEmail(details)),
    handleProfile: (profile) => withUser(updateProfile(profile)),
    handleLogout: async () => {
      await logout();
      setUser(null);
    },
  };
};
