import { Routes, Route, Navigate } from 'react-router-dom';
import { useUserStore } from '@memory/useUserStore';
import { Login, Signup } from '@face/pages/AuthPages';
import { Dashboard } from '@face/pages/Dashboard';
import { GameView } from '@face/pages/GameView';
import { GameGenerator } from '@face/pages/Admin/GameGenerator';
import { LeadManagement } from '@face/pages/Admin/LeadManagement';
import { MissionSelect } from '@face/pages/MissionSelect';
import { LeadForm } from '@face/pages/LeadForm';

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
    const isAuthenticated = useUserStore(state => state.isAuthenticated);
    return isAuthenticated ? <>{children}</> : <Navigate to="/login" />;
};

const AdminRoute = ({ children }: { children: React.ReactNode }) => {
    const { isAuthenticated, isAdmin } = useUserStore();
    return isAuthenticated && isAdmin ? <>{children}</> : <Navigate to="/dashboard" />;
};

export const AppRouter = () => {
    return (
        <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/lead-form" element={<LeadForm />} />

            <Route path="/dashboard" element={
                <ProtectedRoute>
                    <Dashboard />
                </ProtectedRoute>
            } />

            <Route path="/game/:id" element={
                <ProtectedRoute>
                    <GameView />
                </ProtectedRoute>
            } />

            <Route path="/missions/:category" element={
                <ProtectedRoute>
                    <MissionSelect />
                </ProtectedRoute>
            } />

            <Route path="/admin/generator" element={
                <AdminRoute>
                    <GameGenerator />
                </AdminRoute>
            } />

            <Route path="/admin/leads" element={
                <AdminRoute>
                    <LeadManagement />
                </AdminRoute>
            } />

            <Route path="/" element={<Navigate to="/dashboard" />} />
            <Route path="*" element={<div>404 - Not Found</div>} />
        </Routes>
    );
};
