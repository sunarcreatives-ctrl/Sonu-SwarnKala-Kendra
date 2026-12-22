import { useEffect } from 'react';

function upsert(selector: string, tag: 'meta' | 'link', attrs: Record<string, string>) {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement(tag);
    document.head.appendChild(el);
  }
  Object.entries(attrs).forEach(([key, value]) => el.setAttribute(key, value));
}

export function useSeo(title: string, description: string, noIndex = false) {
  useEffect(() => {
    const url = window.location.origin + window.location.pathname;
    document.title = title;
    upsert('meta[name="description"]', 'meta', { name: 'description', content: description });
    upsert('meta[name="robots"]', 'meta', {
      name: 'robots',
      content: noIndex ? 'noindex, nofollow' : 'index, follow',
    });
    upsert('link[rel="canonical"]', 'link', { rel: 'canonical', href: url });
  }, [title, description, noIndex]);
}
