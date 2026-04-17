import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { MapPin, Users, Maximize, ArrowRight, Check } from 'lucide-react';
import { Link } from 'react-router-dom';
import { LOCALS } from '../constants';
import { db } from '../firebase';
import { doc, getDoc } from 'firebase/firestore';

const cn = (...classes: any[]) => classes.filter(Boolean).join(' ');

export const Salones = () => {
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
    <div className="pt-32 pb-24 bg-bg-beige">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-6xl font-serif font-bold text-primary mb-6">Nuestros Salones</h1>
          <p className="text-gray-600 max-w-2xl mx-auto text-lg">
            Cada uno de nuestros espacios ha sido diseñado para crear atmósferas mágicas. Encuentra el lugar perfecto para tu próximo gran momento.
          </p>
        </div>

        <div className="space-y-20">
          {dbLocals.map((local, index) => (
            <motion.div
              key={local.id}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className={cn(
                "flex flex-col lg:flex-row gap-12 items-center",
                index % 2 !== 0 && "lg:flex-row-reverse"
              )}
            >
              {/* Image Side */}
              <div className="w-full lg:w-1/2 relative">
                <div className="aspect-[4/3] rounded-3xl overflow-hidden shadow-2xl">
                  <img
                    src={local.imagen}
                    alt={local.nombre}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                    referrerPolicy="no-referrer"
                  />
                </div>
              </div>

              {/* Content Side */}
              <div className="w-full lg:w-1/2">
                <div className="flex items-center gap-2 text-secondary font-bold text-sm mb-4 uppercase tracking-widest">
                  <MapPin className="w-4 h-4" /> {local.distrito}
                </div>
                <h2 className="text-3xl md:text-4xl font-serif font-bold text-primary mb-6">{local.nombre}</h2>
                <p className="text-gray-600 text-lg mb-8 leading-relaxed">
                  {local.descripcion}
                </p>

                <div className="grid grid-cols-2 gap-6 mb-10">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/5 flex items-center justify-center text-primary">
                      <Users className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-sm text-gray-400">Capacidad</div>
                      <div className="font-bold">{local.capacidad_maxima} personas</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/5 flex items-center justify-center text-primary">
                      <Maximize className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-sm text-gray-400">Área Total</div>
                      <div className="font-bold">{local.area_m2} m²</div>
                    </div>
                  </div>
                </div>

                <div className="space-y-3 mb-10">
                  {local.caracteristicas.map((char, i) => (
                    <div key={i} className="flex items-center gap-3 text-gray-600">
                      <div className="w-5 h-5 rounded-full bg-secondary/10 flex items-center justify-center text-secondary">
                        <Check className="w-3 h-3" />
                      </div>
                      {char}
                    </div>
                  ))}
                </div>

                <div className="flex gap-4">
                  <Link
                    to={`/salones/${local.id}`}
                    className="bg-primary text-white px-8 py-4 rounded-full font-bold hover:bg-primary/90 transition-all"
                  >
                    Ver Paquetes
                  </Link>
                  <Link
                    to="/cotizar"
                    className="border-2 border-primary text-primary px-8 py-4 rounded-full font-bold hover:bg-primary hover:text-white transition-all"
                  >
                    Cotizar Ahora
                  </Link>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};
