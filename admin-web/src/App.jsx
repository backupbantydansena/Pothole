import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import AdminLogin from './pages/AdminLogin';
import Dashboard from './pages/Dashboard';
import ComplaintManagement from './pages/ComplaintManagement';
import './App.css';

const PrivateRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  return token ? children : <AdminLogin />;
};

function App() {
  return (
    <Router>
      <div className="App">
        <Navbar />
        <Routes>
          <Route path="/login" element={<AdminLogin />} />
          <Route path="/" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
          <Route path="/complaints" element={<PrivateRoute><ComplaintManagement /></PrivateRoute>} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
