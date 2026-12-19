import { X } from 'lucide-react';
import EnquiryForm from './EnquiryForm';

export default function ProductEnquiryModal({ product, onClose }) {
  if (!product) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-navy/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-product-title"
    >
      <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl overflow-hidden my-8">
        <div className="flex items-center justify-between px-6 py-4 bg-primary text-white">
          <div>
            <span className="text-xs text-sky-300 uppercase tracking-wider font-semibold">
              Request Product Quotation
            </span>
            <h3 id="modal-product-title" className="text-lg font-bold">
              {product.name}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close enquiry modal"
            className="p-1.5 rounded-lg hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          <EnquiryForm
            embedded
            productId={product._id}
            productName={product.name}
            enquiryType="product"
            initialSubject={`Quotation Request: ${product.name}`}
          />
        </div>
      </div>
    </div>
  );
}
