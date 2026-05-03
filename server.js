/**
 * LegacySense i - Express Server
 * 
 * Simple server that provides:
 * - Static file serving for the web UI
 * - API endpoint to trigger Bob's investigation
 */

const express = require('express');
const path = require('path');
const investigator = require('./bob-agent/investigator');

const app = express();
const PORT = process.env.PORT || 3000;

// Serve static files from public directory
app.use(express.static('public'));

// API endpoint to start investigation
app.get('/api/investigate', async (req, res) => {
  try {
    console.log('Starting investigation...');
    const result = await investigator.investigate();
    console.log('Investigation complete');
    res.json(result);
  } catch (error) {
    console.error('Investigation error:', error);
    res.status(500).json({
      error: 'Investigation failed',
      message: error.message
    });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'LegacySense i' });
});

// Start server
app.listen(PORT, () => {
  console.log('='.repeat(60));
  console.log('LegacySense i - IBM i MSGW First Responder');
  console.log('Powered by IBM Bob');
  console.log('='.repeat(60));
  console.log(`Server running at http://localhost:${PORT}`);
  console.log(`API endpoint: http://localhost:${PORT}/api/investigate`);
  console.log('='.repeat(60));
});

// Made with Bob
