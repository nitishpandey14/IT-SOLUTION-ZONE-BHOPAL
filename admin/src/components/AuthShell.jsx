import BrandLogo from './BrandLogo';

export default function AuthShell({ title, subtitle, children }) {
  return (
    <div className="min-h-screen bg-slate-100 flex flex-col justify-center items-center px-4 py-10">
      <div className="w-full max-w-[440px] space-y-5">
        <div className="bg-white border border-slate-200/90 border-t-[3px] border-t-primary rounded-xl shadow-[0_8px_24px_-6px_rgba(12,35,64,0.08)] p-7 sm:p-8">
          <div className="text-center mb-6 pb-5 border-b border-slate-100">
            <div className="flex justify-center mb-4">
              <BrandLogo className="h-11 sm:h-12 w-auto max-w-[220px] object-contain block" />
            </div>
            <h1 className="text-xl font-bold text-slate-900">{title}</h1>
            {subtitle && <p className="text-xs sm:text-sm text-slate-500 mt-1">{subtitle}</p>}
          </div>

          {children}
        </div>

        <p className="text-center text-xs text-slate-500">
          IT SOLUTION ZONE BHOPAL &middot; Enterprise Administration Portal
        </p>
      </div>
    </div>
  );
}
