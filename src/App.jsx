import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import AuthService from './services/authService';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard'; // Farmer dashboard
import ConsumerDashboard from './pages/ConsumerDashboard';
import RetailerDashboard from './pages/RetailerDashboard';
import AdminDashboard from './pages/AdminDashboard';
import WholesalerDashboard from './pages/WholesalerDashboard';
import Trace from './pages/Trace';
import Verification from './pages/Verification';
import LoadingScreen from './components/LoadingScreen'; // Import the LoadingScreen component

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [theme, setTheme] = useState('light');
  const [isLoading, setIsLoading] = useState(true); // Add loading state

  // Check authentication on app load
  useEffect(() => {
    const checkAuth = async () => {
      try {
        setIsLoading(true); // Show loading screen during auth check
        if (AuthService.isAuthenticated()) {
          const userData = AuthService.getCurrentUser();
          if (userData) {
            setUser(userData);
            setIsAuthenticated(true);
            console.log('User data on load:', userData); // Debug log
          }
        }
      } catch (error) {
        console.error('Auth check failed:', error);
        AuthService.logout();
      } finally {
        setIsLoading(false); // Hide loading screen after auth check
      }
    };

    checkAuth();
    const savedTheme = localStorage.getItem('theme') || 'light';
    setTheme(savedTheme);
  }, []);

  // Apply theme
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Login handler
  const login = (userData) => {
    setUser(userData);
    setIsAuthenticated(true);
    localStorage.setItem('cropAppUser', JSON.stringify(userData));
    console.log('Logged in user:', userData); // Debug log
  };

  // Logout handler
  const logout = () => {
    AuthService.logout();
    setUser(null);
    setIsAuthenticated(false);
    localStorage.removeItem('cropAppUser');
  };

  // Update user handler
  const updateUser = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('userData', JSON.stringify(updatedUser));
    localStorage.setItem('cropAppUser', JSON.stringify(updatedUser));
  };

  // Render loading screen while checking authentication
  if (isLoading) {
    return <LoadingScreen />;
  }

  return (
    <div className="min-h-screen max-h-screen overflow-hidden bg-gray-50 dark:bg-gray-900 transition-colors">
      <Routes>
        {/* Default route */}
        <Route
          path="/"
          element={
            isAuthenticated ? <Navigate to="/dashboard" replace /> : <Login onLogin={login} />
          }
        />

        {/* Login */}
        <Route
          path="/login"
          element={
            isAuthenticated ? <Navigate to="/dashboard" replace /> : <Login onLogin={login} />
          }
        />

        {/* Register */}
        <Route
          path="/register"
          element={
            isAuthenticated ? <Navigate to="/dashboard" replace /> : <Register onRegister={login} />
          }
        />

        {/* Role-based dashboards */}
        <Route
          path="/dashboard"
          element={
            isAuthenticated ? (
              (() => {
                switch (user?.role) {
                  case 'Consumer':
                    return (
                      <ConsumerDashboard
                        user={user}
                        onLogout={logout}
                        theme={theme}
                        setTheme={setTheme}
                        onUpdateUser={updateUser}
                      />
                    );
                  case 'Retailer':
                    return (
                      <RetailerDashboard
                        user={user}
                        onLogout={logout}
                        theme={theme}
                        setTheme={setTheme}
                        onUpdateUser={updateUser}
                      />
                    );
                  case 'Admin':
                    return (
                      <AdminDashboard
                        user={user}
                        onLogout={logout}
                        theme={theme}
                        setTheme={setTheme}
                        onUpdateUser={updateUser}
                      />
                    );
                  case 'Wholesaler': // Added Wholesaler role
                    return (
                      <WholesalerDashboard
                        user={user}
                        onLogout={logout}
                        theme={theme}
                        setTheme={setTheme}
                        onUpdateUser={updateUser}
                      />
                    );
                  default:
                    return (
                      <Dashboard
                        user={user}
                        onLogout={logout}
                        theme={theme}
                        setTheme={setTheme}
                        onUpdateUser={updateUser}
                      />
                    ); // Default to farmer dashboard
                }
              })()
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        {/* Dedicated Wholesaler route (optional, for direct access) */}
        <Route
          path="/wholesaler"
          element={
            isAuthenticated && user?.role === 'Wholesaler' ? (
              <WholesalerDashboard
                user={user}
                onLogout={logout}
                theme={theme}
                setTheme={setTheme}
                onUpdateUser={updateUser}
              />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        {/* Trace page */}
        <Route
          path="/trace"
          element={
            isAuthenticated ? (
              <Trace
                user={user}
                onLogout={logout}
                theme={theme}
                setTheme={setTheme}
                onUpdateUser={updateUser}
              />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        {/* Verification page */}
        <Route
          path="/verification"
          element={
            isAuthenticated ? (
              <Verification
                user={user}
                onLogout={logout}
                theme={theme}
                setTheme={setTheme}
                onUpdateUser={updateUser}
              />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
      </Routes>
    </div>
  );
}

export default App;