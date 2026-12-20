import { useEffect, useState } from 'react';
import apiClient, { resolveMediaUrl } from '../utils/api';

const FALLBACK_LOGO = '/images/company-logo.png';

let cachedLogoUrl = null;
let fetchPromise = null;
const listeners = new Set();

function notifyListeners(nextUrl) {
  listeners.forEach((fn) => fn(nextUrl));
}

export async function refreshBrandLogo() {
  try {
    const res = await apiClient.get('/settings', { params: { _t: Date.now() } });
    const url = res.data?.data?.headerSection?.logoUrl;
    cachedLogoUrl = url && String(url).trim() ? String(url).trim() : '';
    notifyListeners(cachedLogoUrl);
  } catch (err) {
    // Preserve static fallback cleanly when offline
  }
  return cachedLogoUrl;
}

function loadBrandLogoOnce() {
  if (!fetchPromise) {
    fetchPromise = refreshBrandLogo().finally(() => {
      fetchPromise = null;
    });
  }
  return fetchPromise;
}

export default function BrandLogo({ className = 'h-9 w-auto object-contain block' }) {
  const [logoUrl, setLogoUrl] = useState(cachedLogoUrl ?? '');
  const [errored, setErrored] = useState(false);

  useEffect(() => {
    listeners.add(setLogoUrl);
    if (cachedLogoUrl === null) {
      loadBrandLogoOnce();
    } else {
      setLogoUrl(cachedLogoUrl);
    }
    return () => {
      listeners.delete(setLogoUrl);
    };
  }, []);

  const resolvedSrc = !errored && logoUrl ? resolveMediaUrl(logoUrl, FALLBACK_LOGO) : FALLBACK_LOGO;

  useEffect(() => {
    setErrored(false);
  }, [logoUrl]);

  return (
    <img
      src={resolvedSrc}
      alt="IT SOLUTION ZONE BHOPAL"
      onError={() => {
        if (!errored) setErrored(true);
      }}
      className={className}
    />
  );
}
