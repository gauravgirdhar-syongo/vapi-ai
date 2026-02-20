// src/config.js - Configuration utilities

export const voiceOptions = {
  Onyx: 'Deep, male voice - good for formal tone',
  Sky: 'Female voice - warm and friendly',
  Nova: 'Female voice - energetic and upbeat',
  Shimmer: 'Female voice - soft and welcoming',
};

export const modelOptions = {
  'gpt-3.5-turbo': 'Fast, good for most tasks',
  'gpt-4': 'Most capable, better understanding',
  'gpt-4-turbo': 'Balanced speed and capability',
};

export const backgroundSounds = {
  office: 'Light office environment',
  coffee_shop: 'Cafe ambiance',
  retail: 'Retail store background',
  silence: 'No background sound',
};

/**
 * Cafe configuration presets
 */
export const cafePresets = {
  pizzeria: {
    cafeName: 'Tony\'s Pizzeria',
    hours: '11AM-11PM',
    phone: '(555) 123-4567',
    firstMessage:
      'Welcome to Tony\'s Pizzeria! Whether you want to order a pizza or check our menu, I\'m here to help!',
    personality: 'Casual and friendly, Italian restaurant vibe',
  },
  bakery: {
    cafeName: 'Sweet Treats Bakery',
    hours: '7AM-7PM',
    phone: '(555) 987-6543',
    firstMessage:
      'Hello! Welcome to Sweet Treats Bakery. Fresh pastries and bread baked daily. What can I get for you?',
    personality: 'Warm and welcoming, professional bakery',
  },
  bubble_tea: {
    cafeName: 'Bubble Dreams Tea',
    hours: '10AM-10PM',
    phone: '(555) 555-5555',
    firstMessage:
      'Hey there! Welcome to Bubble Dreams Tea. Let me help you find the perfect drink!',
    personality: 'Young, trendy, casual',
  },
  fine_dining: {
    cafeName: 'Elegant Bistro',
    hours: '5PM-11PM',
    phone: '(555) 777-8888',
    firstMessage:
      'Good evening. Welcome to Elegant Bistro. I\'d be delighted to assist with your reservation or dining inquiry.',
    personality: 'Sophisticated, upscale, professional',
  },
};

/**
 * Scenario configurations for different use cases
 */
export const scenarios = {
  // Simple ordering
  ordering: {
    focus: 'Quick order taking',
    tools: ['search_menu', 'place_order', 'get_item_details'],
    systemPrompt:
      'You are focused on taking orders quickly and efficiently. Be concise.',
  },

  // Customer support
  support: {
    focus: 'Help with cafe information and questions',
    tools: ['get_cafe_info', 'get_item_details', 'search_menu'],
    systemPrompt:
      'You are a helpful customer service representative. Answer questions patiently.',
  },

  // Reservations
  reservation: {
    focus: 'Table reservations',
    tools: ['make_reservation', 'get_cafe_info', 'check_availability'],
    systemPrompt:
      'You specialize in helping customers make reservations. Get name, party size, and preferred time.',
  },

  // Full service
  fullService: {
    focus: 'Complete cafe operations',
    tools: [
      'search_menu',
      'place_order',
      'get_item_details',
      'get_cafe_info',
      'get_wait_time',
    ],
    systemPrompt:
      'You are a full-service cafe assistant. Help with ordering, questions, and cafe information.',
  },
};

/**
 * Call configuration templates
 */
export const callTemplates = {
  // Quick callback for existing customers
  quickCallback: {
    firstMessage:
      'Hi {CUSTOMER_NAME}! We have your recent order. Are you ready to place another?',
    duration: 10,
    mode: 'brief',
  },

  // New customer outreach
  newCustomer: {
    firstMessage:
      'Hello! I\'m calling from {CAFE_NAME}. Do you have a moment to hear about our special offers?',
    duration: 15,
    mode: 'informational',
  },

  // Support/Resolution
  support: {
    firstMessage:
      'Hi {CUSTOMER_NAME}, thanks for reaching out. How can I help resolve this?',
    duration: 20,
    mode: 'detailed',
  },
};

/**
 * Get configuration for a specific cafe
 */
export function getCafeConfig(presetName) {
  const basePreset = cafePresets[presetName] || cafePresets.pizzeria;
  return {
    name: basePreset.cafeName,
    hours: basePreset.hours,
    phone: basePreset.phone,
    firstMessage: basePreset.firstMessage,
    personality: basePreset.personality,
  };
}

/**
 * Build system prompt with personality
 */
export function buildSystemPrompt(baseName, personality, additionalInstructions = '') {
  return `You are a voice assistant for ${baseName}. Your personality is: ${personality}.

${additionalInstructions}

Always be helpful, warm, and professional. Keep responses concise for voice interaction (max 2-3 sentences).`;
}

/**
 * Call quality simulation for testing
 */
export const testScenarios = {
  happyPath: {
    description: 'Customer calls and places an order successfully',
    expectedDuration: '3-4 minutes',
    script: [
      'Customer calls',
      'Agent greets warmly',
      'Customer browses menu',
      'Customer places order',
      'Agent confirms order',
      'Call ends',
    ],
  },

  inquiryScenario: {
    description: 'Customer just wants to ask questions',
    expectedDuration: '2-3 minutes',
    script: [
      'Customer calls',
      'Agent greets',
      'Customer asks about menu/hours',
      'Agent provides information',
      'Call ends',
    ],
  },

  complexOrder: {
    description: 'Customer places a large/complex order',
    expectedDuration: '5-7 minutes',
    script: [
      'Customer calls',
      'Agent greets',
      'Customer orders multiple items',
      'Agent clarifies special requests',
      'Customer asks about wait time',
      'Agent confirms order',
      'Call ends',
    ],
  },
};

export default {
  voiceOptions,
  modelOptions,
  backgroundSounds,
  cafePresets,
  scenarios,
  callTemplates,
  getCafeConfig,
  buildSystemPrompt,
  testScenarios,
};
