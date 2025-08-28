import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { CheckCircle, Clock, Calendar, User, Phone, FileText } from 'lucide-react';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';

import type { BookingWithService } from '@shared/schema';

export default function Admin() {
  const { t, i18n } = useTranslation();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: bookings, isLoading } = useQuery<BookingWithService[]>({
    queryKey: ['/api/admin/bookings'],
  });

  const confirmBookingMutation = useMutation({
    mutationFn: async ({ id, confirmed }: { id: string; confirmed: boolean }) => {
      const response = await apiRequest('PATCH', `/api/admin/bookings/${id}/confirm`, { confirmed });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/bookings'] });
      toast({
        title: 'Success',
        description: 'Booking status updated successfully',
      });
    },
    onError: (error: any) => {
      toast({
        title: 'Error',
        description: error.message || 'Failed to update booking',
        variant: 'destructive',
      });
    },
  });

  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), 'MMM dd, yyyy');
    } catch {
      return dateString;
    }
  };

  const formatDateTime = (dateString: string) => {
    try {
      return format(new Date(dateString), 'MMM dd, yyyy HH:mm');
    } catch {
      return dateString;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-soft-pink to-cream">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            {t('admin.title')}
          </h1>
          <p className="text-xl text-gray-600">
            {t('admin.subtitle')}
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Calendar className="h-6 w-6 text-deep-rose" />
              <span>{t('admin.bookings')}</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-4">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="animate-pulse">
                    <div className="h-32 bg-gray-200 rounded-lg"></div>
                  </div>
                ))}
              </div>
            ) : bookings && bookings.length > 0 ? (
              <div className="space-y-6">
                {bookings.map((booking) => (
                  <Card key={booking.id} className="overflow-hidden">
                    <CardContent className="p-6">
                      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                        <div className="flex-1 space-y-4">
                          {/* Customer & Service Info */}
                          <div className="flex flex-wrap items-center gap-4">
                            <div className="flex items-center space-x-2">
                              <User className="h-4 w-4 text-gray-500" />
                              <span className="font-semibold" data-testid={`booking-customer-${booking.id}`}>
                                {booking.customerName}
                              </span>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Phone className="h-4 w-4 text-gray-500" />
                              <span data-testid={`booking-phone-${booking.id}`}>
                                {booking.customerPhone}
                              </span>
                            </div>
                            <Badge 
                              variant={booking.language === 'de' ? 'secondary' : 'outline'}
                              data-testid={`booking-language-${booking.id}`}
                            >
                              {booking.language === 'de' ? '🇩🇪 DE' : '🇺🇸 EN'}
                            </Badge>
                          </div>

                          {/* Service Details */}
                          <div className="bg-gray-50 rounded-lg p-4">
                            <div className="grid md:grid-cols-2 gap-4">
                              <div>
                                <h4 className="font-semibold text-gray-900 mb-2">
                                  Service Details
                                </h4>
                                <div className="space-y-1" data-testid={`booking-service-${booking.id}`}>
                                  {booking.services && booking.services.length > 0 ? (
                                    booking.services.map((service, index) => (
                                      <p key={service.id} className="text-sm text-gray-600">
                                        {i18n.language === 'de' ? service.nameDE : service.name}
                                      </p>
                                    ))
                                  ) : (
                                    <p className="text-sm text-gray-600">Unknown Services</p>
                                  )}
                                </div>
                                <p className="text-sm font-semibold text-deep-rose" data-testid={`booking-price-${booking.id}`}>
                                  €{booking.services?.reduce((total, service) => total + parseFloat(service.price), 0).toFixed(2) || '0'}
                                </p>
                              </div>
                              <div>
                                <h4 className="font-semibold text-gray-900 mb-2">
                                  Appointment Time
                                </h4>
                                <p className="text-sm text-gray-600" data-testid={`booking-datetime-${booking.id}`}>
                                  {formatDate(booking.appointmentDate)} at {booking.appointmentTime}
                                </p>
                                <p className="text-xs text-gray-500">
                                  Booked: {formatDateTime(booking.createdAt.toISOString())}
                                </p>
                              </div>
                            </div>
                            
                            {booking.additionalNotes && (
                              <div className="mt-4 pt-4 border-t border-gray-200">
                                <div className="flex items-start space-x-2">
                                  <FileText className="h-4 w-4 text-gray-500 mt-0.5" />
                                  <div>
                                    <p className="text-sm font-medium text-gray-900">Notes:</p>
                                    <p className="text-sm text-gray-600" data-testid={`booking-notes-${booking.id}`}>
                                      {booking.additionalNotes}
                                    </p>
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-col items-center space-y-3">
                          {/* Status Badge */}
                          <Badge 
                            variant={booking.confirmed ? 'default' : 'secondary'}
                            className={`${booking.confirmed ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}
                            data-testid={`booking-status-${booking.id}`}
                          >
                            {booking.confirmed ? (
                              <>
                                <CheckCircle className="h-4 w-4 mr-1" />
                                {t('admin.confirmed')}
                              </>
                            ) : (
                              <>
                                <Clock className="h-4 w-4 mr-1" />
                                {t('admin.pending')}
                              </>
                            )}
                          </Badge>

                          {/* Confirm Button */}
                          {!booking.confirmed && (
                            <Button
                              onClick={() => confirmBookingMutation.mutate({ 
                                id: booking.id, 
                                confirmed: true 
                              })}
                              disabled={confirmBookingMutation.isPending}
                              className="bg-green-600 hover:bg-green-700 text-white"
                              data-testid={`button-confirm-${booking.id}`}
                            >
                              {t('admin.confirm')}
                            </Button>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">{t('admin.noBookings')}</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
