import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-[70vh] bg-slate-50 flex items-center justify-center px-4 py-20">
      <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl p-10 text-center shadow-sm">
        <div className="w-14 h-14 rounded-2xl bg-blue-50 text-accent flex items-center justify-center mx-auto mb-4">
          <Compass className="w-7 h-7" />
        </div>
        <h1 className="text-3xl font-extrabold text-primary mb-2">Page Not Found</h1>
        <p className="text-sm text-slate-600 mb-6">
          The page you are looking for does not exist or may have moved.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 bg-primary hover:bg-secondary text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Return Home
          </Link>
          <Link
            to="/products"
            className="inline-flex items-center gap-2 border border-slate-300 text-primary text-sm font-semibold px-5 py-2.5 rounded-xl hover:border-primary transition-colors"
          >
            Browse Products
          </Link>
        </div>
      </div>
    </div>
  );
}
