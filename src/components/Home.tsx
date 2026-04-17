import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Star, Calendar, MapPin, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { LOCALS } from '../constants';
import { db } from '../firebase';
import { doc, getDoc } from 'firebase/firestore';

export const Home = () => {
  const [dbLocals, setDbLocals] = useState<any[]>(LOCALS);

  useEffect(() => {
    const fetchLocals = async () => {
      try {
        const configDoc = await getDoc(doc(db, 'configuracion', 'locals'));
        if (configDoc.exists() && configDoc.data().items) {
          setDbLocals(configDoc.data().items);
        }
      } catch (error) {
        console.error("Error fetching locals from DB:", error);
      }
    };
    fetchLocals();
  }, []);

  return (
    <div className="pt-20">
      {/* Hero Section */}
      <section className="relative h-[90vh] flex items-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&q=80&w=2000"
            alt="Hero Background"
            className="w-full h-full object-cover scale-105"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px]" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-white">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-3xl"
          >
            <h1 className="text-5xl md:text-7xl font-serif font-bold mb-6 leading-tight">
              Donde tus sueños se hacen <span className="text-secondary italic">realidad</span>
            </h1>
            <p className="text-lg md:text-xl text-gray-100 mb-10 max-w-xl leading-relaxed">
              Descubre los salones más exclusivos de Lima Sur para bodas, quinceañeros y eventos corporativos. Elegancia, distinción y un servicio impecable.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                to="/salones"
                className="bg-secondary text-white px-8 py-4 rounded-full font-bold flex items-center justify-center gap-2 hover:bg-secondary/90 transition-all shadow-xl shadow-secondary/20"
              >
                Ver Salones <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                to="/cotizar"
                className="bg-white/10 backdrop-blur-md border border-white/20 text-white px-8 py-4 rounded-full font-bold flex items-center justify-center hover:bg-white/20 transition-all"
              >
                Cotizar Evento
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Featured Venues */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-serif font-bold text-primary mb-4">Nuestros Locales Exclusivos</h2>
            <div className="w-24 h-1 bg-secondary mx-auto mb-6" />
            <p className="text-gray-600 max-w-2xl mx-auto">
              Contamos con 5 sedes estratégicamente ubicadas, cada una con un estilo único para adaptarse a tu celebración.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {dbLocals.slice(0, 3).map((local, index) => (
              <motion.div
                key={local.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="group bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-500"
              >
                <div className="relative h-64 overflow-hidden">
                  <img
                    src={local.imagen}
                    alt={local.nombre}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute top-4 right-4 bg-white/90 backdrop-blur px-3 py-1 rounded-full text-xs font-bold text-secondary flex items-center gap-1">
                    <Star className="w-3 h-3 fill-secondary" /> 4.9
                  </div>
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-serif font-bold text-primary mb-2">{local.nombre}</h3>
                  <div className="flex items-center gap-2 text-gray-500 text-sm mb-4">
                    <MapPin className="w-4 h-4" /> {local.distrito}
                  </div>
                  <div className="flex justify-between items-center pt-4 border-t border-gray-50">
                    <div className="flex items-center gap-1 text-gray-600 text-sm">
                      <Users className="w-4 h-4" /> Hasta {local.capacidad_maxima}
                    </div>
                    <Link
                      to={`/salones/${local.id}`}
                      className="text-secondary font-bold text-sm hover:underline"
                    >
                      Ver Detalles
                    </Link>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-20 bg-primary text-white overflow-hidden relative">
        <div className="absolute top-0 right-0 w-64 h-64 bg-secondary/10 rounded-full blur-3xl -mr-32 -mt-32" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-4xl md:text-5xl font-serif font-bold text-secondary mb-2">15+</div>
              <div className="text-gray-400 text-sm uppercase tracking-widest">Años de Experiencia</div>
            </div>
            <div>
              <div className="text-4xl md:text-5xl font-serif font-bold text-secondary mb-2">5000+</div>
              <div className="text-gray-400 text-sm uppercase tracking-widest">Eventos Realizados</div>
            </div>
            <div>
              <div className="text-4xl md:text-5xl font-serif font-bold text-secondary mb-2">5</div>
              <div className="text-gray-400 text-sm uppercase tracking-widest">Locales Propios</div>
            </div>
            <div>
              <div className="text-4xl md:text-5xl font-serif font-bold text-secondary mb-2">100%</div>
              <div className="text-gray-400 text-sm uppercase tracking-widest">Clientes Felices</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
