import React from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Instagram, Mail, Phone, MapPin } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="bg-primary text-white pt-20 pb-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
          <div className="col-span-1 md:col-span-1">
            <Link to="/" className="flex flex-col mb-6">
              <span className="text-3xl font-serif font-bold text-white tracking-tighter">SARAVIA</span>
              <span className="text-[10px] uppercase tracking-[0.2em] text-secondary font-medium -mt-1">Salones de Eventos</span>
            </Link>
            <p className="text-gray-400 text-sm leading-relaxed">
              Líderes en la organización de eventos exclusivos en Lima Sur. Creamos experiencias memorables con elegancia y distinción.
            </p>
          </div>

          <div>
            <h4 className="text-lg font-serif font-bold mb-6">Enlaces Rápidos</h4>
            <ul className="space-y-4 text-gray-400 text-sm">
              <li><Link to="/salones" className="hover:text-secondary transition-colors">Nuestros Salones</Link></li>
              <li><Link to="/cotizar" className="hover:text-secondary transition-colors">Cotizar Evento</Link></li>
              <li><Link to="/contacto" className="hover:text-secondary transition-colors">Contacto</Link></li>
              <li><Link to="/terminos" className="hover:text-secondary transition-colors">Términos y Condiciones</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-lg font-serif font-bold mb-6">Contacto</h4>
            <ul className="space-y-4 text-gray-400 text-sm">
              <li className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-secondary" /> +51 981 537 207
              </li>
              <li className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-secondary" /> promotoradeeventossaravia@gmail.com
              </li>
              <li className="flex items-center gap-3">
                <MapPin className="w-4 h-4 text-secondary" /> Chorrillos, Lima - Perú
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-lg font-serif font-bold mb-6">Síguenos</h4>
            <div className="flex gap-4">
              <a href="#" className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-secondary transition-all">
                <Facebook className="w-5 h-5" />
              </a>
              <a href="#" className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-secondary transition-all">
                <Instagram className="w-5 h-5" />
              </a>
            </div>
          </div>
        </div>

        <div className="pt-8 border-t border-white/10 text-center text-gray-500 text-xs">
          <p>&copy; {new Date().getFullYear()} Salones de Eventos SARAVIA. Todos los derechos reservados.</p>
          <p className="mt-2">Diseñado por Daghianna Nicolle Senador Tropyta</p>
        </div>
      </div>
    </footer>
  );
};
