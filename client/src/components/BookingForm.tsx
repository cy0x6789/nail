import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { format } from 'date-fns';
import { CheckCircle, AlertCircle, Loader2 } from 'lucide-react';

import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { useLanguage } from '@/hooks/useLanguage';
import { apiRequest } from '@/lib/queryClient';

import type { Service } from '@shared/schema';
import type { BookingFormData } from '@/types/booking';
import SuccessModal from './SuccessModal';

const timeSlots = [
  '09:00', '10:30', '12:00', '13:30', '15:00', '16:30', '18:00'
];

const bookingSchema = z.object({
  customerName: z.string().min(2, 'Name must be at least 2 characters'),
  customerPhone: z.string().min(5, 'Please enter a valid phone number'),
  serviceIds: z.array(z.string()).min(1, 'Please select at least one service'),
  appointmentDate: z.string().min(1, 'Please select a date'),
  appointmentTime: z.string().min(1, 'Please select a time'),
  additionalNotes: z.string().optional(),
  agreeTerms: z.boolean().refine(val => val === true, 'You must agree to the terms'),
});

type BookingSchema = z.infer<typeof bookingSchema>;

export default function BookingForm() {
  const { t, i18n } = useTranslation();
  const { language } = useLanguage();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [availabilityStatus, setAvailabilityStatus] = useState<{
    checking: boolean;
    available: boolean | null;
    message: string;
  }>({
    checking: false,
    available: null,
    message: ''
  });
  
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [bookingData, setBookingData] = useState<BookingFormData | null>(null);

  const form = useForm<BookingSchema>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      customerName: '',
      customerPhone: '',
      serviceIds: [],
      appointmentDate: '',
      appointmentTime: '',
      additionalNotes: '',
      agreeTerms: false,
    },
  });

  const { data: services } = useQuery<Service[]>({
    queryKey: ['/api/services'],
  });

  const checkAvailabilityMutation = useMutation({
    mutationFn: async (data: { date: string; time: string }) => {
      const response = await apiRequest('POST', '/api/availability', data);
      return response.json();
    },
    onSuccess: (data) => {
      setAvailabilityStatus({
        checking: false,
        available: data.available,
        message: data.available ? t('booking.availability.available') : t('booking.availability.unavailable')
      });
    },
    onError: () => {
      setAvailabilityStatus({
        checking: false,
        available: null,
        message: 'Error checking availability'
      });
    },
  });

  const createBookingMutation = useMutation({
    mutationFn: async (data: BookingFormData) => {
      const response = await apiRequest('POST', '/api/bookings', data);
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/bookings'] });
      toast({
        title: t('success.title'),
        description: t('success.message'),
      });
      const formValues = form.getValues();
      setBookingData({
        customerName: formValues.customerName,
        customerPhone: formValues.customerPhone,
        serviceIds: formValues.serviceIds,
        appointmentDate: formValues.appointmentDate,
        appointmentTime: formValues.appointmentTime,
        additionalNotes: formValues.additionalNotes,
        language,
      });
      setShowSuccessModal(true);
      form.reset();
      setAvailabilityStatus({
        checking: false,
        available: null,
        message: ''
      });
    },
    onError: (error: any) => {
      toast({
        title: 'Booking Error',
        description: error.message || 'Failed to create booking',
        variant: 'destructive',
      });
    },
  });

  const onSubmit = async (data: BookingSchema) => {
    if (availabilityStatus.available !== true) {
      toast({
        title: 'Time Slot Unavailable',
        description: 'Please select an available time slot',
        variant: 'destructive',
      });
      return;
    }

    const bookingData: BookingFormData = {
      customerName: data.customerName,
      customerPhone: data.customerPhone,
      serviceIds: data.serviceIds,
      appointmentDate: data.appointmentDate,
      appointmentTime: data.appointmentTime,
      additionalNotes: data.additionalNotes,
      language,
    };

    createBookingMutation.mutate(bookingData);
  };

  const checkAvailability = () => {
    const date = form.getValues('appointmentDate');
    const time = form.getValues('appointmentTime');
    
    if (date && time) {
      setAvailabilityStatus({
        checking: true,
        available: null,
        message: t('booking.availability.checking')
      });
      checkAvailabilityMutation.mutate({ date, time });
    }
  };

  const watchedServiceIds = form.watch('serviceIds') || [];
  const selectedServices = services?.filter(s => watchedServiceIds.includes(s.id)) || [];
  const totalPrice = selectedServices.reduce((sum, service) => sum + parseFloat(service.price), 0);

  const today = new Date().toISOString().split('T')[0];

  return (
    <section id="booking" className="py-20 bg-gradient-to-br from-soft-pink to-cream">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            {t('booking.title')}
          </h2>
          <p className="text-xl text-gray-600">
            {t('booking.subtitle')}
          </p>
        </div>

        <Card className="bg-white rounded-2xl shadow-xl">
          <CardContent className="p-8 md:p-12">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                {/* Customer Information */}
                <div className="grid md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="customerName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t('booking.form.name')}</FormLabel>
                        <FormControl>
                          <Input
                            placeholder={t('booking.form.name.placeholder')}
                            {...field}
                            data-testid="input-customer-name"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="customerPhone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t('booking.form.phone')}</FormLabel>
                        <FormControl>
                          <Input
                            type="tel"
                            placeholder={t('booking.form.phone.placeholder')}
                            {...field}
                            data-testid="input-customer-phone"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Service Selection */}
                <FormField
                  control={form.control}
                  name="serviceIds"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('booking.form.service')}</FormLabel>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-3">
                        {services?.map((service) => {
                          const isSelected = field.value.includes(service.id);
                          return (
                            <div
                              key={service.id}
                              className={`p-4 border rounded-xl cursor-pointer transition-all duration-200 ${
                                isSelected
                                  ? 'border-rose-gold bg-soft-pink shadow-md'
                                  : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                              }`}
                              onClick={() => {
                                const currentServices = field.value;
                                if (isSelected) {
                                  field.onChange(currentServices.filter(id => id !== service.id));
                                } else {
                                  field.onChange([...currentServices, service.id]);
                                }
                              }}
                              data-testid={`service-option-${service.type}`}
                            >
                              <div className="flex items-start justify-between">
                                <div className="flex-1">
                                  <div className="flex items-center space-x-3">
                                    <div className={`w-5 h-5 rounded border-2 flex items-center justify-center ${
                                      isSelected 
                                        ? 'bg-rose-gold border-rose-gold' 
                                        : 'border-gray-300'
                                    }`}>
                                      {isSelected && (
                                        <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                        </svg>
                                      )}
                                    </div>
                                    <h4 className="font-semibold text-gray-900">
                                      {i18n.language === 'de' ? service.nameDE : service.name}
                                    </h4>
                                  </div>
                                  <p className="text-sm text-gray-600 mt-2 ml-7">
                                    {i18n.language === 'de' ? service.descriptionDE : service.description}
                                  </p>
                                </div>
                                <div className="ml-4">
                                  <span className="text-lg font-bold text-deep-rose">
                                    €{service.price}
                                  </span>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                      {selectedServices.length > 0 && (
                        <div className="mt-4 p-4 bg-rose-gold/10 rounded-xl">
                          <div className="flex justify-between items-center">
                            <span className="font-medium text-gray-900">
                              Total ({selectedServices.length} service{selectedServices.length > 1 ? 's' : ''}):
                            </span>
                            <span className="text-xl font-bold text-deep-rose">
                              €{totalPrice.toFixed(2)}
                            </span>
                          </div>
                        </div>
                      )}
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Date and Time Selection */}
                <div className="grid md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="appointmentDate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t('booking.form.date')}</FormLabel>
                        <FormControl>
                          <Input
                            type="date"
                            min={today}
                            {...field}
                            onChange={(e) => {
                              field.onChange(e);
                              // Reset availability when date changes
                              setAvailabilityStatus({
                                checking: false,
                                available: null,
                                message: ''
                              });
                            }}
                            data-testid="input-appointment-date"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="appointmentTime"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t('booking.form.time')}</FormLabel>
                        <Select 
                          onValueChange={(value) => {
                            field.onChange(value);
                            setTimeout(checkAvailability, 100);
                          }} 
                          defaultValue={field.value}
                        >
                          <FormControl>
                            <SelectTrigger data-testid="select-appointment-time">
                              <SelectValue placeholder={t('booking.form.time.placeholder')} />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {timeSlots.map((time) => (
                              <SelectItem 
                                key={time} 
                                value={time}
                                data-testid={`time-option-${time}`}
                              >
                                {time}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Availability Status */}
                {(availabilityStatus.checking || availabilityStatus.available !== null) && (
                  <div data-testid="availability-status">
                    <div className={`p-4 rounded-xl border ${
                      availabilityStatus.checking
                        ? 'border-blue-200 bg-blue-50 text-blue-800'
                        : availabilityStatus.available
                        ? 'border-green-200 bg-green-50 text-green-800'
                        : 'border-red-200 bg-red-50 text-red-800'
                    }`}>
                      <div className="flex items-center space-x-2">
                        {availabilityStatus.checking && (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        )}
                        {availabilityStatus.available === true && (
                          <CheckCircle className="h-4 w-4" />
                        )}
                        {availabilityStatus.available === false && (
                          <AlertCircle className="h-4 w-4" />
                        )}
                        <span>{availabilityStatus.message}</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Additional Notes */}
                <FormField
                  control={form.control}
                  name="additionalNotes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('booking.form.notes')}</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder={t('booking.form.notes.placeholder')}
                          rows={3}
                          {...field}
                          data-testid="textarea-additional-notes"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Terms and Conditions */}
                <FormField
                  control={form.control}
                  name="agreeTerms"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                      <FormControl>
                        <Checkbox
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          data-testid="checkbox-agree-terms"
                        />
                      </FormControl>
                      <div className="space-y-1 leading-none">
                        <FormLabel className="text-sm text-gray-600">
                          {t('booking.form.terms')}
                        </FormLabel>
                        <FormMessage />
                      </div>
                    </FormItem>
                  )}
                />

                {/* Submit Button */}
                <div className="pt-6">
                  <Button
                    type="submit"
                    disabled={createBookingMutation.isPending || availabilityStatus.available !== true}
                    className="w-full bg-rose-gold text-white py-4 px-8 rounded-xl text-lg font-semibold hover:bg-deep-rose transform hover:scale-105 transition-all duration-200 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                    data-testid="button-submit-booking"
                  >
                    {createBookingMutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      t('booking.form.submit')
                    )}
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>

      {/* Success Modal */}
      <SuccessModal
        isOpen={showSuccessModal}
        onClose={() => setShowSuccessModal(false)}
        bookingData={bookingData}
        selectedServices={selectedServices}
      />
    </section>
  );
}
