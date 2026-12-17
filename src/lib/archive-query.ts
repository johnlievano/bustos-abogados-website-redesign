// código nuevo edizon
export type ArchiveQuery = { page?: string | string[]; categoria?: string | string[]; q?: string | string[] };

export function archiveSelection(query: ArchiveQuery) {
  const page = typeof query.page === 'string' && /^(?:[1-9][0-9]{0,3}|10000)$/.test(query.page) ? query.page : '1';
  const category = typeof query.categoria === 'string' && query.categoria.length <= 100 &&
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(query.categoria) ? query.categoria : '';
  const q = typeof query.q === 'string' ? query.q.trim().slice(0, 120) : '';
  return { page, category, q };
}

export function archiveSearch(page: string, category: string, q = '') {
  const query = new URLSearchParams();
  if (page !== '1') query.set('page', page);
  if (category) query.set('categoria', category);
  if (q) query.set('q', q);
  return query.size ? '?' + query : '';
}
