import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { DataProvider } from './contexts/DataContext';
import { LanguageProvider } from './contexts/LanguageContext';
import LoginScreen from './pages/LoginScreen';
import Layout from './components/Layout';
import LotSetupScreen from './pages/LotSetupScreen';
import InspectionScreen from './pages/InspectionScreen';
import ReportScreen from './pages/ReportScreen';

// Protected Route Wrapper
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
};

const App: React.FC = () => {
  return (
    <HashRouter>
      <AuthProvider>
        <DataProvider>
          <LanguageProvider>
            <Routes>
              <Route path="/login" element={<LoginScreen />} />
              <Route path="/" element={<Navigate to="/step1" replace />} />
              
              <Route path="/step1" element={
                <ProtectedRoute>
                  <Layout step={1} titleKey="basicInfo">
                    <LotSetupScreen />
                  </Layout>
                </ProtectedRoute>
              } />
              
              <Route path="/step2" element={
                <ProtectedRoute>
                  <Layout step={2} titleKey="defectRecording">
                    <InspectionScreen />
                  </Layout>
                </ProtectedRoute>
              } />
              
              <Route path="/step3" element={
                <ProtectedRoute>
                  <Layout step={3} titleKey="inspectionReport">
                    <ReportScreen />
                  </Layout>
                </ProtectedRoute>
              } />
            </Routes>
          </LanguageProvider>
        </DataProvider>
      </AuthProvider>
    </HashRouter>
  );
};

export default App;