// Alternative: Express.js server integration
// Save as src/server.js to run with: node src/server.js

import express from 'express';
import { VapiClient } from '@vapi-ai/server-sdk';
import dotenv from 'dotenv';
import { createCafeAgent } from './cafeAgent.js';

dotenv.config();

const app = express();
app.use(express.json());

const vapi = new VapiClient({ token: process.env.VAPI_API_KEY });

// In-memory order storage (use database in production)
const orders = [];

// Initialize agent
const agentConfig = createCafeAgent();

/**
 * POST /api/orders
 * Create a new phone order
 */
app.post('/api/orders', async (req, res) => {
  try {
    const { customerPhone, customerName, preferredTime } = req.body;

    if (!customerPhone || !customerName) {
      return res.status(400).json({
        error: 'Missing required fields: customerPhone, customerName',
      });
    }

    // Create voice call
    const call = await vapi.calls.create({
      assistantOverrides: agentConfig,
      phoneNumberId: process.env.VAPI_PHONE_NUMBER_ID,
      customerPhoneNumber: customerPhone,
      metadata: {
        customerName,
        orderId: `ORD-${Date.now()}`,
        preferredTime,
      },
    });

    // Store order reference
    orders.push({
      id: call.id,
      customerName,
      customerPhone,
      createdAt: new Date(),
      status: 'initiated',
    });

    res.json({
      success: true,
      callId: call.id,
      message: `Initiating call to ${customerName}...`,
    });
  } catch (error) {
    console.error('Error creating order:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /api/orders
 * Get all orders
 */
app.get('/api/orders', (req, res) => {
  res.json({
    total: orders.length,
    orders: orders.sort((a, b) => b.createdAt - a.createdAt),
  });
});

/**
 * GET /api/orders/:id
 * Get specific order
 */
app.get('/api/orders/:id', (req, res) => {
  const order = orders.find((o) => o.id === req.params.id);
  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }
  res.json(order);
});

/**
 * POST /api/webhook
 * Webhook for Vapi to send call events
 */
app.post('/api/webhook', (req, res) => {
  const { event, callId, data } = req.body;

  console.log(`📱 Webhook Event: ${event}`);
  console.log(`Call ID: ${callId}`);

  // Find and update order
  const order = orders.find((o) => o.id === callId);
  if (order) {
    switch (event) {
      case 'call.started':
        order.status = 'in-progress';
        console.log('✅ Call started');
        break;
      case 'call.ended':
        order.status = 'completed';
        console.log('✅ Call ended');
        break;
      case 'call.error':
        order.status = 'failed';
        console.log('❌ Call error:', data?.error);
        break;
    }
  }

  res.json({ received: true });
});

/**
 * GET /api/menu
 * Get cafe menu
 */
app.get('/api/menu', async (req, res) => {
  const { cafeMenu } = await import('./menu.js');
  res.json(cafeMenu);
});

/**
 * GET /api/menu/search
 * Search menu items
 */
app.get('/api/menu/search', async (req, res) => {
  const { query } = req.query;
  const { cafeMenu } = await import('./menu.js');

  if (!query) {
    return res.status(400).json({ error: 'Query parameter required' });
  }

  const results = cafeMenu.filter(
    (item) =>
      item.name.toLowerCase().includes(query.toLowerCase()) ||
      item.category.toLowerCase().includes(query.toLowerCase()) ||
      item.description.toLowerCase().includes(query.toLowerCase())
  );

  res.json({ query, results, count: results.length });
});

/**
 * GET /api/health
 * Health check
 */
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    cafeName: process.env.CAFE_NAME,
    ordersInSystem: orders.length,
    timestamp: new Date().toISOString(),
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({
    error: 'Internal Server Error',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined,
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`
    🎤 Cafe Voice Agent API Server
    ☕ ${process.env.CAFE_NAME || 'Cafe'}
    
    Server running on http://localhost:${PORT}
    
    Available endpoints:
    POST   /api/orders          - Create a new order call
    GET    /api/orders          - Get all orders
    GET    /api/orders/:id      - Get specific order
    GET    /api/menu            - Get full menu
    GET    /api/menu/search     - Search menu items
    POST   /api/webhook         - Vapi webhook receiver
    GET    /api/health          - Health check
  `);
});
