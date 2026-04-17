import React from 'react';
import { motion } from 'motion/react';
import { Star, CheckCircle2, ArrowRight, Users, MapPin, Sparkles } from 'lucide-react';
import { LOCALS, PRECIOS_PAQUETES } from '../constants';
import { Link } from 'react-router-dom';

export const Paquetes = () => {
  return (
    <div className="pt-32 pb-24 bg-bg-olive/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <motion.span 
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            className="text-secondary font-bold tracking-[0.3em] uppercase text-sm mb-4 block"
          >
            Nuestros Paquetes
          </motion.span>
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl font-serif font-bold text-primary mb-6"
          >
            Experiencias Diseñadas para Ti
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-gray-500 max-w-2xl mx-auto"
          >
            Elige uno de nuestros paquetes pre-configurados para facilitar tu planificación, o personaliza cada detalle según tus sueños.
          </motion.p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {LOCALS.map((local, index) => {
            const paquetes = PRECIOS_PAQUETES[local.id] || [];
            if (paquetes.length === 0) return null;

            return (
              <motion.div
                key={local.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-white rounded-[2.5rem] shadow-xl overflow-hidden border border-gray-100 flex flex-col"
              >
                <div className="relative h-64">
                  <img 
                    src={local.imagen} 
                    alt={local.nombre}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-primary/80 to-transparent flex items-end p-8">
                    <div>
                      <h3 className="text-2xl font-serif font-bold text-white mb-1">{local.nombre}</h3>
                      <div className="flex items-center gap-2 text-white/80 text-xs">
                        <MapPin className="w-3 h-3" /> {local.distrito}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-8 flex-grow">
                  <div className="space-y-6">
                    {paquetes.slice(0, 3).map((p, i) => (
                      <div key={i} className="group cursor-pointer">
                        <div className="flex justify-between items-center mb-2">
                          <span className="font-bold text-primary flex items-center gap-2">
                            <Sparkles className="w-4 h-4 text-secondary" /> {p.evento}
                          </span>
                          <span className="text-secondary font-bold">Desde S/ {Object.values(p.precios)[0].toLocaleString()}</span>
                        </div>
                        <div className="flex items-center gap-4 text-xs text-gray-400">
                          <span className="flex items-center gap-1"><Users className="w-3 h-3" /> {Object.keys(p.precios)[0]}+ invitados</span>
                          <span className="text-secondary group-hover:translate-x-1 transition-transform">Ver detalles →</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="p-8 pt-0 mt-auto">
                  <Link 
                    to={`/cotizar?local=${local.id}`}
                    className="block w-full bg-primary text-white py-4 rounded-xl font-bold text-center hover:bg-primary/90 transition-all shadow-lg shadow-primary/20"
                  >
                    Cotizar este Local
                  </Link>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Custom Quote CTA */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          className="mt-20 bg-secondary p-12 rounded-[3rem] text-center text-white relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-primary/20 rounded-full translate-y-1/2 -translate-x-1/2 blur-3xl" />
          
          <div className="relative z-10">
            <h3 className="text-3xl font-serif font-bold mb-4">¿Buscas algo totalmente único?</h3>
            <p className="text-white/80 mb-8 max-w-xl mx-auto">
              Nuestra herramienta de cotización personalizada te permite elegir cada servicio adicional y ajustar el presupuesto a tus necesidades exactas.
            </p>
            <Link 
              to="/cotizar"
              className="inline-flex items-center gap-2 bg-white text-secondary px-10 py-4 rounded-xl font-bold hover:bg-gray-100 transition-all shadow-xl"
            >
              Personalizar mi Cotización <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
};
