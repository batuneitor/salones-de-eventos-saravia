import { LucideIcon } from 'lucide-react';

export type View = 'home' | 'nosotros' | 'salones' | 'disponibilidad' | 'cotizador' | 'contacto' | 'login' | 'registro' | 'perfil' | 'admin';

export interface Testimonial {
  id: string;
  name: string;
  event: string;
  comment: string;
  rating: number;
  date: string;
}

export interface QuoteRequest {
  id: string;
  name: string;
  email: string;
  phone: string;
  dni: string;
  eventType: string;
  localId: string;
  date: string;
  startTime: string;
  endTime: string;
  guests: number;
  additionalServices: string[];
  total: number;
  status: 'pendiente' | 'aprobada' | 'rechazada';
  createdAt: string;
}

export interface Reservation extends QuoteRequest {
  reservationStatus: 'pendiente' | 'confirmada' | 'cancelada' | 'completada';
}
