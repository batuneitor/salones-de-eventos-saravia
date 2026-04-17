import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Send, 
  User, 
  Mail, 
  Phone, 
  Calendar as CalendarIcon, 
  Users, 
  MessageSquare, 
  CheckCircle, 
  Info, 
  ShieldCheck, 
  LogIn,
  Star,
  CheckCircle2,
  ArrowRight,
  Calculator,
  AlertCircle
} from 'lucide-react';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import { collection, addDoc, getDocs, query, doc, getDoc } from 'firebase/firestore';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import { format, isSameDay, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';
import { 
  LOCALS, 
  EVENT_TYPES, 
  ADDITIONAL_SERVICES, 
  GUARANTEE_TERMS, 
  SERVICIOS_INCLUIDOS,
  PRECIOS_PAQUETES,
  PRECIOS_LAGUNA
} from '../constants';
import { Link, useNavigate } from 'react-router-dom';

export const Cotizar = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(auth.currentUser);
  const [dbLocals, setDbLocals] = useState<any[]>(LOCALS);
  const [dbServices, setDbServices] = useState<any[]>(ADDITIONAL_SERVICES);
  const [dbPrices, setDbPrices] = useState<any>({ paquetes: PRECIOS_PAQUETES, laguna: PRECIOS_LAGUNA });
  const [formData, setFormData] = useState({
    nombre_cliente: '',
    email: '',
    confirmar_email: '',
    telefono: '',
    dni: '',
    tipo_documento: 'DNI',
    tipo_evento: '',
    id_local: '',
    fecha_evento: '',
    horario_evento: 'noche',
    cantidad_invitados: '50',
    mensaje: '',
    acepta_terminos: false
  });
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [usePreventa, setUsePreventa] = useState(false);
  const [occupiedDates, setOccupiedDates] = useState<any[]>([]);
  const [showCalendar, setShowCalendar] = useState(false);
  const [errors, setErrors] = useState<{[key: string]: string}>({});

  useEffect(() => {
    const fetchConfig = async () => {
      try {
        const [localsDoc, servicesDoc, pricesDoc] = await Promise.all([
          getDoc(doc(db, 'configuracion', 'locals')),
          getDoc(doc(db, 'configuracion', 'services')),
          getDoc(doc(db, 'configuracion', 'prices'))
        ]);
        if (localsDoc.exists() && localsDoc.data().items) setDbLocals(localsDoc.data().items);
        if (servicesDoc.exists() && servicesDoc.data().items) setDbServices(servicesDoc.data().items);
        if (pricesDoc.exists() && pricesDoc.data().data) setDbPrices(pricesDoc.data().data);
      } catch (error) {
        console.error("Error fetching config from DB:", error);
      }
    };
    fetchConfig();
  }, []);

  useEffect(() => {
    const fetchOccupiedDates = async () => {
      try {
        const q = query(collection(db, 'cotizaciones'));
        const querySnapshot = await getDocs(q);
        const data = querySnapshot.docs
          .map(doc => doc.data())
          .filter(d => d.estado === 'ACEPTADO' && d.fecha_evento);
        setOccupiedDates(data);
      } catch (error) {
        console.error("Error fetching occupied dates:", error);
      }
    };
    fetchOccupiedDates();
  }, []);

  const getOccupiedDatesForLocal = () => {
    if (!formData.id_local) return [];
    return occupiedDates
      .filter(d => d.id_local === formData.id_local)
      .map(d => parseISO(d.fecha_evento));
  };

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((u) => {
      setUser(u);
      if (u) {
        setFormData(prev => ({
          ...prev,
          nombre_cliente: u.displayName || '',
          email: u.email || ''
        }));
      }
    });
    return () => unsubscribe();
  }, []);

  const isLaguna = formData.id_local === 'garden-palace-laguna';

  const calculateTotal = () => {
    if (!formData.id_local || !formData.tipo_evento) return 0;

    let total = 0;
    const guests = Number(formData.cantidad_invitados) || 0;

    if (isLaguna) {
      const lagunaPrices = dbPrices.laguna || PRECIOS_LAGUNA;
      const range = lagunaPrices.find((r: any) => guests >= r.min && guests <= r.max);
      if (range) {
        const pricePerStudent = usePreventa ? range.preventa : range.normal;
        total = pricePerStudent * guests;
      } else if (guests > 39) {
        const pricePerStudent = usePreventa ? 750 : 1000;
        total = pricePerStudent * guests;
      } else if (guests < 15) {
        const pricePerStudent = usePreventa ? 950 : 1200;
        total = pricePerStudent * guests;
      }
    } else {
      const paquetesPrices = dbPrices.paquetes || PRECIOS_PAQUETES;
      const paquetes = paquetesPrices[formData.id_local];
      const paquete = paquetes?.find((p: any) => p.evento === formData.tipo_evento);
      
      if (paquete) {
        const availableKeys = Object.keys(paquete.precios).map(Number).sort((a, b) => b - a);
        const baseKey = availableKeys.find(k => guests >= k) || availableKeys[availableKeys.length - 1];
        
        total = paquete.precios[baseKey];
        
        if (guests > baseKey && paquete.adicional > 0) {
          total += (guests - baseKey) * paquete.adicional;
        }
      }
    }

    // Additional Services
    selectedServices.forEach(serviceId => {
      const service = dbServices.find(s => s.id === serviceId);
      if (service) {
        if (service.unidad === 'persona') {
          total += service.precio * guests;
        } else {
          total += service.precio;
        }
      }
    });

    return total;
  };

  const handleServiceToggle = (serviceId: string) => {
    setSelectedServices(prev => 
      prev.includes(serviceId) 
        ? prev.filter(id => id !== serviceId) 
        : [...prev, serviceId]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    // Validations
    const newErrors: {[key: string]: string} = {};
    
    // 1. Phone Validation (9 digits and starts with 9)
    if (formData.telefono.length !== 9 || !formData.telefono.startsWith('9')) {
      newErrors.telefono = 'El teléfono debe tener 9 dígitos y empezar con 9';
    }
    
    // 2. Document Validation (DNI 8, RUC 11)
    const docLength = formData.tipo_documento === 'DNI' ? 8 : 11;
    if (formData.dni.length !== docLength) {
      newErrors.dni = `El ${formData.tipo_documento} debe tener exactamente ${docLength} dígitos`;
    }

    // 3. Capacity Validation
    const selectedLocal = LOCALS.find(l => l.id === formData.id_local);
    const guests = Number(formData.cantidad_invitados);
    if (selectedLocal) {
      if (guests < selectedLocal.capacidad_minima) {
        newErrors.cantidad_invitados = `La capacidad mínima para ${selectedLocal.nombre} es de ${selectedLocal.capacidad_minima} personas`;
      } else if (guests > selectedLocal.capacidad_maxima) {
        newErrors.cantidad_invitados = `La capacidad máxima para ${selectedLocal.nombre} es de ${selectedLocal.capacidad_maxima} personas`;
      }
    }

    // 4. Date Validation
    if (!formData.fecha_evento) {
      newErrors.fecha_evento = 'Debes seleccionar una fecha para el evento';
    } else {
      const eventDate = parseISO(formData.fecha_evento);
      const minDate = new Date();
      minDate.setDate(minDate.getDate() + 7); // 7 days minimum
      
      if (eventDate < minDate) {
        newErrors.fecha_evento = 'Las reservas deben hacerse con al menos 7 días de anticipación';
      }
    }

    // 5. Name Validation (Min 3 chars and only letters)
    const nameRegex = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/;
    if (formData.nombre_cliente.trim().length < 3) {
      newErrors.nombre_cliente = 'Ingresa un nombre válido (mínimo 3 caracteres)';
    } else if (!nameRegex.test(formData.nombre_cliente)) {
      newErrors.nombre_cliente = 'El nombre solo debe contener letras';
    }

    // 6. Email Confirmation
    if (formData.email !== formData.confirmar_email) {
      newErrors.confirmar_email = 'Los correos electrónicos no coinciden';
    }

    // 7. Terms Acceptance
    if (!formData.acepta_terminos) {
      newErrors.acepta_terminos = 'Debes aceptar los términos y garantías para continuar';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      setIsSubmitting(false);
      return;
    }

    setIsSubmitting(true);
    try {
      const total = calculateTotal();
      const servicesNames = selectedServices.map(id => 
        dbServices.find(s => s.id === id)?.nombre
      ).filter(Boolean);

      await addDoc(collection(db, 'cotizaciones'), {
        ...formData,
        uid_usuario: user.uid,
        cantidad_invitados: Number(formData.cantidad_invitados),
        servicios_adicionales: servicesNames,
        precio_total: total,
        estado: 'PENDIENTE',
        garantia_pagada: false,
        leido: false,
        fecha_creacion: new Date().toISOString()
      });
      setSubmitted(true);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'cotizaciones');
    } finally {
      setIsSubmitting(false);
    }
  };

  const isAdmin = user?.email === 'daghinicolle2020@gmail.com';

  if (!user) {
    return (
      <div className="min-h-screen pt-40 pb-20 flex items-center justify-center px-4 bg-bg-olive/10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full bg-white p-10 rounded-[2.5rem] shadow-2xl text-center border border-gray-100"
        >
          <div className="w-20 h-20 bg-secondary/10 rounded-full flex items-center justify-center text-secondary mx-auto mb-6">
            <LogIn className="w-10 h-10" />
          </div>
          <h2 className="text-3xl font-serif font-bold text-primary mb-4">Inicia Sesión para Cotizar</h2>
          <p className="text-gray-600 mb-8">
            Para brindarte una atención personalizada y guardar tus cotizaciones, es necesario que ingreses con tu cuenta.
          </p>
          <Link
            to="/login"
            className="block w-full bg-primary text-white py-4 rounded-xl font-bold hover:bg-primary/90 transition-all shadow-lg shadow-primary/20"
          >
            Ir a Ingresar
          </Link>
        </motion.div>
      </div>
    );
  }

  if (isAdmin) {
    return (
      <div className="min-h-screen pt-40 pb-20 flex items-center justify-center px-4 bg-bg-olive/10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md w-full bg-white p-10 rounded-[2.5rem] shadow-2xl text-center border border-gray-100"
        >
          <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center text-primary mx-auto mb-6">
            <ShieldCheck className="w-10 h-10" />
          </div>
          <h2 className="text-3xl font-serif font-bold text-primary mb-4">Acceso Restringido</h2>
          <p className="text-gray-600 mb-8">
            Como administrador, no puedes realizar cotizaciones. Por favor, utiliza el Panel de Administración para gestionar las solicitudes.
          </p>
          <Link
            to="/admin"
            className="block w-full bg-primary text-white py-4 rounded-xl font-bold hover:bg-primary/90 transition-all shadow-lg shadow-primary/20"
          >
            Ir al Panel Admin
          </Link>
        </motion.div>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="min-h-screen pt-40 pb-20 flex items-center justify-center px-4 bg-bg-olive/10">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md w-full bg-white p-12 rounded-[2.5rem] shadow-2xl text-center"
        >
          <div className="w-20 h-20 bg-success/10 rounded-full flex items-center justify-center text-success mx-auto mb-6">
            <CheckCircle className="w-10 h-10" />
          </div>
          <h2 className="text-3xl font-serif font-bold text-primary mb-4">¡Cotización Enviada!</h2>
          <p className="text-gray-600 mb-8">
            Hemos recibido tu solicitud. Un asesor de Salones Saravia se pondrá en contacto contigo en menos de 24 horas.
          </p>
          <button
            onClick={() => setSubmitted(false)}
            className="w-full bg-primary text-white py-4 rounded-xl font-bold hover:bg-primary/90 transition-all"
          >
            Volver a Cotizar
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="pt-32 pb-24 bg-bg-olive/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 items-start">
          
          {/* Left Column: Info & Terms */}
          <div className="lg:col-span-1 space-y-8">
            <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-gray-100">
              <h3 className="text-xl font-serif font-bold text-primary mb-6 flex items-center gap-2">
                <Star className="w-6 h-6 text-secondary" /> Servicios Incluidos
              </h3>
              <ul className="space-y-3">
                {SERVICIOS_INCLUIDOS.slice(0, 12).map((item, index) => (
                  <li key={index} className="flex items-start gap-3 text-sm text-gray-600">
                    <CheckCircle2 className="w-5 h-5 text-success shrink-0 mt-0.5" />
                    {item}
                  </li>
                ))}
                <li className="text-primary font-bold text-sm pt-2 italic">...y mucho más en todos nuestros paquetes.</li>
              </ul>
            </div>

            <div className="bg-primary p-8 rounded-[2.5rem] shadow-xl text-white">
              <h3 className="text-xl font-serif font-bold mb-6 flex items-center gap-2">
                <ShieldCheck className="w-6 h-6 text-secondary" /> Garantías y Contrato
              </h3>
              <div className="text-sm text-white/80 whitespace-pre-line leading-relaxed">
                {GUARANTEE_TERMS}
              </div>
            </div>

            {/* Summary Card */}
            {formData.id_local && formData.tipo_evento && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white p-8 rounded-[2rem] shadow-2xl border-2 border-secondary/20"
              >
                <h3 className="text-xl font-bold text-primary mb-4 flex items-center gap-2">
                  <Calculator className="w-5 h-5 text-secondary" /> Resumen Estimado
                </h3>
                <div className="space-y-3 border-b border-gray-100 pb-4 mb-4">
                  <div className="flex justify-between text-gray-600">
                    <span className="text-sm">Local: {dbLocals.find(l => l.id === formData.id_local)?.nombre}</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span className="text-sm">Evento: {formData.tipo_evento}</span>
                  </div>
                  {selectedServices.map(id => {
                    const s = dbServices.find(srv => srv.id === id);
                    const guests = Number(formData.cantidad_invitados) || 0;
                    const price = s?.unidad === 'persona' ? (s?.precio || 0) * guests : (s?.precio || 0);
                    return (
                      <div key={id} className="flex justify-between text-gray-500 text-xs italic">
                        <span>+ {s?.nombre}</span>
                        <span>S/ {price.toLocaleString()}</span>
                      </div>
                    );
                  })}
                </div>
                <div className="flex justify-between items-end">
                  <span className="text-gray-400 text-sm">Total Estimado:</span>
                  <span className="text-3xl font-bold text-secondary">S/ {calculateTotal().toLocaleString()}</span>
                </div>
                <p className="text-[10px] text-gray-400 mt-4 italic leading-tight">
                  * Los precios son referenciales y están sujetos a validación de fecha y disponibilidad. No incluye IGV.
                </p>
              </motion.div>
            )}
          </div>

          {/* Right Column: Form */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-2 bg-white p-8 md:p-10 rounded-[2.5rem] shadow-2xl border border-gray-100"
          >
            <div className="mb-10">
              <h2 className="text-3xl font-serif font-bold text-primary mb-2">Solicita tu Proforma</h2>
              <p className="text-gray-500">Completa los detalles para obtener un presupuesto personalizado al instante.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-bold text-primary mb-2">Correo Electrónico</label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        type="email"
                        required
                        readOnly
                        value={formData.email}
                        className="w-full pl-12 pr-4 py-3.5 rounded-xl border border-gray-100 bg-gray-50 text-gray-500 outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-primary mb-2">Confirmar Correo</label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        type="email"
                        required
                        value={formData.confirmar_email}
                        onChange={(e) => {
                          setFormData({ ...formData, confirmar_email: e.target.value });
                          if (errors.confirmar_email) setErrors({...errors, confirmar_email: ''});
                        }}
                        className={`w-full pl-12 pr-4 py-3.5 rounded-xl border ${errors.confirmar_email ? 'border-error' : 'border-gray-200'} focus:ring-2 focus:ring-secondary outline-none transition-all`}
                        placeholder="ejemplo@correo.com"
                      />
                    </div>
                    {errors.confirmar_email && <p className="text-error text-[10px] mt-1 font-bold">{errors.confirmar_email}</p>}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-primary mb-2">Teléfono</label>
                  <div className="relative">
                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="tel"
                      required
                      maxLength={9}
                      value={formData.telefono}
                      onChange={(e) => {
                        const val = e.target.value.replace(/\D/g, '');
                        if (val.length <= 9) {
                          setFormData({ ...formData, telefono: val });
                          if (errors.telefono) setErrors({...errors, telefono: ''});
                        }
                      }}
                      className={`w-full pl-12 pr-4 py-3.5 rounded-xl border ${errors.telefono ? 'border-error' : 'border-gray-200'} focus:ring-2 focus:ring-secondary outline-none transition-all`}
                      placeholder="987654321"
                    />
                  </div>
                  {errors.telefono && <p className="text-error text-[10px] mt-1 font-bold">{errors.telefono}</p>}
                </div>

                <div>
                  <label className="block text-sm font-bold text-primary mb-2">Documento de Identidad</label>
                  <div className="flex gap-4 mb-2">
                    {['DNI', 'RUC'].map(tipo => (
                      <button
                        key={tipo}
                        type="button"
                        onClick={() => setFormData({ ...formData, tipo_documento: tipo, dni: '' })}
                        className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all border ${
                          formData.tipo_documento === tipo 
                          ? 'bg-primary text-white border-primary' 
                          : 'bg-white text-gray-400 border-gray-200'
                        }`}
                      >
                        {tipo}
                      </button>
                    ))}
                  </div>
                  <input
                    type="text"
                    required
                    maxLength={formData.tipo_documento === 'DNI' ? 8 : 11}
                    value={formData.dni}
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/g, '');
                      const max = formData.tipo_documento === 'DNI' ? 8 : 11;
                      if (val.length <= max) {
                        setFormData({ ...formData, dni: val });
                        if (errors.dni) setErrors({...errors, dni: ''});
                      }
                    }}
                    className={`w-full px-4 py-3.5 rounded-xl border ${errors.dni ? 'border-error' : 'border-gray-200'} focus:ring-2 focus:ring-secondary outline-none transition-all`}
                    placeholder={formData.tipo_documento === 'DNI' ? "12345678" : "20123456789"}
                  />
                  {errors.dni && <p className="text-error text-[10px] mt-1 font-bold">{errors.dni}</p>}
                </div>

                <div>
                  <label className="block text-sm font-bold text-primary mb-2">Local de Interés</label>
                  <select
                    required
                    value={formData.id_local}
                    onChange={(e) => setFormData({ ...formData, id_local: e.target.value })}
                    className="w-full px-4 py-3.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-secondary outline-none transition-all"
                  >
                    <option value="">Seleccionar local...</option>
                    {dbLocals.map(local => <option key={local.id} value={local.id}>{local.nombre}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-bold text-primary mb-2">Tipo de Evento</label>
                  <select
                    required
                    value={formData.tipo_evento}
                    onChange={(e) => setFormData({ ...formData, tipo_evento: e.target.value })}
                    className="w-full px-4 py-3.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-secondary outline-none transition-all"
                  >
                    <option value="">Seleccionar tipo...</option>
                    {EVENT_TYPES.map(type => <option key={type} value={type}>{type}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-bold text-primary mb-2">Horario del Evento</label>
                  <div className="flex gap-4">
                    {['día', 'noche'].map(h => (
                      <button
                        key={h}
                        type="button"
                        onClick={() => setFormData({ ...formData, horario_evento: h })}
                        className={`flex-1 py-3.5 rounded-xl text-sm font-bold transition-all border capitalize ${
                          formData.horario_evento === h 
                          ? 'bg-primary text-white border-primary' 
                          : 'bg-white text-gray-400 border-gray-200'
                        }`}
                      >
                        {h}
                      </button>
                    ))}
                  </div>
                  <p className="text-[10px] text-gray-400 mt-2 italic">
                    {formData.horario_evento === 'día' ? '* Horario sugerido: 10:00 AM - 6:00 PM' : '* Horario sugerido: 7:00 PM - 3:00 AM'}
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-bold text-primary mb-2">Fecha del Evento</label>
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setShowCalendar(!showCalendar)}
                      className={`w-full pl-12 pr-4 py-3.5 rounded-xl border ${errors.fecha_evento ? 'border-error' : 'border-gray-200'} focus:ring-2 focus:ring-secondary outline-none transition-all text-left flex items-center bg-white`}
                    >
                      <CalendarIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      {formData.fecha_evento 
                        ? format(parseISO(formData.fecha_evento), "PPPP", { locale: es }) 
                        : 'Seleccionar fecha...'}
                    </button>
                    
                    <AnimatePresence>
                      {showCalendar && (
                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 10 }}
                          className="absolute left-0 top-full mt-2 z-50 bg-white p-4 rounded-2xl shadow-2xl border border-gray-100 w-[320px]"
                        >
                          <Calendar
                            onChange={(date) => {
                              if (date instanceof Date) {
                                setFormData({ ...formData, fecha_evento: format(date, 'yyyy-MM-dd') });
                                setShowCalendar(false);
                                if (errors.fecha_evento) setErrors({...errors, fecha_evento: ''});
                              }
                            }}
                            value={formData.fecha_evento ? parseISO(formData.fecha_evento) : new Date()}
                            tileClassName={({ date }) => {
                              const isOccupied = occupiedDates.some(d => isSameDay(d, date));
                              return isOccupied ? 'bg-error/20 text-error font-bold line-through rounded-full' : 'rounded-full';
                            }}
                            tileDisabled={({ date }) => {
                              const localOccupiedDates = getOccupiedDatesForLocal();
                              const isOccupied = localOccupiedDates.some(d => isSameDay(d, date));
                              const minDate = new Date();
                              minDate.setHours(0,0,0,0);
                              minDate.setDate(minDate.getDate() + 7); // Minimum 7 days from now
                              
                              const maxDate = new Date();
                              maxDate.setMonth(maxDate.getMonth() + 18); // Maximum 1.5 years ahead (18 months)

                              return isOccupied || date < minDate || date > maxDate;
                            }}
                            className="border-none font-sans"
                            locale="es-ES"
                          />
                          <div className="mt-4 flex items-center gap-4 text-[10px] border-t pt-4">
                            <div className="flex items-center gap-1">
                              <div className="w-3 h-3 bg-error/20 rounded-full"></div>
                              <span className="text-gray-500">Ocupado</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <div className="w-3 h-3 bg-gray-100 rounded-full"></div>
                              <span className="text-gray-500">Disponible</span>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                  {errors.fecha_evento && <p className="text-error text-[10px] mt-1 font-bold">{errors.fecha_evento}</p>}
                </div>

                <div>
                  <label className="block text-sm font-bold text-primary mb-2">
                    {isLaguna ? 'N° de Alumnos' : 'N° de Invitados'}
                  </label>
                  <div className="relative">
                    <Users className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="number"
                      required
                      value={formData.cantidad_invitados}
                      onChange={(e) => {
                        setFormData({ ...formData, cantidad_invitados: e.target.value });
                        if (errors.cantidad_invitados) setErrors({...errors, cantidad_invitados: ''});
                      }}
                      className={`w-full pl-12 pr-4 py-3.5 rounded-xl border ${errors.cantidad_invitados ? 'border-error' : 'border-gray-200'} focus:ring-2 focus:ring-secondary outline-none transition-all`}
                      placeholder="100"
                    />
                  </div>
                  {errors.cantidad_invitados && <p className="text-error text-[10px] mt-1 font-bold">{errors.cantidad_invitados}</p>}
                </div>
              </div>

              {isLaguna && (
                <div className="p-6 bg-secondary/5 rounded-3xl border border-secondary/20 flex items-center gap-4">
                  <input 
                    type="checkbox" 
                    id="preventa"
                    checked={usePreventa}
                    onChange={(e) => setUsePreventa(e.target.checked)}
                    className="w-5 h-5 accent-secondary"
                  />
                  <label htmlFor="preventa" className="text-sm font-bold text-primary cursor-pointer">
                    Aplicar precio de Pre-venta (S/. 250 de descuento por alumno)
                  </label>
                </div>
              )}

              {/* Additional Services */}
              <div>
                <label className="block text-sm font-bold text-primary mb-4">Servicios Adicionales <span className="text-gray-400 font-normal">(Opcional)</span></label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {dbServices.map(service => (
                    <label 
                      key={service.id}
                      className={`flex items-start gap-3 p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                        selectedServices.includes(service.id)
                        ? 'border-secondary bg-secondary/5'
                        : 'border-gray-100 hover:border-gray-200'
                      }`}
                    >
                      <input 
                        type="checkbox"
                        className="mt-1 accent-secondary"
                        checked={selectedServices.includes(service.id)}
                        onChange={() => handleServiceToggle(service.id)}
                      />
                      <div>
                        <div className="font-bold text-sm text-primary">{service.nombre}</div>
                        <div className="text-[10px] text-gray-500 leading-tight">{service.descripcion}</div>
                        <div className="text-xs font-bold text-secondary mt-1">
                          S/ {service.precio.toLocaleString()}{service.unidad === 'persona' ? '/pp' : ''}
                        </div>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              <div className="col-span-2">
                <label className="block text-sm font-bold text-primary mb-2">Mensaje Adicional</label>
                <div className="relative">
                  <MessageSquare className="absolute left-4 top-4 w-5 h-5 text-gray-400" />
                  <textarea
                    value={formData.mensaje}
                    onChange={(e) => setFormData({ ...formData, mensaje: e.target.value })}
                    className="w-full pl-12 pr-4 py-3.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-secondary outline-none transition-all h-32 resize-none"
                    placeholder="Cuéntanos más detalles..."
                  />
                </div>
              </div>

              <div className="col-span-2">
                <div className="p-6 bg-gray-50 rounded-3xl border border-gray-100 flex items-start gap-4">
                  <input 
                    type="checkbox" 
                    id="terminos"
                    checked={formData.acepta_terminos}
                    onChange={(e) => {
                      setFormData({ ...formData, acepta_terminos: e.target.checked });
                      if (errors.acepta_terminos) setErrors({...errors, acepta_terminos: ''});
                    }}
                    className="w-5 h-5 mt-1 accent-primary cursor-pointer"
                  />
                  <label htmlFor="terminos" className="text-sm text-gray-600 cursor-pointer leading-relaxed">
                    He leído y acepto las <span className="font-bold text-primary">Garantías y Condiciones del Contrato</span> detalladas en la sección lateral. Entiendo que esta es una proforma referencial sujeta a disponibilidad.
                  </label>
                </div>
                {errors.acepta_terminos && <p className="text-error text-[10px] mt-2 font-bold text-center">{errors.acepta_terminos}</p>}
              </div>

              <button
                type="submit"
                disabled={isSubmitting || !formData.id_local || !formData.tipo_evento}
                className="w-full bg-secondary text-white py-5 rounded-xl font-bold hover:bg-secondary/90 transition-all shadow-xl shadow-secondary/20 flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isSubmitting ? 'Procesando...' : 'Enviar Solicitud de Cotización'} <Send className="w-5 h-5" />
              </button>
            </form>
          </motion.div>
        </div>
      </div>
    </div>
  );
};
