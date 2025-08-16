// frontend/src/App.js
import { Routes, Route } from 'react-router-dom'; // no need for BrowserRouter here
import Navbar from './components/Navbar';  // Navbar component
import HomePage from './pages/HomePage';
import ApartmentList from './pages/ApartmentList';
import AddApartment from './pages/AddApartment';
import Favorites from './pages/Favorites';
import Login from './pages/Login';
import Register from './pages/Register';
import PrivateRoute from './components/PrivateRoute'; // PrivateRoute for protected routes
import ApartmentDetails from './pages/ApartmentDetails'; // Import ApartmentDetails

function App() {
  return (
    <>
      <Navbar /> {/* Navbar is inside Router, will work with useNavigate */}

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/apartments" element={<ApartmentList />} />
        <Route path="/apartments/:id" element={<ApartmentDetails />} /> {/* ApartmentDetails component */}
        <Route path="/add-apartment" element={
          <PrivateRoute>
            <AddApartment />
          </PrivateRoute>
        } />
        <Route path="/favorites" element={<Favorites />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Routes>
    </>
  );
}

export default App;
