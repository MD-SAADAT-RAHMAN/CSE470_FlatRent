// frontend/src/App.js

// main router and layout for web application
import { BrowserRouter as Router, Routes, Route } from "react-router-dom"; // a single page app with different routes

import HomePage from './pages/HomePage';
import ApartmentList from './pages/ApartmentList';
import AddApartment from './pages/AddApartment';  // Import AddApartment page
import Favorites from './pages/Favorites';
import Login from './pages/Login';
import Register from './pages/Register';
import Navbar from './components/Navbar';
import PrivateRoute from './components/PrivateRoute'; // Import PrivateRoute
import ApartmentDetails from './pages/ApartmentDetails'; // Import ApartmentDetails page


// Main App component that sets up the routes and layout
function App() {
  return (
    <Router>
      <Navbar /> {/* navbar always shows in all pages */}

      <Routes> {/* Groups all apps pages.*/}
        {/* Define the routes for the application */}
        <Route path="/" element={<HomePage />} />                         {/* The HomePage is the landing page of the application */}
        <Route path="/apartments" element={<ApartmentList />} />          {/* The ApartmentList shows all the apartments available */}
        <Route path="/apartments/:id" element={<ApartmentDetails />} />   {/* The ApartmentDetails shows details of a specific apartment by its ID */}

        {/* Use PrivateRoute as a wrapper to protect the add apartment page. Only logged in users can access */}
        <Route path="/add-apartment" element={ <PrivateRoute> <AddApartment /> </PrivateRoute>}/> 
        {/* <Route path="/add-apartment" element={<PrivateRoute element={<AddApartment />} />} /> */}

        <Route path="/favorites" element={<Favorites />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Routes>
    </Router>
  );
}

export default App;
