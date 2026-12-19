import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Server,
  Network,
  Wrench,
  ShieldCheck,
  Headphones,
  Layers,
  Cpu,
  Monitor,
  Wifi,
  Globe,
  Settings,
  ArrowRight,
  CheckCircle2,
  RotateCcw,
} from 'lucide-react';
import apiClient from '../utils/api';

const ICON_COMPONENTS = {
  layers: Layers,
  server: Server,
  network: Network,
  wrench: Wrench,
  shield: ShieldCheck,
  headphones: Headphones,
  cpu: Cpu,
  monitor: Monitor,
  wifi: Wifi,
  globe: Globe,
  settings: Settings,
};

function getServiceIcon(service) {
  const key = String(service?.icon || '').toLowerCase().trim();
  if (ICON_COMPONENTS[key]) return ICON_COMPONENTS[key];

  const lower = String(service?.title || '').toLowerCase();
  if (lower.includes('server')) return Server;
  if (lower.includes('network')) return Network;
  if (lower.includes('hardware')) return Wrench;
  if (lower.includes('amc') || lower.includes('maint')) return ShieldCheck;
  if (lower.includes('support')) return Headphones;
  return Layers;
}

export default function ServicesSection() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadServices = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiClient.get('/services', { params: { activeOnly: 'true' } });
      setServices(Array.isArray(res.data?.data) ? res.data.data : []);
    } catch (err) {
      setError('Unable to load services right now.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadServices();
  }, [loadServices]);

  return (
    <section className="py-16 lg:py-20 bg-gradient-to-br from-navy via-primary to-secondary text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-sky-300">
              Turnkey Deployment &amp; Support
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-white mt-2">
              Our Services
            </h2>
            <p className="text-blue-100/90 mt-2 max-w-2xl">
              From initial infrastructure consultation to installation, AMC maintenance, and ongoing technical support.
            </p>
          </div>
          <Link
            to="/services"
            className="inline-flex items-center gap-2 text-sm font-semibold text-sky-300 hover:text-white transition-colors"
          >
            Explore All Services
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((idx) => (
              <div
                key={idx}
                className="bg-white/10 border border-white/15 rounded-2xl p-6 animate-pulse space-y-4"
              >
                <div className="w-12 h-12 rounded-xl bg-white/15" />
                <div className="h-5 bg-white/15 rounded w-2/3" />
                <div className="h-4 bg-white/15 rounded w-full" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="bg-white/10 border border-white/15 rounded-2xl p-8 text-center">
            <p className="text-sm text-blue-100 mb-3">{error}</p>
            <button
              type="button"
              onClick={loadServices}
              className="inline-flex items-center gap-2 bg-white text-primary text-xs font-semibold px-4 py-2 rounded-lg hover:bg-blue-50"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Retry
            </button>
          </div>
        ) : services.length === 0 ? (
          <div className="bg-white/10 border border-white/15 rounded-2xl p-8 text-center">
            <p className="text-sm text-blue-100 mb-4">
              No active services are listed at the moment. Contact our engineering team directly for custom IT support.
            </p>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 bg-white text-primary text-sm font-semibold px-5 py-2.5 rounded-lg hover:bg-blue-50"
            >
              Contact Us
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((service) => {
              const Icon = getServiceIcon(service);
              return (
                <div
                  key={service._id || service.title}
                  className="bg-white/10 hover:bg-white/15 border border-white/15 rounded-2xl p-6 backdrop-blur-sm transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="w-12 h-12 rounded-xl bg-sky-400/20 border border-sky-300/25 text-sky-300 flex items-center justify-center mb-5">
                      <Icon className="w-6 h-6" />
                    </div>
                    <h3 className="text-lg font-bold text-white mb-2.5">
                      {service.title}
                    </h3>
                    <p className="text-sm text-blue-100/85 leading-relaxed">
                      {service.shortDescription || service.description}
                    </p>
                  </div>
                  <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between text-xs text-sky-200 font-medium">
                    <span className="inline-flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />
                      {service.featureLabel || 'Certified Engineers'}
                    </span>
                    <Link
                      to={`/contact?subject=${encodeURIComponent(`Service Enquiry: ${service.title}`)}`}
                      className="text-white hover:text-sky-300 inline-flex items-center gap-1 font-semibold"
                    >
                      Enquire <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
