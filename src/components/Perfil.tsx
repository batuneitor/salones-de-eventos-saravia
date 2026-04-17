import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { User, Mail, Phone, Calendar, Clock, FileText, ChevronRight, AlertCircle, CheckCircle2, XCircle, ShieldCheck } from 'lucide-react';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { Navigate } from 'react-router-dom';

export const Perfil = () => {
  const [user, setUser] = useState(auth.currentUser);
  const [cotizaciones, setCotizaciones] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      setUser(user);
      if (user) {
        fetchCotizaciones(user.email!);
      } else {
        setLoading(false);
      }
    });
    return () => unsubscribe();
  }, []);

  const fetchCotizaciones = async (email: string) => {
    try {
      const q = query(
        collection(db, 'cotizaciones'),
        where('email', '==', email),
        orderBy('fecha_creacion', 'desc')
      );
      const querySnapshot = await getDocs(q);
      const data = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setCotizaciones(data);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'cotizaciones');
    } finally {
      setLoading(false);
    }
  };

  if (!loading && !user) {
    return <Navigate to="/login" />;
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bg-beige">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-secondary"></div>
      </div>
    );
  }

  return (
    <div className="pt-32 pb-24 bg-bg-beige min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* User Info Card */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="lg:col-span-1"
          >
            <div className="bg-white p-8 rounded-3xl shadow-xl border border-gray-100">
              <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center text-primary mx-auto mb-6">
                <User className="w-12 h-12" />
              </div>
              <h2 className="text-2xl font-serif font-bold text-primary text-center mb-2">
                {user?.displayName || 'Usuario'}
              </h2>
              <p className="text-gray-500 text-center text-sm mb-8">{user?.email}</p>

              <div className="space-y-4 border-t border-gray-100 pt-8">
                <div className="flex items-center gap-3 text-gray-600">
                  <Mail className="w-5 h-5 text-secondary" />
                  <span className="text-sm">{user?.email}</span>
                </div>
                {/* We could add more user info here if we had a 'users' collection document */}
              </div>
            </div>
          </motion.div>

          {/* Cotizaciones List */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="lg:col-span-2"
          >
            <div className="bg-white p-8 md:p-10 rounded-3xl shadow-xl border border-gray-100">
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-2xl font-serif font-bold text-primary">Mis Cotizaciones</h3>
                <span className="bg-secondary/10 text-secondary px-4 py-1 rounded-full text-xs font-bold uppercase tracking-widest">
                  {cotizaciones.length} Solicitudes
                </span>
              </div>

              {cotizaciones.length === 0 ? (
                <div className="text-center py-20 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
                  <FileText className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">Aún no has solicitado ninguna cotización.</p>
                  <a href="/cotizar" className="text-secondary font-bold hover:underline mt-2 block">Cotizar ahora</a>
                </div>
              ) : (
                <div className="space-y-6">
                  {cotizaciones.map((cot, i) => (
                    <div 
                      key={cot.id}
                      className="group bg-white border border-gray-100 p-6 rounded-2xl hover:shadow-lg transition-all flex flex-col md:flex-row md:items-center justify-between gap-6"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-bg-beige rounded-xl flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white transition-colors">
                          <Calendar className="w-6 h-6" />
                        </div>
                        <div>
                          <h4 className="font-bold text-primary">{cot.tipo_evento}</h4>
                          <div className="flex items-center gap-4 text-xs text-gray-400 mt-1">
                            <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {new Date(cot.fecha_creacion).toLocaleDateString()}</span>
                            <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-widest ${
                              cot.estado === 'PENDIENTE' ? 'bg-secondary/10 text-secondary' : 
                              cot.estado === 'RECIBIDO' ? 'bg-info/10 text-info' :
                              cot.estado === 'ATENDIDO' ? 'bg-primary/10 text-primary' :
                              cot.estado === 'ACEPTADO' ? 'bg-success/10 text-success' :
                              cot.estado === 'RECHAZADO' ? 'bg-error/10 text-error' :
                              'bg-gray-100 text-gray-400'
                            }`}>
                              {cot.estado}
                            </span>
                          </div>
                          
                          {cot.estado === 'ACEPTADO' && (
                            <motion.div 
                              initial={{ opacity: 0, x: -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              className="mt-3 p-3 bg-success/5 border border-success/20 rounded-xl flex items-start gap-3"
                            >
                              <CheckCircle2 className="w-4 h-4 text-success shrink-0 mt-0.5" />
                              <p className="text-[11px] text-success font-medium leading-tight">
                                Tu cotización ha sido aceptada. En breve nos comunicaremos al número {cot.telefono} para coordinar los detalles finales.
                              </p>
                            </motion.div>
                          )}

                          {cot.estado === 'ACEPTADO' && cot.garantia_pagada && (
                            <motion.div 
                              initial={{ opacity: 0, x: -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              className="mt-2 p-3 bg-primary/5 border border-primary/20 rounded-xl flex items-start gap-3"
                            >
                              <ShieldCheck className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                              <p className="text-[11px] text-primary font-bold leading-tight">
                                PAGO DE GARANTÍA CONFIRMADO: Tu reserva está 100% asegurada.
                              </p>
                            </motion.div>
                          )}

                          {cot.estado === 'RECHAZADO' && (
                            <motion.div 
                              initial={{ opacity: 0, x: -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              className="mt-3 p-3 bg-error/5 border border-error/20 rounded-xl flex items-start gap-3"
                            >
                              <XCircle className="w-4 h-4 text-error shrink-0 mt-0.5" />
                              <p className="text-[11px] text-error font-medium leading-tight">
                                Lamentablemente no podemos atender tu solicitud en este momento. Por favor, contáctanos directamente para más información.
                              </p>
                            </motion.div>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between md:justify-end gap-8">
                        <div className="text-right hidden sm:block">
                          <div className="text-xs text-gray-400 uppercase tracking-widest mb-1">Invitados</div>
                          <div className="font-bold text-primary">{cot.cantidad_invitados}</div>
                        </div>
                        <button className="p-2 rounded-full bg-gray-50 text-gray-400 group-hover:bg-secondary group-hover:text-white transition-all">
                          <ChevronRight className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};
