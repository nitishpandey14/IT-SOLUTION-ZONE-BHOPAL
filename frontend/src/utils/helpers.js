export function formatINR(amount) {
  if (amount === null || amount === undefined || Number.isNaN(Number(amount))) {
    return 'Request Quote';
  }
  const num = Number(amount);
  if (num <= 0) return 'Request Quote';
  return `₹${num.toLocaleString('en-IN')}`;
}

export function slugify(text = '') {
  return String(text)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function getCategoryFallbackImage(categoryName = '') {
  const lower = String(categoryName).toLowerCase();
  if (lower.includes('server') || lower.includes('storage')) return '/images/products/server.jpg';
  if (lower.includes('network') || lower.includes('switch') || lower.includes('router')) {
    return '/images/products/network-switch.jpg';
  }
  if (lower.includes('printer') || lower.includes('scanner')) return '/images/products/printer.jpg';
  if (lower.includes('display') || lower.includes('monitor') || lower.includes('signage')) {
    return '/images/products/display.jpg';
  }
  if (lower.includes('accessor') || lower.includes('peripheral')) return '/images/products/accessories.jpg';
  return '/images/products/laptop.jpg';
}
