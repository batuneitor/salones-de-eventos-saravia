import React from 'react';
import { motion } from 'motion/react';
import { CheckCircle, Award, Users, Heart } from 'lucide-react';

export const Nosotros = () => {
  return (
    <div className="pt-32 pb-24 bg-bg-beige">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Hero Section */}
        <div className="text-center mb-20">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-6xl font-serif font-bold text-primary mb-6"
          >
            Nuestra Historia
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-gray-600 max-w-3xl mx-auto text-lg leading-relaxed"
          >
            Desde hace más de 15 años, Salones Saravia ha sido el escenario de los momentos más importantes en la vida de miles de familias peruanas. Nuestra pasión es convertir sueños en realidades inolvidables.
          </motion.p>
        </div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center mb-24">
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="relative"
          >
            <div className="aspect-[4/5] rounded-3xl overflow-hidden shadow-2xl">
              <img 
                src="https://picsum.photos/seed/saravia-history/800/1000" 
                alt="Nuestra historia" 
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="absolute -bottom-8 -right-8 bg-secondary p-8 rounded-2xl shadow-xl text-white hidden md:block">
              <div className="text-4xl font-bold mb-1">15+</div>
              <div className="text-sm uppercase tracking-widest opacity-80">Años de Experiencia</div>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl font-serif font-bold text-primary mb-6">Excelencia en cada detalle</h2>
            <p className="text-gray-600 mb-6 leading-relaxed">
              Lo que comenzó como un pequeño salón familiar se ha convertido en una red de 5 sedes exclusivas en Lima. Nuestra evolución ha estado marcada por la constante búsqueda de la perfección y la innovación en el servicio de eventos.
            </p>
            <p className="text-gray-600 mb-10 leading-relaxed">
              Contamos con un equipo multidisciplinario de expertos en wedding planning, catering, decoración y técnica, todos comprometidos con un solo objetivo: que tu único trabajo sea disfrutar.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="flex items-start gap-3">
                <CheckCircle className="w-6 h-6 text-secondary shrink-0" />
                <div>
                  <h4 className="font-bold text-primary">Misión</h4>
                  <p className="text-sm text-gray-500">Brindar espacios mágicos y servicios integrales de alta calidad.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle className="w-6 h-6 text-secondary shrink-0" />
                <div>
                  <h4 className="font-bold text-primary">Visión</h4>
                  <p className="text-sm text-gray-500">Ser la cadena de salones de eventos líder y más confiable del país.</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Values Section */}
        <div className="bg-white rounded-[3rem] p-12 md:p-20 shadow-xl border border-gray-50">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-serif font-bold text-primary">Nuestros Valores</h2>
            <p className="text-gray-500 mt-2">Los pilares que sostienen cada uno de nuestros eventos</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <div className="text-center">
              <div className="w-16 h-16 bg-primary/5 rounded-2xl flex items-center justify-center text-primary mx-auto mb-6">
                <Award className="w-8 h-8" />
              </div>
              <h4 className="font-serif font-bold text-xl mb-4">Calidad</h4>
              <p className="text-gray-500 text-sm leading-relaxed">
                No escatimamos en recursos para asegurar que cada elemento de tu evento sea de primer nivel.
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-primary/5 rounded-2xl flex items-center justify-center text-primary mx-auto mb-6">
                <Users className="w-8 h-8" />
              </div>
              <h4 className="font-serif font-bold text-xl mb-4">Compromiso</h4>
              <p className="text-gray-500 text-sm leading-relaxed">
                Tratamos cada evento como si fuera propio, con dedicación absoluta y atención personalizada.
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-primary/5 rounded-2xl flex items-center justify-center text-primary mx-auto mb-6">
                <Heart className="w-8 h-8" />
              </div>
              <h4 className="font-serif font-bold text-xl mb-4">Pasión</h4>
              <p className="text-gray-500 text-sm leading-relaxed">
                Amamos lo que hacemos, y esa energía se refleja en la atmósfera de cada celebración que organizamos.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
