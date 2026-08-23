const db = require('../config/database');

async function getCountries(req, res) {
  try {
    const countries = await db('countries')
      .where({ is_active: true })
      .select('id', 'name', 'code', 'currency_code', 'currency_symbol', 'phone_code', 'timezone')
      .orderBy('name');
    res.json({ success: true, data: { countries } });
  } catch (error) {
    res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed' } });
  }
}

async function getCurrencies(req, res) {
  try {
    const currencies = await db('currencies')
      .where({ is_active: true })
      .select('code', 'name', 'symbol', 'decimal_places')
      .orderBy('name');
    res.json({ success: true, data: { currencies } });
  } catch (error) {
    res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed' } });
  }
}

async function getTaxRates(req, res) {
  try {
    const { countryId } = req.query;
    let query = db('tax_rates').where({ is_active: true });
    if (countryId) query = query.where({ country_id: countryId });
    const taxRates = await query.select('id', 'name', 'rate', 'category', 'country_id');
    res.json({ success: true, data: { taxRates } });
  } catch (error) {
    res.status(500).json({ success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed' } });
  }
}

module.exports = { getCountries, getCurrencies, getTaxRates };
