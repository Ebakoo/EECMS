import { BrowserRouter, Routes, Route } from 'react-router-dom'
import './App.css'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Register from './pages/Register';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
    return (
        <BrowserRouter>
        <AuthProvider>
            <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/" element={<ProtectedRoute>
                                             <Dashboard />
                                         </ProtectedRoute>} />
                                         
                <Route path='/register' element={<Register />} />
            </Routes>
        </AuthProvider>
        </BrowserRouter>
        
    );
}

export default App;
