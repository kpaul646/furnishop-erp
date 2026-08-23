/**
 * Standard query parser for list endpoints.
 * Extracts and validates common query parameters.
 */
function parseQueryParams(query, allowedSortFields = ['created_at']) {
  const page = Math.max(1, parseInt(query.page) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit) || 20));
  const sortBy = allowedSortFields.includes(query.sortBy) ? query.sortBy : 'created_at';
  const order = query.order === 'asc' ? 'asc' : 'desc';
  const offset = (page - 1) * limit;

  // Build filter object from query params (exclude pagination/sort params)
  const filter = {};
  const excludeKeys = ['page', 'limit', 'sortBy', 'order', 'search', 'lang'];
  for (const key of Object.keys(query)) {
    if (!excludeKeys.includes(key) && query[key] !== undefined && query[key] !== '') {
      filter[key] = query[key];
    }
  }

  return { page, limit, offset, sortBy, order, filter };
}

module.exports = { parseQueryParams };
