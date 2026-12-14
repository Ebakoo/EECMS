import { BrowserRouter, Routes, Route } from 'react-router-dom'
import './App.css'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Register from './pages/Register';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import GuestRoute from './components/GuestRoute';
import { Navigate } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import MyClaims from './pages/MyClaims';
import CreateClaim from './pages/CreateClaim';
import ClaimDetails from './pages/ClaimDetails';
function App() {
    return (
        <BrowserRouter>
        <AuthProvider>
            <Routes>
                <Route path="/login" element={  <GuestRoute>
                                                    <Login />
                                                </GuestRoute>} />
                <Route path="/register" element={<GuestRoute>
                                                    <Register />
                                                </GuestRoute>}/>
                <Route element ={<ProtectedRoute>
                                    <MainLayout />
                                    </ProtectedRoute>}>
                    <Route path="/" element={<Dashboard />} />
                    <Route path="/claims" element={<MyClaims />} />
                    <Route path="/claims/create" element={<CreateClaim />} />
                    <Route path="/claims/:id" element={<ClaimDetails />} />
                </Route>
                
                
                
                <Route path="*" element={<Navigate to="/" replace />}/>                        
            </Routes>
        </AuthProvider>
        </BrowserRouter>
        
    );
}

export default App;
