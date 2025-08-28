import { services, bookings, type Service, type InsertService, type Booking, type InsertBooking, type BookingWithService } from "@shared/schema";
import { db } from "./db";
import { eq, and, desc } from "drizzle-orm";

export interface IStorage {
  // Services
  getServices(): Promise<Service[]>;
  getServiceById(id: string): Promise<Service | undefined>;
  createService(service: InsertService): Promise<Service>;
  
  // Bookings
  getBookings(): Promise<BookingWithService[]>;
  getBookingsByDate(date: string): Promise<BookingWithService[]>;
  getBookingById(id: string): Promise<BookingWithService | undefined>;
  createBooking(booking: InsertBooking): Promise<Booking>;
  updateBookingConfirmation(id: string, confirmed: boolean): Promise<Booking | undefined>;
  checkTimeSlotAvailability(date: string, time: string): Promise<boolean>;
}

export class DatabaseStorage implements IStorage {
  async getServices(): Promise<Service[]> {
    return await db.select().from(services).where(eq(services.active, true)).orderBy(services.name);
  }

  async getServiceById(id: string): Promise<Service | undefined> {
    const [service] = await db.select().from(services).where(eq(services.id, id));
    return service || undefined;
  }

  async createService(insertService: InsertService): Promise<Service> {
    const [service] = await db
      .insert(services)
      .values(insertService)
      .returning();
    return service;
  }

  async getBookings(): Promise<BookingWithService[]> {
    const bookingsData = await db
      .select()
      .from(bookings)
      .orderBy(desc(bookings.createdAt));

    const result: BookingWithService[] = [];
    for (const booking of bookingsData) {
      const bookingServices = await Promise.all(
        booking.serviceIds.map(id => this.getServiceById(id))
      );
      result.push({
        ...booking,
        services: bookingServices.filter(s => s !== undefined) as Service[]
      });
    }
    return result;
  }

  async getBookingsByDate(date: string): Promise<BookingWithService[]> {
    const bookingsData = await db
      .select()
      .from(bookings)
      .where(eq(bookings.appointmentDate, date))
      .orderBy(bookings.appointmentTime);

    const result: BookingWithService[] = [];
    for (const booking of bookingsData) {
      const bookingServices = await Promise.all(
        booking.serviceIds.map(id => this.getServiceById(id))
      );
      result.push({
        ...booking,
        services: bookingServices.filter(s => s !== undefined) as Service[]
      });
    }
    return result;
  }

  async getBookingById(id: string): Promise<BookingWithService | undefined> {
    const [booking] = await db
      .select()
      .from(bookings)
      .where(eq(bookings.id, id));
    
    if (!booking) return undefined;
    
    const bookingServices = await Promise.all(
      booking.serviceIds.map(id => this.getServiceById(id))
    );
    
    return {
      ...booking,
      services: bookingServices.filter(s => s !== undefined) as Service[]
    };
  }

  async createBooking(insertBooking: InsertBooking): Promise<Booking> {
    const [booking] = await db
      .insert(bookings)
      .values(insertBooking)
      .returning();
    return booking;
  }

  async updateBookingConfirmation(id: string, confirmed: boolean): Promise<Booking | undefined> {
    const [booking] = await db
      .update(bookings)
      .set({ confirmed })
      .where(eq(bookings.id, id))
      .returning();
    return booking || undefined;
  }

  async checkTimeSlotAvailability(date: string, time: string): Promise<boolean> {
    const existingBooking = await db
      .select()
      .from(bookings)
      .where(
        and(
          eq(bookings.appointmentDate, date),
          eq(bookings.appointmentTime, time)
        )
      );
    
    return existingBooking.length === 0;
  }
}

export const storage = new DatabaseStorage();
