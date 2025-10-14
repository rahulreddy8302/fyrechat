import { Navigate } from 'react-router-dom';
import { auth } from '../lib/auth';
import type { ReactNode } from 'react';

export default function ProtectedRoute({ children }: { children: ReactNode }) {
  return auth.isAuthed() ? children : <Navigate to="/login" replace />;
}