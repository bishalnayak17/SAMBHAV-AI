import { BrowserRouter, Routes, Route } from "react-router-dom";

import PublicLayout from "../layout/PublicLayout";
import AppShell from "../layouts/AppShell";
import ProtectedRoute from "./ProtectedRoute";

import Home from "../pages/Home";
import Login from "../pages/Login";
import Signup from "../pages/Signup";
import TheSystem from "../pages/TheSystem";
import WhySambhav from "../pages/WhySambhav";
import Privacy from "../pages/Privacy";
import Terms from "../pages/Terms";
import Contact from "../pages/Contact";
import NotFound from "../pages/NotFound";
import Dashboard from "../pages/Dashboard";
import AIAnalysis from "../pages/AIAnalysis";
import Plans from "../pages/Plans";
import ConfirmPlan from "../pages/ConfirmPlan";
import ConfirmPurchase from "../pages/PlansPurchase";
import Policies from "../pages/Policies";
import PolicyDetails from "../pages/PolicyDetails";
import NewClaim from "../pages/NewClaim";
import Receipt from "../pages/Receipt";
import DBSTest from "../pages/DBSTest";
import DBSScore from "../pages/DBSScore";
import Profile from "../pages/Profile";
import AdminDashboard from "../pages/AdminDashboard";
import AdminPolicies from "../pages/admin/AdminPolicies";
import AdminClaims from "../pages/admin/AdminClaims";
import AdminUsers from "../pages/admin/AdminUsers";
import AdminUserProfile from "../pages/admin/AdminUserProfile";
import AdminLogin from "../pages/AdminLogin";
import AdminSignup from "../pages/AdminSignup";

const AppRoutes = () => {
  return (
    <BrowserRouter>
      <Routes>
        {/* PUBLIC */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin/signup" element={<AdminSignup />} />
          <Route path="/the-system" element={<TheSystem />} />
          <Route path="/why-sambhav" element={<WhySambhav />} />
          <Route path="/ai-analysis" element={<AIAnalysis />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/contact" element={<Contact />} />
        </Route>

        {/* USER DASHBOARD - admins cannot access these routes */}
        <Route element={<ProtectedRoute requireUser />}>
          <Route element={<AppShell />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/plans" element={<Plans />} />
            <Route path="/plans/confirm" element={<ConfirmPlan />} />
            <Route path="/plans/purchase" element={<ConfirmPurchase />} />
            <Route path="/policies" element={<Policies />} />
            <Route path="/policies/:policyId" element={<PolicyDetails />} />
            <Route path="/claims/new" element={<NewClaim />} />
            <Route path="/receipt/:policyId" element={<Receipt />} />
            <Route path="/dbs-test" element={<DBSTest />} />
            <Route path="/dbs" element={<DBSScore />} />
            <Route path="/profile" element={<Profile />} />
          </Route>
        </Route>

        {/* ADMIN */}
        <Route element={<ProtectedRoute requireAdmin />}>
          <Route element={<AppShell />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/policies" element={<AdminPolicies />} />
            <Route path="/admin/claims" element={<AdminClaims />} />
            <Route path="/admin/users" element={<AdminUsers />} />
            <Route path="/admin/user-analysis/:userId" element={<AdminUserProfile />} />
          </Route>
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
};

export default AppRoutes;
