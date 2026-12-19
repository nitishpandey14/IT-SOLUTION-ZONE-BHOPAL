import { useEffect, useState } from 'react';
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
  CheckCircle2,
  ArrowRight,
  RotateCcw,
} from 'lucide-react';
import apiClient from '../utils/api';
import EnquiryForm from '../components/EnquiryForm';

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

export default function Services() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadServices = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiClient.get('/services', { params: { activeOnly: 'true' } });
      setServices(Array.isArray(res.data?.data) ? res.data.data : []);
    } catch (err) {
      setError('Unable to load services from the server. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadServices();
  }, []);

  return (
    <div className="min-h-screen bg-slate-50">
      <section className="bg-gradient-to-r from-navy via-primary to-secondary text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-bold uppercase tracking-widest text-sky-300">
            End-to-End IT Lifecycle Execution
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold mt-2">
            IT Infrastructure &amp; Support Services
          </h1>
          <p className="text-blue-100 mt-3 max-w-2xl text-sm sm:text-base">
            Turnkey server deployment, structured networking, hardware installation, Annual Maintenance Contracts (AMC), and technical support in Bhopal and across Madhya Pradesh.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((idx) => (
              <div key={idx} className="bg-white border border-slate-200 rounded-2xl p-6 animate-pulse space-y-4">
                <div className="w-12 h-12 bg-slate-200 rounded-xl" />
                <div className="h-5 bg-slate-200 rounded w-2/3" />
                <div className="h-4 bg-slate-200 rounded w-full" />
                <div className="h-4 bg-slate-200 rounded w-5/6" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="bg-white border border-red-200 rounded-2xl p-10 text-center">
            <p className="text-red-700 font-medium mb-4">{error}</p>
            <button
              type="button"
              onClick={loadServices}
              className="inline-flex items-center gap-2 bg-primary text-white text-sm font-semibold px-5 py-2.5 rounded-lg hover:bg-secondary transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              Retry
            </button>
          </div>
        ) : services.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">
            <h2 className="text-lg font-bold text-primary">No Services Listed Yet</h2>
            <p className="text-sm text-slate-600 mt-1">
              Contact our engineering desk directly using the enquiry form below.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((service) => {
              const Icon = getServiceIcon(service);
              return (
                <div
                  key={service._id}
                  className="bg-white border border-slate-200 rounded-2xl p-7 shadow-sm hover:shadow-card hover:border-blue-200 transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3 mb-5">
                      <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                        <Icon className="w-6 h-6" />
                      </div>
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold bg-blue-50 text-primary px-2.5 py-1 rounded-full">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        {service.featureLabel || 'Certified Engineers'}
                      </span>
                    </div>
                    <h2 className="text-xl font-bold text-primary mb-3">{service.title}</h2>
                    <p className="text-sm text-slate-600 leading-relaxed mb-4">
                      {service.description}
                    </p>
                    {Array.isArray(service.features) && service.features.length > 0 && (
                      <ul className="space-y-2 mb-5">
                        {service.features.map((feat, idx) => (
                          <li key={idx} className="flex items-start gap-2 text-xs sm:text-sm text-slate-700">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="pt-4 border-t border-slate-100">
                    <Link
                      to={`/contact?subject=${encodeURIComponent(`Service Request: ${service.title}`)}`}
                      className="inline-flex items-center gap-2 text-sm font-semibold text-accent hover:text-primary transition-colors"
                    >
                      Request Service Proposal
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <EnquiryForm
        enquiryType="service"
        heading="Discuss Your IT Infrastructure Project"
        subheading="Looking for server setup, campus networking, office IT installation, or an Annual Maintenance Contract (AMC) in Bhopal? Tell us what you need."
      />
    </div>
  );
}
