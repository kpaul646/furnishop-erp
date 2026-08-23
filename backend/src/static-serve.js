const express = require('express');
const path = require('path');
const fs = require('fs');

// Add this after the uploads static line
app.use(express.static(path.join(__dirname, '../public')));

// Add this catch-all for SPA routing (before 404 handler)
app.get('*', (req, res) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ error: 'API route not found' });
  }
  res.sendFile(path.join(__dirname, '../public/index.html'));
});
