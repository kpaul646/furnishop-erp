const db = require('../config/database');

class SalesController {
  async getLeads(req, res) {
    try {
      console.log('Sales getLeads - orgId:', req.organizationId);
      let query = db('leads');
      if (req.organizationId) {
        query = query.where({ organization_id: req.organizationId });
      }
      const leads = await query.orderBy('created_at', 'desc');
      res.json({ success: true, data: { leads } });
    } catch (error) {
      console.error('Sales getLeads error:', error.message);
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async createLead(req, res) {
    try {
      const { leadNumber, firstName, lastName, companyName, phone, email, source } = req.body;
      const leadData = { 
        lead_number: leadNumber, 
        first_name: firstName, 
        last_name: lastName, 
        company_name: companyName, 
        phone, 
        email, 
        source, 
        assigned_to: req.user.sub 
      };
      if (req.organizationId) {
        leadData.organization_id = req.organizationId;
      }
      const [lead] = await db('leads').insert(leadData).returning('*');
      res.status(201).json({ success: true, data: { lead } });
    } catch (error) {
      console.error('Sales createLead error:', error.message);
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async getOpportunities(req, res) {
    try {
      let query = db('opportunities');
      if (req.organizationId) {
        query = query.where({ organization_id: req.organizationId });
      }
      const opportunities = await query.orderBy('created_at', 'desc');
      res.json({ success: true, data: { opportunities } });
    } catch (error) {
      console.error('Sales getOpportunities error:', error.message);
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async createOpportunity(req, res) {
    try {
      const { opportunityNumber, name, stage, estimatedValue, probability, expectedCloseDate } = req.body;
      const opportunityData = { 
        opportunity_number: opportunityNumber, 
        name, 
        stage, 
        estimated_value: estimatedValue, 
        probability, 
        expected_close_date: expectedCloseDate, 
        assigned_to: req.user.sub 
      };
      if (req.organizationId) {
        opportunityData.organization_id = req.organizationId;
      }
      const [opportunity] = await db('opportunities').insert(opportunityData).returning('*');
      res.status(201).json({ success: true, data: { opportunity } });
    } catch (error) {
      console.error('Sales createOpportunity error:', error.message);
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async getCampaigns(req, res) {
    try {
      let query = db('campaigns');
      if (req.organizationId) {
        query = query.where({ organization_id: req.organizationId });
      }
      const campaigns = await query.orderBy('created_at', 'desc');
      res.json({ success: true, data: { campaigns } });
    } catch (error) {
      console.error('Sales getCampaigns error:', error.message);
      res.status(500).json({ success: false, error: error.message });
    }
  }

  async createCampaign(req, res) {
    try {
      const { name, type, startDate, endDate, budget, description } = req.body;
      const campaignData = { name, type, start_date: startDate, end_date: endDate, budget, description };
      if (req.organizationId) {
        campaignData.organization_id = req.organizationId;
      }
      const [campaign] = await db('campaigns').insert(campaignData).returning('*');
      res.status(201).json({ success: true, data: { campaign } });
    } catch (error) {
      console.error('Sales createCampaign error:', error.message);
      res.status(500).json({ success: false, error: error.message });
    }
  }
}

module.exports = new SalesController();
