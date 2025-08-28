export interface TimeSlot {
  time: string;
  available: boolean;
}

export interface BookingFormData {
  customerName: string;
  customerPhone: string;
  serviceIds: string[];
  appointmentDate: string;
  appointmentTime: string;
  additionalNotes?: string;
  language: string;
}

export interface AvailabilityCheck {
  date: string;
  time: string;
}
