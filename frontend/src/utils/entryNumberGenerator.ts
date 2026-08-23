// Entry Number Generator
// Formats: {YYYY} {YY} {MM} {DD} {SEQ} {RANDOM}

const defaultFormats: any = {
  journalEntry: 'JE-{YYYY}{MM}{DD}-{SEQ}',
  employee: 'EMP-{SEQ}',
  lead: 'LEAD-{YYYY}{MM}-{SEQ}',
  order: 'ORD-{YYYY}{MM}{DD}-{SEQ}',
  invoice: 'INV-{YYYY}{MM}-{SEQ}',
  product: 'SKU-{SEQ}',
  transfer: 'TRF-{YYYY}{MM}{DD}-{SEQ}',
  case: 'CASE-{SEQ}',
  project: 'PRJ-{YYYY}-{SEQ}',
};

// In-memory sequence counters
const sequences: any = {};

export function generateEntryNumber(type: string, format?: string): string {
  const now = new Date();
  const pattern = format || defaultFormats[type] || type.toUpperCase() + '-{SEQ}';
  
  // Increment sequence
  sequences[type] = (sequences[type] || 0) + 1;
  const seq = sequences[type].toString().padStart(3, '0');
  
  let result = pattern;
  result = result.replace('{YYYY}', now.getFullYear().toString());
  result = result.replace('{YY}', now.getFullYear().toString().slice(-2));
  result = result.replace('{MM}', (now.getMonth() + 1).toString().padStart(2, '0'));
  result = result.replace('{DD}', now.getDate().toString().padStart(2, '0'));
  result = result.replace('{SEQ}', seq);
  result = result.replace('{RANDOM}', Math.floor(Math.random() * 9000 + 1000).toString());
  
  return result;
}

export function getEntryNumberFormat(type: string): string {
  // In production, fetch from backend settings
  const saved = localStorage.getItem('entryFormats');
  if (saved) {
    const formats = JSON.parse(saved);
    if (formats[type]) return formats[type];
  }
  return defaultFormats[type] || type.toUpperCase() + '-{SEQ}';
}

export function saveEntryNumberFormats(formats: any) {
  localStorage.setItem('entryFormats', JSON.stringify(formats));
}

export function resetSequences() {
  Object.keys(sequences).forEach(key => delete sequences[key]);
}
