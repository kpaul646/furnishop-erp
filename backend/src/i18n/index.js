/**
 * Simple i18n (internationalization) utility.
 * In production, use a proper library like i18next.
 * This provides the foundation for multi-language support.
 */

const translations = {
  en: {
    welcome: 'Welcome',
    login: 'Sign In',
    register: 'Create Account',
    products: 'Products',
    orders: 'Orders',
    stores: 'Stores',
    dashboard: 'Dashboard',
    outOfStock: 'Out of Stock',
    inStock: 'In Stock',
    soldOut: 'Sold Out',
    addToCart: 'Add to Cart',
    orderNow: 'Order Now',
    checkout: 'Checkout',
    total: 'Total',
    quantity: 'Quantity',
    price: 'Price',
    payment: 'Payment',
    delivery: 'Delivery',
    status: 'Status',
    actions: 'Actions',
    save: 'Save',
    cancel: 'Cancel',
    delete: 'Delete',
    edit: 'Edit',
    create: 'Create',
    search: 'Search',
    filter: 'Filter',
    noResults: 'No results found',
    loading: 'Loading...',
    error: 'An error occurred',
    success: 'Success',
    confirm: 'Confirm',
    back: 'Back',
    next: 'Next',
    previous: 'Previous',
  },
  sw: {
    welcome: 'Karibu',
    login: 'Ingia',
    register: 'Fungua Akaunti',
    products: 'Bidhaa',
    orders: 'Maagizo',
    stores: 'Maduka',
    dashboard: 'Dashibodi',
    outOfStock: 'Hakuna',
    inStock: 'Inapatikana',
    soldOut: 'Imeisha',
    addToCart: 'Ongeza kwenye Kikapu',
    orderNow: 'Agiza Sasa',
    checkout: 'Malipo',
    total: 'Jumla',
    quantity: 'Idadi',
    price: 'Bei',
    payment: 'Malipo',
    delivery: 'Usafirishaji',
    status: 'Hali',
    actions: 'Vitendo',
    save: 'Hifadhi',
    cancel: 'Ghairi',
    delete: 'Futa',
    edit: 'Hariri',
    create: 'Tengeneza',
    search: 'Tafuta',
    filter: 'Chuja',
    noResults: 'Hakuna matokeo',
    loading: 'Inapakia...',
    error: 'Hitilafu imetokea',
    success: 'Imefanikiwa',
    confirm: 'Thibitisha',
    back: 'Nyuma',
    next: 'Ijayo',
    previous: 'Iliyopita',
  },
};

const defaultLocale = 'en';

function t(key, locale = defaultLocale) {
  const lang = translations[locale] || translations[defaultLocale];
  return lang[key] || key;
}

function getLocale(req) {
  // Check query param, header, or default
  return req.query?.lang || req.headers?.['accept-language']?.split(',')[0]?.split('-')[0] || defaultLocale;
}

function i18nMiddleware(req, res, next) {
  req.locale = getLocale(req);
  req.t = (key) => t(key, req.locale);
  res.setHeader('Content-Language', req.locale);
  next();
}

module.exports = { t, getLocale, i18nMiddleware, translations };
