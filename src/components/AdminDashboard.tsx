import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LayoutDashboard, 
  FileText, 
  MessageSquare, 
  Users, 
  Search, 
  Filter, 
  MoreVertical, 
  CheckCircle, 
  XCircle, 
  Clock,
  ArrowUpRight,
  Eye,
  Trash2,
  Download,
  X,
  MapPin,
  Calendar as CalendarIcon,
  User as UserIcon,
  Phone,
  CreditCard,
  ShieldCheck,
  Settings,
  Plus,
  Save,
  Trash,
  Edit2,
  Mail
} from 'lucide-react';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import { collection, query, getDocs, orderBy, updateDoc, doc, deleteDoc, setDoc, addDoc, serverTimestamp } from 'firebase/firestore';
import { Navigate } from 'react-router-dom';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import { isSameDay, format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';
import { jsPDF } from 'jspdf';
import { LOCALS, SERVICIOS_INCLUIDOS, GUARANTEE_TERMS, ADDITIONAL_SERVICES, PRECIOS_PAQUETES } from '../constants';
import { ConfirmModal } from './ConfirmModal';

const ADMIN_EMAIL = 'daghinicolle2020@gmail.com';

export const AdminDashboard = () => {
  const [user, setUser] = useState(auth.currentUser);
  const [activeTab, setActiveTab] = useState<'cotizaciones' | 'mensajes' | 'calendario' | 'configuracion' | 'usuarios'>('cotizaciones');
  const [cotizaciones, setCotizaciones] = useState<any[]>([]);
  const [mensajes, setMensajes] = useState<any[]>([]);
  const [usuarios, setUsuarios] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [showModal, setShowModal] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [editingPrice, setEditingPrice] = useState<{id: string, price: number} | null>(null);
  const [showConfirm, setShowConfirm] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<{id: string, collection: string} | null>(null);
  
  // CMS State
  const [dbLocals, setDbLocals] = useState<any[]>([]);
  const [isSeeding, setIsSeeding] = useState(false);
  const [sendingEmail, setSendingEmail] = useState<string | null>(null);
  const [editingLocal, setEditingLocal] = useState<any | null>(null);
  const [isSavingCMS, setIsSavingCMS] = useState(false);

  const [cmsItemToDelete, setCmsItemToDelete] = useState<{ id: string, type: 'local' } | null>(null);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      setUser(user);
      if (user && user.email === ADMIN_EMAIL) {
        fetchData();
      } else {
        setLoading(false);
      }
    });
    return () => unsubscribe();
  }, []);

  const fetchData = async () => {
    try {
      const cotQ = query(collection(db, 'cotizaciones'), orderBy('fecha_creacion', 'desc'));
      const msgQ = query(collection(db, 'contacto'), orderBy('fecha_creacion', 'desc'));
      const userQ = query(collection(db, 'users'), orderBy('fecha_creacion', 'desc'));
      const configQ = query(collection(db, 'configuracion'));
      
      const [cotSnap, msgSnap, userSnap, configSnap] = await Promise.all([
        getDocs(cotQ), 
        getDocs(msgQ),
        getDocs(userQ),
        configSnapPromise()
      ]);

      async function configSnapPromise() {
        return getDocs(configQ);
      }
      
      setCotizaciones(cotSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setMensajes(msgSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setUsuarios(userSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      
      // Process config
      const configData: any = {};
      configSnap.docs.forEach(doc => {
        configData[doc.id] = doc.data();
      });
      
      if (configData.locals) setDbLocals(configData.locals.items || []);
      
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'admin_data');
    } finally {
      setLoading(false);
    }
  };

  const seedDatabase = async () => {
    setIsSeeding(true);
    try {
      await Promise.all([
        setDoc(doc(db, 'configuracion', 'locals'), { items: LOCALS }),
        setDoc(doc(db, 'configuracion', 'services'), { items: ADDITIONAL_SERVICES }),
        setDoc(doc(db, 'configuracion', 'prices'), { data: PRECIOS_PAQUETES })
      ]);
      await fetchData();
      // Success feedback via state or toast would be better, but for now just log
      console.log('Base de datos inicializada con éxito');
    } catch (error) {
      console.error("Error seeding database:", error);
    } finally {
      setIsSeeding(false);
    }
  };

  const updateStatus = async (id: string, newStatus: string) => {
    try {
      await updateDoc(doc(db, 'cotizaciones', id), { estado: newStatus });
      setCotizaciones(prev => prev.map(c => c.id === id ? { ...c, estado: newStatus } : c));
      setActiveDropdown(null);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'cotizaciones');
    }
  };

  const updatePrice = async (id: string, newPrice: number) => {
    try {
      await updateDoc(doc(db, 'cotizaciones', id), { precio_total: newPrice });
      setCotizaciones(prev => prev.map(c => c.id === id ? { ...c, precio_total: newPrice } : c));
      setEditingPrice(null);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'cotizaciones');
    }
  };

  const toggleGarantia = async (id: string, currentStatus: boolean) => {
    try {
      await updateDoc(doc(db, 'cotizaciones', id), { garantia_pagada: !currentStatus });
      setCotizaciones(prev => prev.map(c => c.id === id ? { ...c, garantia_pagada: !currentStatus } : c));
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'cotizaciones');
    }
  };

  const exportToCSV = () => {
    const headers = ['Cliente', 'Email', 'Telefono', 'DNI', 'Tipo Evento', 'Local', 'Fecha Evento', 'Invitados', 'Precio Total', 'Estado', 'Garantia Pagada', 'Fecha Creacion'];
    const rows = cotizaciones.map(c => [
      c.nombre_cliente,
      c.email,
      c.telefono,
      c.dni,
      c.tipo_evento,
      LOCALS.find(l => l.id === c.id_local)?.nombre || c.id_local,
      c.fecha_evento,
      c.cantidad_invitados,
      c.precio_total,
      c.estado,
      c.garantia_pagada ? 'SI' : 'NO',
      c.fecha_creacion
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `Reporte_Cotizaciones_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const openDetails = async (item: any) => {
    setSelectedItem(item);
    setShowModal(true);
    setActiveDropdown(null);
    
    // Mark as read if it's a cotizacion and not read yet
    if (item.id_local && !item.leido) {
      try {
        await updateDoc(doc(db, 'cotizaciones', item.id), { leido: true });
        setCotizaciones(prev => prev.map(c => c.id === item.id ? { ...c, leido: true } : c));
      } catch (error) {
        console.error("Error marking as read:", error);
      }
    }
  };
  const saveLocalChanges = async () => {
    if (!editingLocal) return;
    setIsSavingCMS(true);
    try {
      let updatedLocals;
      const exists = dbLocals.find(l => l.id === editingLocal.id);
      
      if (exists) {
        updatedLocals = dbLocals.map(l => l.id === editingLocal.id ? editingLocal : l);
      } else {
        updatedLocals = [...dbLocals, editingLocal];
      }
      
      await setDoc(doc(db, 'configuracion', 'locals'), { items: updatedLocals });
      setDbLocals(updatedLocals);
      setEditingLocal(null);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'configuracion/locals');
    } finally {
      setIsSavingCMS(false);
    }
  };

  const deleteLocal = async (id: string) => {
    setCmsItemToDelete({ id, type: 'local' });
    setShowConfirm(true);
  };

  const deleteItem = async (id: string, collectionName: string) => {
    setItemToDelete({ id, collection: collectionName });
    setShowConfirm(true);
  };

  const confirmDelete = async () => {
    if (cmsItemToDelete) {
      const { id, type } = cmsItemToDelete;
      setIsSavingCMS(true);
      try {
        if (type === 'local') {
          const updatedLocals = dbLocals.filter(l => l.id !== id);
          await setDoc(doc(db, 'configuracion', 'locals'), { items: updatedLocals });
          setDbLocals(updatedLocals);
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `configuracion/${type}s`);
      } finally {
        setIsSavingCMS(false);
        setCmsItemToDelete(null);
        setShowConfirm(false);
      }
      return;
    }

    if (!itemToDelete) return;
    const { id, collection: collectionName } = itemToDelete;
    try {
      await deleteDoc(doc(db, collectionName, id));
      if (collectionName === 'cotizaciones') {
        setCotizaciones(prev => prev.filter(c => c.id !== id));
      } else {
        setMensajes(prev => prev.filter(m => m.id !== id));
      }
      setActiveDropdown(null);
      setItemToDelete(null);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, collectionName);
    }
  };

  const sendEmail = async (cot: any) => {
    setSendingEmail(cot.id);
    // Simulate API call to Resend/SendGrid
    setTimeout(() => {
      setSendingEmail(null);
      console.log(`Email enviado a ${cot.email} para la cotización ${cot.id}`);
      // In a real app, you'd call an edge function here
    }, 2000);
  };
  const downloadPDF = (cot: any) => {
    const doc = new jsPDF();
    const local = LOCALS.find(l => l.id === cot.id_local);
    const isLaguna = cot.id_local === 'garden-palace-laguna';
    
    // Header
    doc.setFillColor(74, 93, 35); // Olive Green
    doc.rect(0, 0, 210, 40, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(22);
    doc.text('SALONES DE EVENTOS SARAVIA', 20, 25);
    
    // Body
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(16);
    doc.text('PROFORMA DE EVENTO', 20, 55);
    
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`Fecha de Emisión: ${new Date().toLocaleDateString()}`, 140, 55);
    
    doc.line(20, 60, 190, 60);
    
    // Client Info
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text('DATOS DEL CLIENTE:', 20, 75);
    doc.setFont('helvetica', 'normal');
    doc.text(`Nombre: ${cot.nombre_cliente}`, 20, 82);
    doc.text(`Email: ${cot.email}`, 20, 89);
    doc.text(`Teléfono: ${cot.telefono}`, 20, 96);
    doc.text(`DNI/RUC: ${cot.dni}`, 20, 103);
    
    // Event Info
    doc.setFont('helvetica', 'bold');
    doc.text('DETALLES DEL EVENTO:', 110, 75);
    doc.setFont('helvetica', 'normal');
    doc.text(`Tipo: ${cot.tipo_evento}`, 110, 82);
    doc.text(`Local: ${local?.nombre || 'N/A'}`, 110, 89);
    doc.text(`Fecha: ${new Date(cot.fecha_evento).toLocaleDateString()}`, 110, 96);
    doc.text(`${isLaguna ? 'Alumnos' : 'Invitados'}: ${cot.cantidad_invitados}`, 110, 103);
    
    doc.line(20, 110, 190, 110);
    
    // Included Services
    doc.setFont('helvetica', 'bold');
    doc.text('SERVICIOS INCLUIDOS EN EL PAQUETE:', 20, 120);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    let y = 127;
    const splitIncluded = doc.splitTextToSize(SERVICIOS_INCLUIDOS.join(', '), 170);
    doc.text(splitIncluded, 20, y);
    y += splitIncluded.length * 5 + 5;
    
    // Additional Services
    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.text('SERVICIOS ADICIONALES SELECCIONADOS:', 20, y);
    doc.setFont('helvetica', 'normal');
    y += 7;
    if (cot.servicios_adicionales && cot.servicios_adicionales.length > 0) {
      cot.servicios_adicionales.forEach((s: string) => {
        doc.text(`- ${s}`, 25, y);
        y += 7;
      });
    } else {
      doc.text('Ninguno seleccionado.', 25, y);
      y += 7;
    }
    
    // Total
    y += 5;
    doc.line(20, y, 190, y);
    y += 12;
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(74, 93, 35);
    doc.text(`TOTAL ESTIMADO: S/ ${cot.precio_total?.toLocaleString() || '0'}`, 20, y);
    
    // Terms
    y += 15;
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text('CONDICIONES Y GARANTÍAS:', 20, y);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    y += 5;
    const splitTerms = doc.splitTextToSize(GUARANTEE_TERMS, 170);
    doc.text(splitTerms, 20, y);
    
    // Footer
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text('Esta proforma es referencial y está sujeta a disponibilidad de fecha.', 20, 280);
    doc.text('Salones Saravia - Elegancia y Distinción para tus eventos.', 20, 285);
    
    doc.save(`Cotizacion_${cot.nombre_cliente.replace(/\s/g, '_')}.pdf`);
    setActiveDropdown(null);
  };

  if (!loading && (!user || user.email !== ADMIN_EMAIL)) {
    return <Navigate to="/" />;
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  const filteredCotizaciones = cotizaciones.filter(c => 
    c.nombre_cliente.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredMensajes = mensajes.filter(m => 
    m.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50 pt-24 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
          <div>
            <h1 className="text-3xl font-serif font-bold text-primary flex items-center gap-3">
              <LayoutDashboard className="w-8 h-8 text-secondary" /> Panel de Administración
            </h1>
            <p className="text-gray-500 mt-1">Bienvenido de nuevo, Administrador.</p>
          </div>
          
          <div className="flex items-center gap-4">
            <button 
              onClick={exportToCSV}
              className="flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-bold text-gray-600 hover:bg-gray-50 transition-all"
            >
              <Download className="w-4 h-4" /> Exportar CSV
            </button>
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input 
                type="text" 
                placeholder="Buscar por nombre o email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-11 pr-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-secondary outline-none w-full md:w-80 transition-all bg-white"
              />
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-primary/5 rounded-2xl flex items-center justify-center text-primary">
                <FileText className="w-6 h-6" />
              </div>
              <span className="text-success text-xs font-bold flex items-center gap-1">
                <ArrowUpRight className="w-3 h-3" /> +12%
              </span>
            </div>
            <div className="text-2xl font-bold text-primary">{cotizaciones.length}</div>
            <div className="text-gray-400 text-sm">Cotizaciones Totales</div>
          </div>
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-secondary/5 rounded-2xl flex items-center justify-center text-secondary">
                <Clock className="w-6 h-6" />
              </div>
              <span className="text-gray-400 text-xs font-bold">Pendientes</span>
            </div>
            <div className="text-2xl font-bold text-primary">
              {cotizaciones.filter(c => c.estado === 'PENDIENTE').length}
            </div>
            <div className="text-gray-400 text-sm">Por Atender</div>
          </div>
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-success/10 rounded-2xl flex items-center justify-center text-success">
                <CheckCircle className="w-6 h-6" />
              </div>
              <span className="text-gray-400 text-xs font-bold">Atendidos</span>
            </div>
            <div className="text-2xl font-bold text-primary">
              {cotizaciones.filter(c => c.estado === 'ATENDIDO').length}
            </div>
            <div className="text-gray-400 text-sm">Cotizaciones Cerradas</div>
          </div>
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-info/5 rounded-2xl flex items-center justify-center text-info">
                <MessageSquare className="w-6 h-6" />
              </div>
              <span className="text-gray-400 text-xs font-bold">Mensajes</span>
            </div>
            <div className="text-2xl font-bold text-primary">{mensajes.length}</div>
            <div className="text-gray-400 text-sm">Consultas de Contacto</div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-4 mb-8">
          <button 
            onClick={() => setActiveTab('cotizaciones')}
            className={`px-6 py-2.5 rounded-full font-bold text-sm transition-all ${
              activeTab === 'cotizaciones' 
              ? 'bg-primary text-white shadow-lg shadow-primary/20' 
              : 'bg-white text-gray-500 hover:bg-gray-100'
            }`}
          >
            Cotizaciones
          </button>
          <button 
            onClick={() => setActiveTab('mensajes')}
            className={`px-6 py-2.5 rounded-full font-bold text-sm transition-all ${
              activeTab === 'mensajes' 
              ? 'bg-primary text-white shadow-lg shadow-primary/20' 
              : 'bg-white text-gray-500 hover:bg-gray-100'
            }`}
          >
            Mensajes de Contacto
          </button>
          <button 
            onClick={() => setActiveTab('calendario')}
            className={`px-6 py-2.5 rounded-full font-bold text-sm transition-all ${
              activeTab === 'calendario' 
              ? 'bg-primary text-white shadow-lg shadow-primary/20' 
              : 'bg-white text-gray-500 hover:bg-gray-100'
            }`}
          >
            Calendario de Eventos
          </button>
          <button 
            onClick={() => setActiveTab('configuracion')}
            className={`px-6 py-2.5 rounded-full font-bold text-sm transition-all ${
              activeTab === 'configuracion' 
              ? 'bg-primary text-white shadow-lg shadow-primary/20' 
              : 'bg-white text-gray-500 hover:bg-gray-100'
            }`}
          >
            Configuración
          </button>
          <button 
            onClick={() => setActiveTab('usuarios')}
            className={`px-6 py-2.5 rounded-full font-bold text-sm transition-all ${
              activeTab === 'usuarios' 
              ? 'bg-primary text-white shadow-lg shadow-primary/20' 
              : 'bg-white text-gray-500 hover:bg-gray-100'
            }`}
          >
            Usuarios ({usuarios.length})
          </button>
        </div>

        {/* Content Area */}
        <div className="bg-white rounded-[2rem] shadow-xl border border-gray-100 overflow-hidden">
          {activeTab === 'cotizaciones' ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest">Cliente</th>
                    <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest">Evento</th>
                    <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest">Precio Total</th>
                    <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest">Estado</th>
                    <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filteredCotizaciones.map((cot) => (
                    <tr key={cot.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-8 py-6">
                        <div className="flex items-center gap-3">
                          {!cot.leido && <div className="w-2 h-2 bg-secondary rounded-full animate-pulse"></div>}
                          <div>
                            <div className="font-bold text-primary">{cot.nombre_cliente}</div>
                            <div className="text-xs text-gray-400">{cot.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-8 py-6">
                        <div className="text-sm font-medium text-gray-600">{cot.tipo_evento}</div>
                        <div className="text-xs text-gray-400">{cot.cantidad_invitados} invitados</div>
                      </td>
                      <td className="px-8 py-6">
                        {editingPrice?.id === cot.id ? (
                          <div className="flex items-center gap-2">
                            <input 
                              type="number"
                              value={editingPrice.price}
                              onChange={(e) => setEditingPrice({ ...editingPrice, price: Number(e.target.value) })}
                              className="w-24 px-2 py-1 text-sm border border-secondary rounded outline-none"
                            />
                            <button 
                              onClick={() => updatePrice(cot.id, editingPrice.price)}
                              className="p-1 bg-success text-white rounded"
                            >
                              <CheckCircle className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={() => setEditingPrice(null)}
                              className="p-1 bg-error text-white rounded"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2">
                            <div className="text-sm font-bold text-secondary">S/ {cot.precio_total?.toLocaleString() || '0'}</div>
                            <button 
                              onClick={() => setEditingPrice({ id: cot.id, price: cot.precio_total })}
                              className="p-1 text-gray-400 hover:text-secondary transition-colors"
                            >
                              <CreditCard className="w-3 h-3" />
                            </button>
                          </div>
                        )}
                        <div className={`text-[10px] font-bold ${
                          isSameDay(parseISO(cot.fecha_evento), new Date()) || 
                          (parseISO(cot.fecha_evento) > new Date() && parseISO(cot.fecha_evento) < new Date(new Date().getTime() + 15 * 24 * 60 * 60 * 1000))
                          ? 'text-error animate-pulse' 
                          : 'text-gray-400'
                        }`}>
                          {new Date(cot.fecha_evento).toLocaleDateString()}
                          {(isSameDay(parseISO(cot.fecha_evento), new Date()) || 
                          (parseISO(cot.fecha_evento) > new Date() && parseISO(cot.fecha_evento) < new Date(new Date().getTime() + 15 * 24 * 60 * 60 * 1000))) && 
                          ' - ¡URGENTE!'}
                        </div>
                      </td>
                      <td className="px-8 py-6">
                        <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${
                          cot.estado === 'PENDIENTE' ? 'bg-secondary/10 text-secondary' : 
                          cot.estado === 'RECIBIDO' ? 'bg-info/10 text-info' :
                          cot.estado === 'ATENDIDO' ? 'bg-primary/10 text-primary' :
                          cot.estado === 'ACEPTADO' ? 'bg-success/10 text-success' :
                          cot.estado === 'RECHAZADO' ? 'bg-error/10 text-error' :
                          'bg-gray-100 text-gray-400'
                        }`}>
                          {cot.estado}
                        </span>
                      </td>
                      <td className="px-8 py-6 relative">
                        <div className="flex items-center gap-2">
                          <div className="relative">
                            <button 
                              onClick={() => setActiveDropdown(activeDropdown === cot.id ? null : cot.id)}
                              className="p-2 rounded-lg bg-gray-100 text-gray-400 hover:bg-gray-200 transition-all"
                            >
                              <MoreVertical className="w-4 h-4" />
                            </button>
                            
                            {activeDropdown === cot.id && (
                              <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-2xl border border-gray-100 z-50 py-2 overflow-hidden">
                                <button 
                                  onClick={() => openDetails(cot)}
                                  className="w-full px-4 py-2 text-left text-sm text-gray-600 hover:bg-gray-50 flex items-center gap-3"
                                >
                                  <Eye className="w-4 h-4 text-primary" /> Ver Detalles
                                </button>
                                <button 
                                  onClick={() => downloadPDF(cot)}
                                  className="w-full px-4 py-2 text-left text-sm text-gray-600 hover:bg-gray-50 flex items-center gap-3"
                                >
                                  <Download className="w-4 h-4 text-secondary" /> Descargar PDF
                                </button>
                                
                                <button 
                                  onClick={() => toggleGarantia(cot.id, cot.garantia_pagada)}
                                  className={`w-full px-4 py-2 text-left text-sm flex items-center gap-3 ${
                                    cot.garantia_pagada ? 'text-success' : 'text-gray-600'
                                  } hover:bg-gray-50`}
                                >
                                  <ShieldCheck className={`w-4 h-4 ${cot.garantia_pagada ? 'text-success' : 'text-gray-400'}`} /> 
                                  {cot.garantia_pagada ? 'Garantía Pagada' : 'Marcar Garantía Pagada'}
                                </button>

                                <div className="border-t border-gray-50 my-1"></div>
                                <div className="px-4 py-1 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Cambiar Estado</div>
                                
                                <button 
                                  onClick={() => updateStatus(cot.id, 'RECIBIDO')}
                                  className="w-full px-4 py-2 text-left text-sm text-info hover:bg-info/5 flex items-center gap-3"
                                >
                                  <Clock className="w-4 h-4" /> Marcar como Recibido
                                </button>
                                <button 
                                  onClick={() => updateStatus(cot.id, 'ATENDIDO')}
                                  className="w-full px-4 py-2 text-left text-sm text-primary hover:bg-primary/5 flex items-center gap-3"
                                >
                                  <CheckCircle className="w-4 h-4" /> Marcar como Atendido
                                </button>
                                <button 
                                  onClick={() => updateStatus(cot.id, 'ACEPTADO')}
                                  className="w-full px-4 py-2 text-left text-sm text-success hover:bg-success/5 flex items-center gap-3"
                                >
                                  <CheckCircle className="w-4 h-4" /> Marcar como Aceptado
                                </button>
                                <button 
                                  onClick={() => updateStatus(cot.id, 'RECHAZADO')}
                                  className="w-full px-4 py-2 text-left text-sm text-error hover:bg-error/5 flex items-center gap-3"
                                >
                                  <XCircle className="w-4 h-4" /> Marcar como Rechazado
                                </button>

                                <div className="border-t border-gray-50 my-1"></div>
                                <button 
                                  onClick={() => deleteItem(cot.id, 'cotizaciones')}
                                  className="w-full px-4 py-2 text-left text-sm text-error hover:bg-error/5 flex items-center gap-3"
                                >
                                  <Trash2 className="w-4 h-4" /> Eliminar
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : activeTab === 'usuarios' ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest">Usuario</th>
                    <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest">Email</th>
                    <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest">Rol</th>
                    <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest">Estado</th>
                    <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest">Registro</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {usuarios.map((u) => (
                    <tr key={u.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-8 py-6">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                            {u.nombre_completo?.charAt(0)}
                          </div>
                          <div className="font-bold text-primary">{u.nombre_completo}</div>
                        </div>
                      </td>
                      <td className="px-8 py-6 text-sm text-gray-600">{u.email}</td>
                      <td className="px-8 py-6">
                        <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          u.role === 'admin' ? 'bg-secondary/10 text-secondary' : 'bg-primary/10 text-primary'
                        }`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="px-8 py-6">
                        <div className="flex items-center gap-2">
                          <div className={`w-2 h-2 rounded-full ${u.estado ? 'bg-success' : 'bg-gray-300'}`} />
                          <span className="text-sm text-gray-600">{u.estado ? 'Activo' : 'Inactivo'}</span>
                        </div>
                      </td>
                      <td className="px-8 py-6 text-xs text-gray-400">
                        {u.fecha_creacion?.toDate ? u.fecha_creacion.toDate().toLocaleDateString() : 'N/A'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : activeTab === 'mensajes' ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest">Remitente</th>
                    <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest">Asunto</th>
                    <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest">Fecha</th>
                    <th className="px-8 py-5 text-xs font-bold text-gray-400 uppercase tracking-widest">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {filteredMensajes.map((msg) => (
                    <tr key={msg.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-8 py-6">
                        <div className="font-bold text-primary">{msg.nombre}</div>
                        <div className="text-xs text-gray-400">{msg.email}</div>
                      </td>
                      <td className="px-8 py-6">
                        <div className="text-sm font-medium text-gray-600 truncate max-w-xs">{msg.asunto}</div>
                        <div className="text-xs text-gray-400 truncate max-w-xs">{msg.mensaje}</div>
                      </td>
                      <td className="px-8 py-6">
                        <div className="text-sm font-medium text-gray-600">{new Date(msg.fecha_creacion).toLocaleDateString()}</div>
                      </td>
                      <td className="px-8 py-6">
                        <div className="flex items-center gap-2">
                          <button 
                            onClick={() => openDetails(msg)}
                            className="p-2 rounded-lg bg-primary/10 text-primary hover:bg-primary hover:text-white transition-all"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => deleteItem(msg.id, 'contacto')}
                            className="p-2 rounded-lg bg-error/10 text-error hover:bg-error hover:text-white transition-all"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : activeTab === 'calendario' ? (
            <div className="p-8">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                <div className="lg:col-span-1">
                  <Calendar
                    onChange={(date) => setSelectedDate(date as Date)}
                    value={selectedDate}
                    tileClassName={({ date }) => {
                      const isOccupied = cotizaciones.some(c => 
                        c.estado === 'ACEPTADO' && isSameDay(parseISO(c.fecha_evento), date)
                      );
                      return isOccupied ? 'bg-error/20 text-error font-bold rounded-full' : 'rounded-full';
                    }}
                    className="border-none font-sans w-full"
                    locale="es-ES"
                  />
                  <div className="mt-6 space-y-2">
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <div className="w-3 h-3 bg-error/20 rounded-full"></div>
                      <span>Fechas con Eventos Aceptados</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <div className="w-3 h-3 bg-gray-100 rounded-full"></div>
                      <span>Fechas Disponibles</span>
                    </div>
                  </div>
                </div>
                
                <div className="lg:col-span-2">
                  <h3 className="text-xl font-bold text-primary mb-6 flex items-center gap-2">
                    <CalendarIcon className="w-6 h-6 text-secondary" />
                    Eventos para el {format(selectedDate, "PPPP", { locale: es })}
                  </h3>
                  
                  <div className="space-y-4">
                    {cotizaciones
                      .filter(c => isSameDay(parseISO(c.fecha_evento), selectedDate))
                      .map(cot => (
                        <div 
                          key={cot.id}
                          className={`p-6 rounded-3xl border transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                            cot.estado === 'ACEPTADO' 
                            ? 'bg-success/5 border-success/20' 
                            : 'bg-gray-50 border-gray-100'
                          }`}
                        >
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-bold text-primary">{cot.nombre_cliente}</span>
                              <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-widest ${
                                cot.estado === 'ACEPTADO' ? 'bg-success text-white' : 'bg-gray-200 text-gray-500'
                              }`}>
                                {cot.estado}
                              </span>
                            </div>
                            <div className="text-sm text-gray-600">{cot.tipo_evento} en {LOCALS.find(l => l.id === cot.id_local)?.nombre}</div>
                            <div className="text-xs text-gray-400 mt-1 flex items-center gap-2">
                              <Users className="w-3 h-3" /> {cot.cantidad_invitados} invitados
                              <span className="text-secondary font-bold">S/ {cot.precio_total?.toLocaleString()}</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <button 
                              onClick={() => openDetails(cot)}
                              className="p-2 rounded-lg bg-white text-primary border border-gray-100 hover:bg-gray-50 transition-all"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={() => downloadPDF(cot)}
                              className="p-2 rounded-lg bg-white text-secondary border border-gray-100 hover:bg-gray-50 transition-all"
                            >
                              <Download className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    
                    {cotizaciones.filter(c => isSameDay(parseISO(c.fecha_evento), selectedDate)).length === 0 && (
                      <div className="text-center py-12 bg-gray-50 rounded-3xl border border-dashed border-gray-200">
                        <CalendarIcon className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                        <p className="text-gray-400">No hay eventos programados para esta fecha.</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ) : activeTab === 'configuracion' ? (
            <div className="p-8">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8">
                <div>
                  <h2 className="text-2xl font-bold text-primary">Gestión de Contenidos (CMS)</h2>
                  <p className="text-gray-500">Administra los locales de la plataforma.</p>
                </div>
              </div>

              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h3 className="font-bold text-primary flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-secondary" /> Listado de Locales
                  </h3>
                  <button 
                    onClick={() => setEditingLocal({
                      id: `local-${Date.now()}`,
                      nombre: '',
                      distrito: '',
                      descripcion: '',
                      imagen: '',
                      capacidad_minima: 50,
                      capacidad_maxima: 200,
                      area_m2: 0,
                      caracteristicas: []
                    })}
                    className="px-4 py-2 bg-primary text-white rounded-xl font-bold text-sm hover:bg-primary/90 transition-all flex items-center gap-2"
                  >
                    <Plus className="w-4 h-4" /> Añadir Nuevo Local
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {dbLocals.map((local: any) => (
                    <div key={local.id} className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm hover:shadow-md transition-all group">
                      <div className="w-full h-32 rounded-2xl bg-gray-100 mb-4 overflow-hidden">
                        <img src={local.imagen} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                      </div>
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <div className="font-bold text-primary">{local.nombre}</div>
                          <div className="text-xs text-gray-400">{local.distrito}</div>
                        </div>
                        <div className="flex gap-1">
                          <button onClick={() => setEditingLocal(local)} className="p-2 text-gray-400 hover:text-secondary transition-all"><Edit2 className="w-4 h-4" /></button>
                          <button onClick={() => deleteLocal(local.id)} className="p-2 text-gray-400 hover:text-error transition-all"><Trash className="w-4 h-4" /></button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Email Config Placeholder */}
              <div className="mt-12 p-8 bg-primary/5 rounded-[2.5rem] border border-primary/10">
                <h3 className="text-xl font-bold text-primary mb-4 flex items-center gap-2">
                  <Mail className="w-6 h-6 text-secondary" /> Configuración de Notificaciones
                </h3>
                <p className="text-gray-600 mb-6 text-sm">
                  Configura tu API Key de <strong>Resend</strong> para enviar correos automáticos a los clientes cuando sus cotizaciones sean aceptadas.
                </p>
                <div className="flex gap-4">
                  <input 
                    type="password" 
                    placeholder="re_xxxxxxxxxxxxxxxxxxxxxxxx"
                    className="flex-1 px-6 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary/20 outline-none"
                  />
                  <button className="px-8 py-3 bg-primary text-white rounded-xl font-bold hover:bg-primary/90 transition-all">
                    Guardar API Key
                  </button>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {/* CMS Edit Modals */}
      <AnimatePresence>
        {editingLocal && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setEditingLocal(null)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative bg-white w-full max-w-lg rounded-[2.5rem] shadow-2xl overflow-hidden p-8"
            >
              <h3 className="text-2xl font-bold text-primary mb-6">Editar Local</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase mb-2">Nombre del Local</label>
                  <input 
                    type="text"
                    value={editingLocal.nombre}
                    onChange={(e) => setEditingLocal({...editingLocal, nombre: e.target.value})}
                    className="w-full px-4 py-3 rounded-xl border border-gray-100 focus:ring-2 focus:ring-primary/20 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase mb-2">URL de la Imagen</label>
                  <input 
                    type="text"
                    value={editingLocal.imagen}
                    onChange={(e) => setEditingLocal({...editingLocal, imagen: e.target.value})}
                    className="w-full px-4 py-3 rounded-xl border border-gray-100 focus:ring-2 focus:ring-primary/20 outline-none"
                  />
                  <p className="text-[10px] text-gray-400 mt-1">Pega aquí el link de la foto (Imgur, PostImages, etc.)</p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase mb-2">Capacidad Mín</label>
                    <input 
                      type="number"
                      value={editingLocal.capacidad_minima}
                      onChange={(e) => setEditingLocal({...editingLocal, capacidad_minima: Number(e.target.value)})}
                      className="w-full px-4 py-3 rounded-xl border border-gray-100 focus:ring-2 focus:ring-primary/20 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase mb-2">Capacidad Máx</label>
                    <input 
                      type="number"
                      value={editingLocal.capacidad_maxima}
                      onChange={(e) => setEditingLocal({...editingLocal, capacidad_maxima: Number(e.target.value)})}
                      className="w-full px-4 py-3 rounded-xl border border-gray-100 focus:ring-2 focus:ring-primary/20 outline-none"
                    />
                  </div>
                </div>
              </div>
              <div className="flex gap-3 mt-8">
                <button 
                  onClick={() => setEditingLocal(null)}
                  className="flex-1 py-3 rounded-xl font-bold text-gray-400 hover:bg-gray-50 transition-all"
                >
                  Cancelar
                </button>
                <button 
                  onClick={saveLocalChanges}
                  disabled={isSavingCMS}
                  className="flex-1 py-3 bg-primary text-white rounded-xl font-bold hover:bg-primary/90 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {isSavingCMS ? <Clock className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  Guardar Cambios
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {showModal && selectedItem && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowModal(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative bg-white w-full max-w-2xl rounded-[2.5rem] shadow-2xl overflow-hidden"
            >
              <div className="bg-primary p-8 text-white relative">
                <button 
                  onClick={() => setShowModal(false)}
                  className="absolute right-6 top-6 p-2 rounded-full bg-white/10 hover:bg-white/20 transition-all"
                >
                  <X className="w-5 h-5" />
                </button>
                <h2 className="text-2xl font-serif font-bold mb-2">Detalles del Registro</h2>
                <p className="text-white/60 text-sm">Información detallada del cliente y su solicitud.</p>
              </div>

              <div className="p-8 max-h-[70vh] overflow-y-auto">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* Client Section */}
                  <div className="space-y-6">
                    <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                      <UserIcon className="w-4 h-4" /> Información del Cliente
                    </h3>
                    <div className="space-y-4">
                      <div>
                        <div className="text-xs text-gray-400">Nombre Completo</div>
                        <div className="font-bold text-primary">{selectedItem.nombre_cliente || selectedItem.nombre}</div>
                      </div>
                      <div>
                        <div className="text-xs text-gray-400">Correo Electrónico</div>
                        <div className="font-bold text-primary">{selectedItem.email}</div>
                      </div>
                      {selectedItem.telefono && (
                        <div>
                          <div className="text-xs text-gray-400">Teléfono</div>
                          <div className="font-bold text-primary">{selectedItem.telefono}</div>
                        </div>
                      )}
                      {selectedItem.dni && (
                        <div>
                          <div className="text-xs text-gray-400">DNI</div>
                          <div className="font-bold text-primary">{selectedItem.dni}</div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Event Section */}
                  <div className="space-y-6">
                    <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                      <CalendarIcon className="w-4 h-4" /> Detalles del Evento
                    </h3>
                    <div className="space-y-4">
                      {selectedItem.tipo_evento && (
                        <div>
                          <div className="text-xs text-gray-400">Tipo de Evento</div>
                          <div className="font-bold text-primary">{selectedItem.tipo_evento}</div>
                        </div>
                      )}
                      {selectedItem.id_local && (
                        <div>
                          <div className="text-xs text-gray-400">Local</div>
                          <div className="font-bold text-primary">
                            {LOCALS.find(l => l.id === selectedItem.id_local)?.nombre}
                          </div>
                        </div>
                      )}
                      {selectedItem.fecha_evento && (
                        <div>
                          <div className="text-xs text-gray-400">Fecha del Evento</div>
                          <div className="font-bold text-primary">{new Date(selectedItem.fecha_evento).toLocaleDateString()}</div>
                        </div>
                      )}
                      {selectedItem.cantidad_invitados && (
                        <div>
                          <div className="text-xs text-gray-400">Invitados</div>
                          <div className="font-bold text-primary">{selectedItem.cantidad_invitados} personas</div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Services & Message */}
                <div className="mt-8 pt-8 border-t border-gray-100 space-y-6">
                  {selectedItem.servicios_adicionales && selectedItem.servicios_adicionales.length > 0 && (
                    <div>
                      <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Servicios Adicionales</h3>
                      <div className="flex flex-wrap gap-2">
                        {selectedItem.servicios_adicionales.map((s: string) => (
                          <span key={s} className="px-3 py-1 bg-secondary/10 text-secondary text-xs font-bold rounded-full">
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {selectedItem.mensaje && (
                    <div>
                      <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Mensaje / Consulta</h3>
                      <div className="bg-gray-50 p-4 rounded-2xl text-sm text-gray-600 italic leading-relaxed">
                        "{selectedItem.mensaje}"
                      </div>
                    </div>
                  )}

                  {selectedItem.precio_total && (
                    <div className="bg-secondary/5 p-6 rounded-3xl space-y-4">
                      <div className="flex justify-between items-center">
                        <div className="text-sm font-bold text-primary">Presupuesto Estimado</div>
                        <div className="text-2xl font-bold text-secondary">S/ {selectedItem.precio_total.toLocaleString()}</div>
                      </div>
                      
                      <div className="flex items-center justify-between pt-4 border-t border-secondary/10">
                        <div className="flex items-center gap-2 text-sm">
                          <ShieldCheck className={selectedItem.garantia_pagada ? "text-success w-5 h-5" : "text-gray-300 w-5 h-5"} />
                          <span className={selectedItem.garantia_pagada ? "text-success font-bold" : "text-gray-400"}>
                            {selectedItem.garantia_pagada ? 'Garantía Cancelada' : 'Garantía Pendiente'}
                          </span>
                        </div>
                        {selectedItem.id_local && (
                          <button 
                            onClick={() => toggleGarantia(selectedItem.id, selectedItem.garantia_pagada)}
                            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                              selectedItem.garantia_pagada 
                              ? 'bg-error/10 text-error hover:bg-error hover:text-white' 
                              : 'bg-success/10 text-success hover:bg-success hover:text-white'
                            }`}
                          >
                            {selectedItem.garantia_pagada ? 'Anular Pago' : 'Confirmar Pago'}
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="p-8 bg-gray-50 flex justify-end gap-3">
                <button 
                  onClick={() => setShowModal(false)}
                  className="px-6 py-2.5 rounded-xl font-bold text-sm text-gray-500 hover:bg-gray-200 transition-all"
                >
                  Cerrar
                </button>
                {selectedItem.precio_total && (
                  <div className="flex gap-3">
                    <button 
                      onClick={() => sendEmail(selectedItem)}
                      disabled={sendingEmail === selectedItem.id}
                      className="px-6 py-2.5 rounded-xl bg-primary text-white font-bold text-sm hover:bg-primary/90 transition-all flex items-center gap-2 disabled:opacity-50"
                    >
                      {sendingEmail === selectedItem.id ? (
                        <Clock className="w-4 h-4 animate-spin" />
                      ) : (
                        <Mail className="w-4 h-4" />
                      )}
                      Enviar Email
                    </button>
                    <button 
                      onClick={() => downloadPDF(selectedItem)}
                      className="px-6 py-2.5 rounded-xl bg-secondary text-white font-bold text-sm hover:bg-secondary/90 transition-all flex items-center gap-2"
                    >
                      <Download className="w-4 h-4" /> Descargar PDF
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <ConfirmModal
        isOpen={showConfirm}
        title="Confirmar Eliminación"
        message="¿Estás seguro de que deseas eliminar este registro? Esta acción no se puede deshacer."
        onConfirm={confirmDelete}
        onCancel={() => setShowConfirm(false)}
        confirmText="Eliminar"
        variant="danger"
      />
    </div>
  );
};
