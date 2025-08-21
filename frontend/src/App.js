// frontend/src/App.js
import React from "react";
import { Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

import HomePage from "./pages/HomePage";
import ApartmentList from "./pages/ApartmentList";
import ApartmentDetails from "./pages/ApartmentDetails";
import AddApartment from "./pages/AddApartment";
import Favorites from "./pages/Favorites";
import Login from "./pages/Login";
import Register from "./pages/Register";
import PrivateRoute from "./components/PrivateRoute";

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
          <Route
            path="/add-apartment"
            element={
              <PrivateRoute roles={["seller", "admin"]}>
                <AddApartment />
              </PrivateRoute>
            }
          />
          <Route path="/favorites" element={<Favorites />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Routes>
      </main>

      <Footer />
    </div>
  );
}
