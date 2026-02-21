import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import DashboardLayout from './layouts/DashboardLayout';
import Dashboard from './pages/Dashboard';
import Vehicles from './pages/Vehicles';
import Drivers from './pages/Drivers';
import Dispatches from './pages/Dispatches';
import Maintenance from './pages/Maintenance';
import Profile from './pages/Profile';
import Settings from './pages/Settings';
import CustomerCare from './pages/CustomerCare';
import Feedback from './pages/Feedback';
import ReferAndEarn from './pages/ReferAndEarn';
import Payments from './pages/Payments';

const ProtectedRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();

  if (loading) return <div>Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" />;

  return children;
};

function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route path="/" element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
        <Route index element={<Dashboard />} />
        <Route path="profile" element={<Profile />} />
        <Route path="settings" element={<Settings />} />
        <Route path="customer-care" element={<CustomerCare />} />
        <Route path="feedback" element={<Feedback />} />
        <Route path="refer-and-earn" element={<ReferAndEarn />} />
        <Route path="payments" element={<Payments />} />
        <Route path="vehicles" element={<Vehicles />} />
        <Route path="drivers" element={<Drivers />} />
        <Route
          path="dispatch"
          element={
            <ProtectedRoute roles={['MANAGER', 'DISPATCHER']}>
              <Dispatches />
            </ProtectedRoute>
          }
        />
        <Route
          path="maintenance"
          element={
            <ProtectedRoute roles={['MANAGER', 'DISPATCHER']}>
              <Maintenance />
            </ProtectedRoute>
          }
        />
      </Route>
    </Routes>
  );
}

export default App;
