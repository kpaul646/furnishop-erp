/**
 * Normalize email address for storage and comparison.
 * - Trim whitespace
 * - Convert to lowercase
 * - Validate format
 */
function normalizeEmail(email) {
  if (!email || typeof email !== 'string') return null;
  
  const normalized = email.trim().toLowerCase();
  
  // Basic validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(normalized)) return null;
  
  return normalized;
}

module.exports = { normalizeEmail };
