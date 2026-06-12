import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Signup from './pages/Signup';
import Register from './pages/Register';
import Login from './pages/Login';
import Onboarding from './pages/Onboarding';
import ActivityLevel from './pages/ActivityLevel';
import WeightGoal from './pages/WeightGoal';
import GoalRate from './pages/GoalRate';
import GoalOverview from './pages/GoalOverview';
import Dashboard from './pages/Dashboard';
import Diary from './pages/Diary';
import Settings from './pages/Settings';
import Account from './pages/Account';
import ProfilePage from './pages/ProfilePage';
import Targets from './pages/Targets';
import MacroEnergyTargets from './pages/MacroEnergyTargets';
import MacroScheduler from './pages/MacroScheduler';
import WeightGoalSettings from './pages/WeightGoalSettings';

function PrivateRoute({ children }) {
  const token = localStorage.getItem('token');
  return token ? children : <Navigate to="/signup" replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/signup" replace />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/onboarding" element={<Onboarding />} />
        <Route path="/activity-level" element={<ActivityLevel />} />
        <Route path="/weight-goal" element={<WeightGoal />} />
        <Route path="/goal-rate" element={<GoalRate />} />
        <Route path="/goal-overview" element={<GoalOverview />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
        <Route path="/diary" element={<PrivateRoute><Diary /></PrivateRoute>} />
        <Route path="/settings" element={<PrivateRoute><Settings /></PrivateRoute>} />
        <Route path="/account" element={<PrivateRoute><Account /></PrivateRoute>} />
        <Route path="/profile-settings" element={<PrivateRoute><ProfilePage /></PrivateRoute>} />
        <Route path="/targets" element={<PrivateRoute><Targets /></PrivateRoute>} />
        <Route path="/macro-energy-targets" element={<PrivateRoute><MacroEnergyTargets /></PrivateRoute>} />
        <Route path="/macro-scheduler" element={<PrivateRoute><MacroScheduler /></PrivateRoute>} />
        <Route path="/weight-goal-settings" element={<PrivateRoute><WeightGoalSettings /></PrivateRoute>} />
      </Routes>
    </BrowserRouter>
  );
}
