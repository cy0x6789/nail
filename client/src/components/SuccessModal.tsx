import { useTranslation } from 'react-i18next';
import { format } from 'date-fns';
import { CheckCircle, X } from 'lucide-react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import type { BookingFormData } from '@/types/booking';
import type { Service } from '@shared/schema';

interface SuccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  bookingData: BookingFormData | null;
  selectedServices: Service[];
}

export default function SuccessModal({ 
  isOpen, 
  onClose, 
  bookingData, 
  selectedServices 
}: SuccessModalProps) {
  const { t, i18n } = useTranslation();

  if (!bookingData || !selectedServices || selectedServices.length === 0) {
    return null;
  }

  const totalPrice = selectedServices.reduce((sum, service) => sum + parseFloat(service.price), 0);

  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), 'MMMM dd, yyyy');
    } catch {
      return dateString;
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md" data-testid="success-modal">
        <div className="text-center">
          <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-green-100 mb-6">
            <CheckCircle className="h-8 w-8 text-green-600" />
          </div>
          
          <h3 className="text-2xl font-semibold text-gray-900 mb-4">
            {t('success.title')}
          </h3>
          
          <p className="text-gray-600 mb-6">
            {t('success.message')}
          </p>
          
          <Card className="bg-soft-pink">
            <CardContent className="p-4">
              <h4 className="font-semibold text-gray-900 mb-2 text-left">
                {t('success.details')}
              </h4>
              <div className="space-y-1 text-sm text-gray-600">
                <div className="space-y-1">
                  <span className="font-medium">{t('success.service')}:</span>
                  <div className="space-y-1" data-testid="confirm-service">
                    {selectedServices.map((service, index) => (
                      <div key={service.id} className="flex justify-between text-sm">
                        <span>{i18n.language === 'de' ? service.nameDE : service.name}</span>
                        <span>€{service.price}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="flex justify-between">
                  <span>{t('success.date')}:</span>
                  <span data-testid="confirm-date">
                    {formatDate(bookingData.appointmentDate)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>{t('success.time')}:</span>
                  <span data-testid="confirm-time">
                    {bookingData.appointmentTime}
                  </span>
                </div>
                <div className="flex justify-between border-t pt-2">
                  <span className="font-semibold">{t('success.price')}:</span>
                  <span className="font-bold text-lg text-deep-rose" data-testid="confirm-price">
                    €{totalPrice.toFixed(2)}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Button
            onClick={onClose}
            className="w-full mt-6 bg-rose-gold text-white hover:bg-deep-rose"
            data-testid="button-close-success-modal"
          >
            {t('success.close')}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
