import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { Home } from './components/Home';
import { Salones } from './components/Salones';
import { Login } from './components/Login';
import { Cotizar } from './components/Cotizar';
import { Paquetes } from './components/Paquetes';
import { Contacto } from './components/Contacto';
import { Nosotros } from './components/Nosotros';
import { Perfil } from './components/Perfil';
import { AdminDashboard } from './components/AdminDashboard';
import { LocalDetail } from './components/LocalDetail';
import { Footer } from './components/Footer';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-bg-olive flex flex-col">
        <Navbar />
        <main className="flex-grow">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/salones" element={<Salones />} />
            <Route path="/salones/:id" element={<LocalDetail />} />
            <Route path="/nosotros" element={<Nosotros />} />
            <Route path="/perfil" element={<Perfil />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/login" element={<Login />} />
            <Route path="/cotizar" element={<Cotizar />} />
            <Route path="/paquetes" element={<Paquetes />} />
            <Route path="/contacto" element={<Contacto />} />
            <Route path="*" element={<Home />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  );
}

export default App;
