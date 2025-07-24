import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import HomePage from './pages/HomePage';
import ApartmentList from './pages/ApartmentList';
import AddApartment from './pages/AddApartment';  // Import AddApartment page
import Favorites from './pages/Favorites';
import Login from './pages/Login';
import Register from './pages/Register';
import Navbar from './components/Navbar';
import PrivateRoute from './components/PrivateRoute'; // Import PrivateRoute
import ApartmentDetails from './pages/ApartmentDetails'; // Import ApartmentDetails page

function App() {
  return (
    <Router>
      <Navbar /> {/* Assuming the Navbar should be visible on all pages */}

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/apartments" element={<ApartmentList />} />
        <Route path="/apartments/:id" element={<ApartmentDetails />} /> // Route for apartment details

        {/* Use PrivateRoute as a wrapper to protect the route */}
        <Route path="/add-apartment" element={ <PrivateRoute> <AddApartment /> </PrivateRoute>}/> // Protect the AddApartment route
        <Route path="/add-apartment" element={<PrivateRoute element={<AddApartment />} />} /> // Protect the AddApartment route

        <Route path="/favorites" element={<Favorites />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Routes>
    </Router>
  );
}

export default App;
