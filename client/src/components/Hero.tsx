import { useTranslation } from 'react-i18next';
import { Star } from 'lucide-react';

export default function Hero() {
  const { t } = useTranslation();

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section id="home" className="relative bg-gradient-to-br from-soft-pink to-cream min-h-screen flex items-center">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="text-center lg:text-left">
            <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
              <span className="block">{t('hero.title1')}</span>
              <span className="block text-deep-rose">{t('hero.title2')}</span>
            </h1>
            <p className="text-xl text-gray-600 mb-8 leading-relaxed">
              {t('hero.subtitle')}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <button
                onClick={() => scrollToSection('booking')}
                className="bg-rose-gold text-white px-8 py-4 rounded-xl text-lg font-semibold hover:bg-deep-rose transform hover:scale-105 transition-all duration-200 shadow-lg"
                data-testid="hero-book-button"
              >
                {t('hero.cta')}
              </button>
              <button
                onClick={() => scrollToSection('services')}
                className="border-2 border-rose-gold text-rose-gold px-8 py-4 rounded-xl text-lg font-semibold hover:bg-rose-gold hover:text-white transition-all duration-200"
                data-testid="hero-services-button"
              >
                {t('hero.services')}
              </button>
            </div>
          </div>
          <div className="relative">
            {/* Hero image */}
            <div className="relative rounded-2xl overflow-hidden shadow-2xl">
              <img
                src="https://images.unsplash.com/photo-1604654894610-df63bc536371?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=800&h=600"
                alt="Professional nail art and manicure services"
                className="w-full h-96 object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
            </div>
            
            {/* Floating testimonial card */}
            <div className="absolute -bottom-6 -left-6 bg-white p-6 rounded-xl shadow-xl max-w-xs">
              <div className="flex items-center space-x-3 mb-3">
                <div className="flex text-gold-accent">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-5 h-5 fill-current" />
                  ))}
                </div>
              </div>
              <p className="text-sm text-gray-600 mb-2">
                {t('testimonial.text')}
              </p>
              <p className="text-xs text-gray-500">
                {t('testimonial.author')}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
