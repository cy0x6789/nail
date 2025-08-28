import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertBookingSchema, type Service } from "@shared/schema";
import { sendTelegramNotification } from "./telegram";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Get all services
  app.get("/api/services", async (req, res) => {
    try {
      const services = await storage.getServices();
      res.json(services);
    } catch (error) {
      console.error("Error fetching services:", error);
      res.status(500).json({ message: "Failed to fetch services" });
    }
  });

  // Check time slot availability
  app.post("/api/availability", async (req, res) => {
    try {
      const { date, time } = req.body;
      
      if (!date || !time) {
        return res.status(400).json({ message: "Date and time are required" });
      }

      const isAvailable = await storage.checkTimeSlotAvailability(date, time);
      res.json({ available: isAvailable });
    } catch (error) {
      console.error("Error checking availability:", error);
      res.status(500).json({ message: "Failed to check availability" });
    }
  });

  // Create a new booking
  app.post("/api/bookings", async (req, res) => {
    try {
      const validatedData = insertBookingSchema.parse(req.body);
      
      // Check availability again before creating booking
      const isAvailable = await storage.checkTimeSlotAvailability(
        validatedData.appointmentDate,
        validatedData.appointmentTime
      );

      if (!isAvailable) {
        return res.status(400).json({ 
          message: "Time slot is no longer available" 
        });
      }

      // Create booking
      const booking = await storage.createBooking(validatedData);
      
      // Get service details for notification
      const selectedServices = await Promise.all(
        validatedData.serviceIds.map(id => storage.getServiceById(id))
      );
      const services = selectedServices.filter(s => s !== undefined) as Service[];
      
      if (services.length > 0) {
        // Send Telegram notification
        const serviceNames = services.map(service => 
          validatedData.language === 'de' ? service.nameDE : service.name
        ).join(', ');
        
        await sendTelegramNotification({
          customerName: validatedData.customerName,
          customerPhone: validatedData.customerPhone,
          serviceName: serviceNames,
          appointmentDate: validatedData.appointmentDate,
          appointmentTime: validatedData.appointmentTime,
          language: validatedData.language || 'en',
          additionalNotes: validatedData.additionalNotes || undefined,
        });
      }

      res.json(booking);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          message: "Invalid booking data", 
          errors: error.errors 
        });
      }
      
      console.error("Error creating booking:", error);
      res.status(500).json({ message: "Failed to create booking" });
    }
  });

  // Get all bookings (admin)
  app.get("/api/admin/bookings", async (req, res) => {
    try {
      const bookings = await storage.getBookings();
      res.json(bookings);
    } catch (error) {
      console.error("Error fetching bookings:", error);
      res.status(500).json({ message: "Failed to fetch bookings" });
    }
  });

  // Get bookings by date (admin)
  app.get("/api/admin/bookings/:date", async (req, res) => {
    try {
      const { date } = req.params;
      const bookings = await storage.getBookingsByDate(date);
      res.json(bookings);
    } catch (error) {
      console.error("Error fetching bookings by date:", error);
      res.status(500).json({ message: "Failed to fetch bookings" });
    }
  });

  // Update booking confirmation status
  app.patch("/api/admin/bookings/:id/confirm", async (req, res) => {
    try {
      const { id } = req.params;
      const { confirmed } = req.body;
      
      if (typeof confirmed !== 'boolean') {
        return res.status(400).json({ message: "Confirmed must be a boolean" });
      }

      const booking = await storage.updateBookingConfirmation(id, confirmed);
      
      if (!booking) {
        return res.status(404).json({ message: "Booking not found" });
      }

      res.json(booking);
    } catch (error) {
      console.error("Error updating booking confirmation:", error);
      res.status(500).json({ message: "Failed to update booking" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
