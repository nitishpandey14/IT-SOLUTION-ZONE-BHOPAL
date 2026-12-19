import { useCallback, useEffect, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import apiClient, { resolveMediaUrl } from '../utils/api';

export default function TrustedPartners() {
  const [partners, setPartners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadPartners = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiClient.get('/partners');
      setPartners(Array.isArray(res.data?.data) ? res.data.data : []);
    } catch (err) {
      setError('Unable to load technology partners right now.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPartners();
  }, [loadPartners]);

  return (
    <section className="py-16 bg-slate-50 border-b border-slate-200/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-bold uppercase tracking-widest text-accent">
            Authorized Channel &amp; OEM Ecosystem
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-primary mt-2">
            Trusted Technology Partners
          </h2>
          <p className="text-slate-600 mt-2 text-sm sm:text-base">
            We supply 100% genuine, OEM-warranted hardware directly from globally recognized technology leaders.
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-6">
            {[1, 2, 3, 4, 5, 6].map((idx) => (
              <div
                key={idx}
                className="bg-white border border-slate-200/80 rounded-xl p-5 animate-pulse space-y-3"
              >
                <div className="h-12 bg-slate-200 rounded-lg" />
                <div className="h-3 bg-slate-200 rounded w-3/4 mx-auto" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="bg-white border border-red-200 rounded-xl p-6 text-center max-w-md mx-auto">
            <p className="text-sm text-red-700 font-medium mb-3">{error}</p>
            <button
              type="button"
              onClick={loadPartners}
              className="inline-flex items-center gap-1.5 bg-primary text-white text-xs font-semibold px-4 py-2 rounded-lg hover:bg-secondary"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Retry
            </button>
          </div>
        ) : partners.length === 0 ? (
          <p className="text-center text-sm text-slate-500">
            Authorized OEM brand partner lineup is currently being updated.
          </p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-6">
            {partners.map((partner) => {
              const label = partner.description || partner.category;
              const content = (
                <>
                  <img
                    src={resolveMediaUrl(partner.logo, '')}
                    alt={`${partner.name} Official Partner`}
                    className="h-12 w-full object-contain transition-transform duration-300 group-hover:scale-105"
                  />
                  {label && (
                    <span className="mt-2.5 text-[11px] font-medium text-slate-500 text-center">
                      {label}
                    </span>
                  )}
                </>
              );

              if (partner.website) {
                return (
                  <a
                    key={partner._id || partner.name}
                    href={partner.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group bg-white border border-slate-200/80 rounded-xl p-5 flex flex-col items-center justify-center shadow-sm hover:shadow-card hover:border-blue-200 transition-all"
                  >
                    {content}
                  </a>
                );
              }

              return (
                <div
                  key={partner._id || partner.name}
                  className="group bg-white border border-slate-200/80 rounded-xl p-5 flex flex-col items-center justify-center shadow-sm hover:shadow-card hover:border-blue-200 transition-all"
                >
                  {content}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
