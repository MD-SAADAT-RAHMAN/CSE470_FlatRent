// frontend/src/App.js
import React from "react";
import { Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

import HomePage from "./pages/HomePage";
import ApartmentList from "./pages/ApartmentList";
import ApartmentDetails from "./pages/ApartmentDetails";
import AddApartment from "./pages/AddApartment";

import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import PrivateRoute from "./components/PrivateRoute";
import AdminDashboard from "./pages/AdminDashboard";
import SellerDashboard from "./pages/SellerDashboard";
import BuyerDashboard from "./pages/BuyerDashboard";
import Messages from "./pages/Messages";
import AccountSettings from "./pages/AccountSettings";
import AboutProject from "./pages/AboutProject";
import ConstructionProgress from "./pages/ConstructionProgress";
import Documentation from "./pages/Documentation";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import Terms from "./pages/Terms";

import "./App.css";

export default function App() {
  return (
    <div className="app-shell">
      <Navbar />

      <main className="main-content">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/apartments" element={<ApartmentList />} />
          <Route path="/apartments/:id" element={<ApartmentDetails />} />
          <Route path="/messages" element={<PrivateRoute><Messages /></PrivateRoute>} />

          <Route
            path="/add-apartment"
            element={
              <PrivateRoute roles={["seller", "admin"]}>
                <AddApartment />
              </PrivateRoute>
            }
          />

          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />
          <Route path="/settings" element={<PrivateRoute><AccountSettings /></PrivateRoute>} />

          {/* Footer pages */}
          <Route path="/about" element={<AboutProject />} />
          <Route path="/progress" element={<ConstructionProgress />} />
          <Route path="/docs" element={<Documentation />} />
          <Route path="/privacy" element={<PrivacyPolicy />} />
          <Route path="/terms" element={<Terms />} />

          {/* Dashboard routes */}
          <Route
            path="/dashboard/admin"
            element={
              <PrivateRoute roles={["admin"]}>
                <AdminDashboard />
              </PrivateRoute>
            }
          />
          <Route
            path="/dashboard/seller"
            element={
              <PrivateRoute roles={["seller", "admin"]}>
                <SellerDashboard />
              </PrivateRoute>
            }
          />
          <Route
            path="/dashboard/buyer"
            element={
              <PrivateRoute roles={["buyer", "seller", "admin"]}>
                <BuyerDashboard />
              </PrivateRoute>
            }
          />
        </Routes>
      </main>

      <Footer />
    </div>
  );
}
