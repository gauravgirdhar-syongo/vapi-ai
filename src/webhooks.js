// src/webhooks.js - Example webhook handlers for Vapi events

/**
 * Handle webhook from Vapi for call events
 */

export async function handleVapiWebhook(event) {
  console.log('📨 Webhook received:', event.type);

  switch (event.type) {
    case 'call.started':
      return handleCallStarted(event);
    case 'call.ended':
      return handleCallEnded(event);
    case 'call.error':
      return handleCallError(event);
    case 'message':
      return handleMessage(event);
    case 'speech.started':
      return handleSpeechStarted(event);
    case 'speech.ended':
      return handleSpeechEnded(event);
    default:
      console.log('Unknown event type:', event.type);
      return { status: 'ok' };
  }
}

/**
 * Call started - customer picked up
 */
async function handleCallStarted(event) {
  console.log('✅ Call started');
  console.log(`Call ID: ${event.callId}`);
  console.log(`Customer: ${event.customer?.phoneNumber}`);

  // Your code: Start recording, log call, trigger workflows
  // Example:
  // await database.calls.create({
  //   id: event.callId,
  //   status: 'active',
  //   startTime: new Date(),
  //   customerPhone: event.customer?.phoneNumber,
  // });

  return { status: 'ok' };
}

/**
 * Call ended - extract final data
 */
async function handleCallEnded(event) {
  console.log('❌ Call ended');
  console.log(`Duration: ${event.duration}s`);

  // Your code: Save call transcript, process order, send confirmation
  const {
    callId,
    duration,
    transcript,
    summary,
    customer,
    messages,
  } = event;

  // Example: Save complete call record
  // await database.calls.update(callId, {
  //   status: 'completed',
  //   endTime: new Date(),
  //   duration,
  //   transcript,
  //   summary,
  //   messages: messages,
  // });

  // Example: Send SMS confirmation
  // if (summary?.order) {
  //   await sms.send(
  //     customer.phoneNumber,
  //     `Order confirmed! Total: $${summary.order.total}`
  //   );
  // }

  return { status: 'ok' };
}

/**
 * Call error - handle failures
 */
async function handleCallError(event) {
  console.error('⚠️ Call error:', event.error);
  console.error(`Call ID: ${event.callId}`);
  console.error(`Error: ${event.error?.message}`);

  // Your code: Log error, retry, notify support
  // Example:
  // await database.errors.create({
  //   callId: event.callId,
  //   error: event.error,
  //   timestamp: new Date(),
  // });

  // Example: Send alert to support
  // await slack.sendMessage({
  //   channel: '#cafe-alerts',
  //   text: `Call ${event.callId} failed: ${event.error?.message}`,
  // });

  return { status: 'error_handled' };
}

/**
 * New message in conversation
 */
async function handleMessage(event) {
  console.log('💬 Message:', event.message?.content);
  console.log(`Role: ${event.message?.role}`); // 'user' or 'assistant'

  // Your code: Process messages, trigger actions, analytics
  // Example:
  // const { role, content } = event.message;
  // if (content.includes('order')) {
  //   // Customer mentioned order
  //   console.log('Order detected');
  // }

  return { status: 'message_processed' };
}

/**
 * Customer started speaking
 */
async function handleSpeechStarted(event) {
  console.log('🎤 Customer started speaking');
  // Your code: Maybe pause music, start transcription, etc.
  return { status: 'ok' };
}

/**
 * Customer stopped speaking
 */
async function handleSpeechEnded(event) {
  console.log('🤐 Customer stopped speaking');
  // Your code: Maybe resume music, process speech, etc.
  return { status: 'ok' };
}

/**
 * Extract order data from call transcript
 */
export function extractOrderFromTranscript(transcript) {
  // Parse transcript for order information
  const orderItems = [];
  const lines = transcript.split('\n');

  let customerName = null;
  let customerPhone = null;

  for (const line of lines) {
    // Simple pattern matching - enhance based on your needs
    if (line.includes('name') && line.includes(':')) {
      customerName = line.split(':')[1]?.trim();
    }
    if (line.includes('phone') && line.includes(':')) {
      customerPhone = line.split(':')[1]?.trim();
    }
  }

  return {
    customerName,
    customerPhone,
    items: orderItems,
    transcript,
  };
}

/**
 * Create a structured call log
 */
export function createCallLog(event) {
  return {
    id: event.callId,
    timestamp: new Date().toISOString(),
    customerPhone: event.customer?.phoneNumber,
    duration: event.duration,
    status: event.status,
    transcript: event.transcript,
    summary: event.summary,
    audioUrl: event.audioUrl,
    metadata: event.metadata,
  };
}

/**
 * Sample webhook endpoint (Express.js)
 */
export function createWebhookEndpoint() {
  // Use in your Express server:
  // app.post('/webhook', async (req, res) => {
  //   await handleVapiWebhook(req.body);
  //   res.json({ received: true });
  // });

  return {
    path: '/webhook',
    method: 'POST',
    handler: handleVapiWebhook,
  };
}

// Webhook payload examples

export const webhookExamples = {
  callStarted: {
    type: 'call.started',
    callId: 'call_abc123def456',
    timestamp: '2024-02-19T10:30:00Z',
    customer: {
      phoneNumber: '+1234567890',
      name: 'John Doe',
    },
    initiator: 'inbound',
    assistantId: 'asst_12345',
  },

  callEnded: {
    type: 'call.ended',
    callId: 'call_abc123def456',
    timestamp: '2024-02-19T10:35:00Z',
    duration: 300,
    status: 'completed',
    transcript: `Customer: Hi, can I get a large cappuccino?
Assistant: Sure! One large cappuccino. Would you like anything else?
Customer: No, that's it.
Assistant: That'll be $5.50. Your order will be ready in about 10 minutes.`,
    summary: {
      items: [{ name: 'Cappuccino', size: 'large', price: 5.5 }],
      total: 5.5,
      estimatedReadyTime: '2024-02-19T10:40:00Z',
    },
    messages: [
      { role: 'assistant', content: 'Welcome!' },
      { role: 'user', content: 'Can I get a cappuccino?' },
    ],
  },

  callError: {
    type: 'call.error',
    callId: 'call_xyz789',
    timestamp: '2024-02-19T10:40:00Z',
    error: {
      code: 'CALL_DROPPED',
      message: 'Call was dropped due to network issues',
    },
  },

  message: {
    type: 'message',
    callId: 'call_abc123def456',
    timestamp: '2024-02-19T10:32:00Z',
    message: {
      role: 'user',
      content: 'Do you have any vegan options?',
      index: 5,
    },
  },
};

export default {
  handleVapiWebhook,
  extractOrderFromTranscript,
  createCallLog,
  createWebhookEndpoint,
  webhookExamples,
};
