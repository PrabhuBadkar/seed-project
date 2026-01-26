import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { LandingPage } from './pages/LandingPage';

// Placeholder components for routes (to be implemented)
const StudentLogin = () => <div className="p-8 text-center"><h1 className="text-2xl font-bold">Student Login</h1><p className="text-gray-600 mt-4">Coming soon...</p></div>;
const StudentRegister = () => <div className="p-8 text-center"><h1 className="text-2xl font-bold">Student Register</h1><p className="text-gray-600 mt-4">Coming soon...</p></div>;
const RecruiterLogin = () => <div className="p-8 text-center"><h1 className="text-2xl font-bold">Recruiter Login</h1><p className="text-gray-600 mt-4">Coming soon...</p></div>;
const RecruiterRegister = () => <div className="p-8 text-center"><h1 className="text-2xl font-bold">Recruiter Register</h1><p className="text-gray-600 mt-4">Coming soon...</p></div>;

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Landing Page */}
        <Route path="/" element={<LandingPage />} />

        {/* Student Routes */}
        <Route path="/student/login" element={<StudentLogin />} />
        <Route path="/student/register" element={<StudentRegister />} />

        {/* Recruiter Routes */}
        <Route path="/recruiter/login" element={<RecruiterLogin />} />
        <Route path="/recruiter/register" element={<RecruiterRegister />} />

        {/* Catch all - redirect to landing */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
