import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { Provider } from "react-redux";
import { store } from "./store";
import { Toaster } from "react-hot-toast";

// Components
import ProtectedRoute from "./components/ProtectedRoute";
import DashboardLayout from "./components/DashboardLayout";

// Pages
import Login from "./pages/Login";
import AdminDashboard from "./pages/admin/Dashboard";
import AdminRooms from "./pages/admin/Rooms";
import AdminCustomers from "./pages/admin/Customers";
import AdminAllocations from "./pages/admin/Allocations";
import AdminPayments from "./pages/admin/Payments";
import AdminComplaints from "./pages/admin/Complaints";

import CustomerDashboard from "./pages/customer/Dashboard";
import CustomerPayments from "./pages/customer/Payments";
import CustomerComplaints from "./pages/customer/Complaints";
import CustomerProfile from "./pages/customer/Profile";

export default function App() {
  return (
    <Provider store={store}>
      <Toaster 
        position="top-right" 
        toastOptions={{
          style: {
            background: "#0f172a",
            color: "#fff",
            fontSize: "13px",
            fontWeight: "600",
            borderRadius: "10px",
          },
        }}
      />
      <Router>
        <Routes>
          {/* Public Auth Gateway */}
          <Route path="/login" element={<Login />} />
          
          {/* Admin Protected Operations */}
          <Route 
            path="/admin/dashboard" 
            element={
              <ProtectedRoute allowedRoles={["ADMIN"]}>
                <DashboardLayout>
                  <AdminDashboard />
                </DashboardLayout>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin/rooms" 
            element={
              <ProtectedRoute allowedRoles={["ADMIN"]}>
                <DashboardLayout>
                  <AdminRooms />
                </DashboardLayout>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin/customers" 
            element={
              <ProtectedRoute allowedRoles={["ADMIN"]}>
                <DashboardLayout>
                  <AdminCustomers />
                </DashboardLayout>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin/allocations" 
            element={
              <ProtectedRoute allowedRoles={["ADMIN"]}>
                <DashboardLayout>
                  <AdminAllocations />
                </DashboardLayout>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin/payments" 
            element={
              <ProtectedRoute allowedRoles={["ADMIN"]}>
                <DashboardLayout>
                  <AdminPayments />
                </DashboardLayout>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin/complaints" 
            element={
              <ProtectedRoute allowedRoles={["ADMIN"]}>
                <DashboardLayout>
                  <AdminComplaints />
                </DashboardLayout>
              </ProtectedRoute>
            } 
          />

          {/* Customer Protected Portal */}
          <Route 
            path="/customer/dashboard" 
            element={
              <ProtectedRoute allowedRoles={["CUSTOMER"]}>
                <DashboardLayout>
                  <CustomerDashboard />
                </DashboardLayout>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/customer/payments" 
            element={
              <ProtectedRoute allowedRoles={["CUSTOMER"]}>
                <DashboardLayout>
                  <CustomerPayments />
                </DashboardLayout>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/customer/complaints" 
            element={
              <ProtectedRoute allowedRoles={["CUSTOMER"]}>
                <DashboardLayout>
                  <CustomerComplaints />
                </DashboardLayout>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/customer/profile" 
            element={
              <ProtectedRoute allowedRoles={["CUSTOMER"]}>
                <DashboardLayout>
                  <CustomerProfile />
                </DashboardLayout>
              </ProtectedRoute>
            } 
          />

          {/* Default Redirection Fallback */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </Router>
    </Provider>
  );
}
