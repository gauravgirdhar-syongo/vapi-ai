import { cafeMenu } from './menu.js';

export function createCafeAgent() {
  return {
    name: 'Cafe AI Assistant',
    model: {
      provider: 'openai',
      model: 'gpt-3.5-turbo',
      temperature: 0.7,
    },
    voice: 'onyx-openai',
    firstMessage: `Hello! Welcome to ${process.env.CAFE_NAME || 'our cafe'}. How can I help you today? You can ask about our menu, place an order, or get information about our hours and location.`,
    endCallMessage: 'Thank you for calling! We look forward to serving you. Have a great day!',
    backgroundSound: 'office',
  };
}
