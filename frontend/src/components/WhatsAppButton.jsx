import { memo } from 'react';
import { MessageCircle } from 'lucide-react';
import { useSiteSettings } from '../context/SiteSettingsContext';

function WhatsAppButton() {
  const { settings } = useSiteSettings();

  if (!settings.whatsappEnabled || !settings.whatsappNumber) {
    return null;
  }

  const sanitizedNumber = settings.whatsappNumber.replace(/[^0-9]/g, '');
  if (!sanitizedNumber) return null;

  const message = encodeURIComponent(
    settings.whatsappMessage ||
      'Hello IT SOLUTION ZONE BHOPAL, I would like to enquire about your IT products and services.'
  );

  return (
    <a
      href={`https://wa.me/${sanitizedNumber}?text=${message}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm px-4 py-3 rounded-full shadow-xl transition-transform hover:scale-105"
    >
      <MessageCircle className="w-5 h-5" />
      <span className="hidden sm:inline">WhatsApp Us</span>
    </a>
  );
}

export default memo(WhatsAppButton);
