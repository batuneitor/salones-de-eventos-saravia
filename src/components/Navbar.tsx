import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, User, LogOut, Bell } from 'lucide-react';
import { auth, db } from '../firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { cn } from '../lib/utils';

export const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [user, setUser] = useState(auth.currentUser);
  const [unreadCount, setUnreadCount] = useState(0);
  const location = useLocation();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (user?.email === 'daghinicolle2020@gmail.com') {
      const q = query(collection(db, 'cotizaciones'), where('leido', '==', false));
      const unsubscribe = onSnapshot(q, (snapshot) => {
        setUnreadCount(snapshot.size);
      });
      return () => unsubscribe();
    } else {
      setUnreadCount(0);
    }
  }, [user]);

  const handleLogout = async () => {
    await signOut(auth);
  };

  const navLinks = [
    { name: 'Inicio', path: '/' },
    { name: 'Nuestros Salones', path: '/salones' },
    { name: 'Paquetes', path: '/paquetes' },
    { name: 'Nosotros', path: '/nosotros' },
    { name: 'Cotizar', path: '/cotizar' },
    { name: 'Contacto', path: '/contacto' },
  ];

  const isAdmin = user?.email === 'daghinicolle2020@gmail.com';

  return (
    <nav className="fixed w-full z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20">
          <div className="flex items-center">
            <Link to="/" className="flex flex-col">
              <span className="text-2xl font-serif font-bold text-primary tracking-tighter">SARAVIA</span>
              <span className="text-[10px] uppercase tracking-[0.2em] text-secondary font-medium -mt-1">Salones de Eventos</span>
            </Link>
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-8">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={cn(
                  "text-sm font-medium transition-colors hover:text-secondary",
                  location.pathname === link.path ? "text-secondary" : "text-gray-600"
                )}
              >
                {link.name}
              </Link>
            ))}
            {user ? (
              <div className="flex items-center space-x-4">
                {isAdmin && (
                  <Link to="/admin" className="relative bg-secondary/20 text-secondary px-4 py-2 rounded-full text-sm font-bold hover:bg-secondary hover:text-white transition-all flex items-center gap-2">
                    Panel Admin
                    {unreadCount > 0 && (
                      <span className="absolute -top-1 -right-1 w-5 h-5 bg-error text-white text-[10px] flex items-center justify-center rounded-full border-2 border-white animate-bounce">
                        {unreadCount}
                      </span>
                    )}
                  </Link>
                )}
                <Link to="/perfil" className="p-2 rounded-full bg-gray-50 hover:bg-gray-100 transition-colors">
                  <User className="w-5 h-5 text-gray-600" />
                </Link>
                <button onClick={handleLogout} className="text-sm font-medium text-gray-600 hover:text-error transition-colors">
                  Salir
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="bg-primary text-white px-6 py-2.5 rounded-full text-sm font-medium hover:bg-primary/90 transition-all shadow-lg shadow-primary/20"
              >
                Ingresar
              </Link>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="text-gray-600 hover:text-primary transition-colors"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden bg-white border-b border-gray-100 animate-in slide-in-from-top duration-300">
          <div className="px-4 pt-2 pb-6 space-y-2">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setIsOpen(false)}
                className={cn(
                  "block px-3 py-3 rounded-lg text-base font-medium",
                  location.pathname === link.path ? "bg-bg-beige text-secondary" : "text-gray-600 hover:bg-gray-50"
                )}
              >
                {link.name}
              </Link>
            ))}
            {!user && (
              <Link
                to="/login"
                onClick={() => setIsOpen(false)}
                className="block w-full text-center bg-primary text-white px-6 py-3 rounded-lg text-base font-medium"
              >
                Ingresar
              </Link>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};
