import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { MapPin, Users, Maximize, ArrowLeft, Check, Info } from 'lucide-react';
import { LOCALS } from '../constants';
import { db } from '../firebase';
import { doc, getDoc } from 'firebase/firestore';

export const LocalDetail = () => {
  const { id } = useParams();
  const [local, setLocal] = useState<any>(LOCALS.find(l => l.id === id));

  useEffect(() => {
    const fetchLocal = async () => {
      try {
        const configDoc = await getDoc(doc(db, 'configuracion', 'locals'));
        if (configDoc.exists() && configDoc.data().items) {
          const found = configDoc.data().items.find((l: any) => l.id === id);
          if (found) setLocal(found);
        }
      } catch (error) {
        console.error("Error fetching local from DB:", error);
      }
    };
    fetchLocal();
  }, [id]);

  if (!local) {
    return (
      <div className="pt-40 text-center">
        <h2 className="text-2xl font-serif font-bold text-primary">Local no encontrado</h2>
        <Link to="/salones" className="text-secondary hover:underline mt-4 block">Volver a salones</Link>
      </div>
    );
  }

  return (
    <div className="pt-32 pb-24 bg-bg-beige">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link to="/salones" className="inline-flex items-center gap-2 text-gray-500 hover:text-primary mb-8 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Volver a Salones
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 mb-20">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <div className="aspect-video rounded-3xl overflow-hidden shadow-2xl mb-8">
              <img
                src={local.imagen}
                alt={local.nombre}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-white p-4 rounded-2xl text-center shadow-sm border border-gray-100">
                <Users className="w-6 h-6 text-secondary mx-auto mb-2" />
                <div className="text-xs text-gray-400 uppercase">Capacidad</div>
                <div className="font-bold text-sm">{local.capacidad_maxima}</div>
              </div>
              <div className="bg-white p-4 rounded-2xl text-center shadow-sm border border-gray-100">
                <Maximize className="w-6 h-6 text-secondary mx-auto mb-2" />
                <div className="text-xs text-gray-400 uppercase">Área</div>
                <div className="font-bold text-sm">{local.area_m2} m²</div>
              </div>
              <div className="bg-white p-4 rounded-2xl text-center shadow-sm border border-gray-100">
                <Info className="w-6 h-6 text-secondary mx-auto mb-2" />
                <div className="text-xs text-gray-400 uppercase">Techo</div>
                <div className="font-bold text-sm">{local.altura_techo_m} m</div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <div className="flex items-center gap-2 text-secondary font-bold text-sm mb-4 uppercase tracking-widest">
              <MapPin className="w-4 h-4" /> {local.distrito}
            </div>
            <h1 className="text-4xl md:text-5xl font-serif font-bold text-primary mb-6">{local.nombre}</h1>
            <p className="text-gray-600 text-lg mb-8 leading-relaxed">
              {local.descripcion}
            </p>

            <div className="bg-white p-8 rounded-3xl shadow-lg border border-gray-50 mb-8">
              <h3 className="font-serif font-bold text-xl text-primary mb-6">Características del Local</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {local.caracteristicas.map((char, i) => (
                  <div key={i} className="flex items-center gap-3 text-gray-600">
                    <div className="w-5 h-5 rounded-full bg-secondary/10 flex items-center justify-center text-secondary">
                      <Check className="w-3 h-3" />
                    </div>
                    <span className="text-sm">{char}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                to="/cotizar"
                className="flex-1 bg-primary text-white text-center py-4 rounded-full font-bold hover:bg-primary/90 transition-all shadow-xl shadow-primary/20"
              >
                Cotizar este Local
              </Link>
              <a
                href={`mailto:${local.email_contacto}`}
                className="flex-1 border-2 border-primary text-primary text-center py-4 rounded-full font-bold hover:bg-primary hover:text-white transition-all"
              >
                Contactar Sede
              </a>
            </div>
          </motion.div>
        </div>

        {/* Packages Section Placeholder */}
        <section className="py-20 border-t border-gray-100">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-serif font-bold text-primary">Paquetes Disponibles</h2>
            <p className="text-gray-500 mt-2">Personaliza tu evento con nuestras opciones integrales</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* We can add real package data here later */}
            <div className="bg-white p-8 rounded-3xl shadow-lg border border-gray-100 text-center">
              <h4 className="font-serif font-bold text-xl mb-4">Paquete Básico</h4>
              <p className="text-gray-500 text-sm mb-6">Ideal para eventos íntimos y celebraciones familiares.</p>
              <div className="text-3xl font-bold text-primary mb-8">S/. 5,000+</div>
              <Link to="/cotizar" className="block w-full py-3 rounded-xl border border-secondary text-secondary font-bold hover:bg-secondary hover:text-white transition-all">
                Más Info
              </Link>
            </div>
            <div className="bg-white p-8 rounded-3xl shadow-xl border-2 border-secondary text-center relative">
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-secondary text-white px-4 py-1 rounded-full text-xs font-bold uppercase tracking-widest">
                Más Popular
              </div>
              <h4 className="font-serif font-bold text-xl mb-4">Paquete Premium</h4>
              <p className="text-gray-500 text-sm mb-6">Nuestra opción más completa para una experiencia inolvidable.</p>
              <div className="text-3xl font-bold text-primary mb-8">S/. 12,000+</div>
              <Link to="/cotizar" className="block w-full py-3 rounded-xl bg-secondary text-white font-bold hover:bg-secondary/90 transition-all">
                Más Info
              </Link>
            </div>
            <div className="bg-white p-8 rounded-3xl shadow-lg border border-gray-100 text-center">
              <h4 className="font-serif font-bold text-xl mb-4">Paquete Corporativo</h4>
              <p className="text-gray-500 text-sm mb-6">Diseñado para empresas y eventos institucionales.</p>
              <div className="text-3xl font-bold text-primary mb-8">S/. 8,000+</div>
              <Link to="/cotizar" className="block w-full py-3 rounded-xl border border-secondary text-secondary font-bold hover:bg-secondary hover:text-white transition-all">
                Más Info
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
