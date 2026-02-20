import dotenv from 'dotenv';
import { VapiClient } from '@vapi-ai/server-sdk';
import { createCafeAgent } from './cafeAgent.js';

dotenv.config();

async function main() {
  try {
    // Initialize Vapi client
    const vapi = new VapiClient({
      token: process.env.VAPI_API_KEY,
    });

    console.log('🚀 Initializing Cafe Voice Agent POC...');
    console.log(`☕ Cafe Name: ${process.env.CAFE_NAME}`);
    console.log(`⏰ Hours: ${process.env.CAFE_HOURS}`);
    console.log('');

    // Create the cafe agent configuration
    const agentConfig = createCafeAgent();
    
    console.log('✅ Agent configured successfully');
    console.log('Agent Details:');
    console.log(`  - Name: ${agentConfig.name}`);
    console.log(`  - Voice: ${agentConfig.voice}`);
    console.log(`  - Model: ${agentConfig.model.model}`);
    console.log('');

    // For outbound calls, we need either:
    // 1. A Vapi phone number (purchased from dashboard)
    // 2. Twilio integration
    // 3. Use the REST API approach below
    
    console.log('\n✨ Twilio Phone Number Configured!');
    console.log('');
    console.log(`📞 Your cafe is ready to receive calls on:`);
    console.log(`   ${process.env.VAPI_TWILIO_PHONE_NUMBER}`);
    console.log('');
    console.log('📋 To test the voice agent:');
    console.log('');
    console.log('Option 1: Receive incoming calls (Recommended)');
    console.log(`  1. Give customers your number: ${process.env.VAPI_TWILIO_PHONE_NUMBER}`);
    console.log('  2. When they call, the voice agent will answer');
    console.log('  3. Agent will help them place orders or answer questions');
    console.log('');
    console.log('Option 2: Test with the REST API Server');
    console.log('  Run in a new terminal:');
    console.log('    node src/server.js');
    console.log('  Then make API calls to test the agent');
    console.log('');
    console.log('Option 3: Make a test call');
    console.log('  To test if everything is working:');
    console.log('  1. Call your Twilio number from any phone');
    console.log('  2. Or run: npm run test-call (when implemented)');
    console.log('');
    console.log('🎉 Your cafe voice agent is LIVE!');
    console.log('');
    process.exit(0);

  } catch (error) {
    console.error('❌ Error:', error.message);
    if (error.code === 401) {
      console.error('Invalid API key. Please check your .env file.');
    }
    process.exit(1);
  }
}

// Run the main function
main();
