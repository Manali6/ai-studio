import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import StudioPage from './pages/StudioPage';
import { authService } from './services/api';

function App() {
    const [isAuthenticated, setIsAuthenticated] = useState(authService.isAuthenticated());

    useEffect(() => {
        setIsAuthenticated(authService.isAuthenticated());
    }, []);

    return (
        <Router>
            <Routes>
                <Route
                    path="/login"
                    element={!isAuthenticated ? <LoginPage /> : <Navigate to="/studio" replace />}
                />
                <Route
                    path="/signup"
                    element={!isAuthenticated ? <SignupPage /> : <Navigate to="/studio" replace />}
                />
                <Route
                    path="/studio"
                    element={isAuthenticated ? <StudioPage /> : <Navigate to="/login" replace />}
                />
                <Route path="/" element={<Navigate to="/studio" replace />} />
            </Routes>
        </Router>
    );
}

export default App;
