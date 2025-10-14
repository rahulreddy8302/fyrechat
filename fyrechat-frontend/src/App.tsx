// src/App.tsx
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './routes/ProtectedRoute';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import Chat from './pages/Chat';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace/>} />
        <Route path="/login" element={<Login/>} />
        <Route path="/signup" element={<Signup/>} />
        <Route path="/dashboard" element={
          <ProtectedRoute><Dashboard/></ProtectedRoute>
        }/>
        <Route path="/dashboard" element={
          <ProtectedRoute><Chat/></ProtectedRoute>} />

        <Route path="/" element={<Navigate to="/chat" replace/>} />
        <Route path="/chat" element={<ProtectedRoute><Chat/></ProtectedRoute>} />
      </Routes>
    </BrowserRouter>
  );
}