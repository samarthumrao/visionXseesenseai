import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { LandingPage } from './src/pages/LandingPage';
import { VisionApp } from './src/pages/VisionApp';
import { Login } from './src/pages/Login';
import { Register } from './src/pages/Register';
import { AuthProvider } from './src/contexts/AuthContext';
import { DashboardLayout, RequireAuth } from './src/layouts/DashboardLayout';

const App: React.FC = () => {
    return (
        <AuthProvider>
            <BrowserRouter>
                <Routes>
                    <Route path="/" element={<LandingPage />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />

                    {/* Protected Routes */}
                    <Route element={<RequireAuth><DashboardLayout /></RequireAuth>}>
                        <Route path="/app" element={<VisionApp />} />
                    </Route>

                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </BrowserRouter>
        </AuthProvider>
    );
};

export default App;
