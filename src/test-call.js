import dotenv from 'dotenv';
import { VapiClient } from '@vapi-ai/server-sdk';
import { createCafeAgent } from './cafeAgent.js';

dotenv.config();

async function testCall() {
  try {
    // Validate required environment variables
    if (!process.env.VAPI_API_KEY) {
      throw new Error('VAPI_API_KEY is not set in .env file');
    }

    if (!process.env.TEST_PHONE_NUMBER) {
      throw new Error('TEST_PHONE_NUMBER is not set in .env file');
    }

    if (!process.env.VAPI_PHONE_NUMBER_ID) {
      throw new Error('VAPI_PHONE_NUMBER_ID is not set in .env file');
    }

    console.log('🚀 Starting test call...\n');

    // Initialize Vapi client
    const vapi = new VapiClient({
      token: process.env.VAPI_API_KEY,
    });

    // Create agent configuration
    const agentConfig = createCafeAgent();

    // Test call configuration
    const callConfig = {
      phoneNumberId: process.env.VAPI_PHONE_NUMBER_ID,
      customerPhoneNumber: process.env.TEST_PHONE_NUMBER,
      assistant: agentConfig,
    };

    console.log('📋 Test Call Details:');
    console.log(`   From: Vapi Phone (${process.env.VAPI_PHONE_NUMBER_ID})`);
    console.log(`   To: ${process.env.TEST_PHONE_NUMBER}`);
    console.log(`   Agent: ${agentConfig.name}`);
    console.log(`   Cafe: ${process.env.CAFE_NAME}\n`);

    // Make the call
    console.log('📞 Initiating outbound call...\n');
    const call = await vapi.calls.create(callConfig);

    console.log('✅ Call initiated successfully!\n');
    console.log('📊 Call Details:');
    console.log(`   Call ID: ${call.id}`);
    console.log(`   Status: ${call.status}`);
    console.log(`   Created: ${call.createdAt}`);
    console.log('');
    console.log('💡 Tips:');
    console.log('  - Answer the call on your phone to test the agent');
    console.log('  - Try asking for menu items, placing orders, or checking hours');
    console.log('  - Monitor call logs in your Vapi dashboard\n');

  } catch (error) {
    console.error('❌ Test call failed:\n');
    console.error(`Error: ${error.message}\n`);

    // Helpful error messages
    if (error.message.includes('VAPI_API_KEY')) {
      console.log('💡 Fix: Add VAPI_API_KEY to your .env file');
      console.log('   Get your key from: https://dashboard.vapi.ai/account/api-keys\n');
    }

    if (error.message.includes('VAPI_PHONE_NUMBER_ID')) {
      console.log('💡 Fix: Add VAPI_PHONE_NUMBER_ID to your .env file');
      console.log('   Get your phone number ID from Vapi dashboard\n');
    }

    if (error.message.includes('TEST_PHONE_NUMBER')) {
      console.log('💡 Fix: Add TEST_PHONE_NUMBER to your .env file');
      console.log('   Format: +1{country_code}{phone_number}');
      console.log('   Example: +16175556020 (US) or +442071234567 (UK)\n');
    }

    console.log('📚 Full error details:');
    console.error(error);
    process.exit(1);
  }
}

// Run the test call
testCall();
