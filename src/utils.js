// src/utils.js - Utility functions

/**
 * Calculate total price for an order
 */
export function calculateOrderTotal(items, menu) {
  return items
    .reduce((total, item) => {
      const menuItem = menu.find(
        (m) => m.name.toLowerCase() === item.name.toLowerCase()
      );
      return total + (menuItem ? menuItem.price * (item.quantity || 1) : 0);
    }, 0)
    .toFixed(2);
}

/**
 * Format currency for spoken output
 */
export function formatCurrencyForSpeech(amount) {
  const formatter = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  });
  return formatter.format(amount);
}

/**
 * Parse time string to estimate wait time
 */
export function getWaitTimeMessage(baseWaitMinutes = 15, additionalTime = 0) {
  const totalMinutes = baseWaitMinutes + additionalTime;
  if (totalMinutes < 1) return 'Ready now!';
  if (totalMinutes === 1) return 'About 1 minute';
  return `About ${totalMinutes} minutes`;
}

/**
 * Validate phone number format
 */
export function validatePhoneNumber(phoneNumber) {
  // Basic validation - adjust regex for your country
  const phoneRegex = /^[\d\-\+\s\(\)]{10,}$/;
  return phoneRegex.test(phoneNumber);
}

/**
 * Format phone number for display
 */
export function formatPhoneNumber(phoneNumber) {
  // Remove non-digits
  const digits = phoneNumber.replace(/\D/g, '');

  // Format as (XXX) XXX-XXXX
  if (digits.length === 10) {
    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
  }
  return phoneNumber;
}

/**
 * Check if cafe is open
 */
export function isCafeOpen(hoursString) {
  // Parse "9AM-10PM" format
  const [openStr, closeStr] = hoursString.split('-');
  // This is simplified - in production, use proper time library
  return true; // Simplified for POC
}

/**
 * Get breakfast/lunch/dinner menu items
 */
export function getMenuByMealType(menu, mealType) {
  const mealTypeMap = {
    breakfast: ['Breakfast', 'Pastries', 'Coffee'],
    lunch: ['Sandwiches', 'Salads', 'Lunch'],
    dinner: ['Sandwiches', 'Salads'], // Adjust based on your menu
  };

  const categories = mealTypeMap[mealType] || [];
  return menu.filter((item) => categories.includes(item.category));
}

/**
 * Get items by dietary restriction
 */
export function getMenuByDiet(menu, dietType) {
  const dietFilters = {
    vegan: (item) => item.dietaryInfo?.includes('Vegan'),
    vegetarian: (item) =>
      item.dietaryInfo?.includes('Vegetarian') ||
      item.dietaryInfo?.includes('Vegan'),
    glutenfree: (item) => item.dietaryInfo?.includes('Gluten-free'),
  };

  const filter = dietFilters[dietType];
  return filter ? menu.filter(filter) : menu;
}

/**
 * Create an order summary for confirmation
 */
export function createOrderSummary(order) {
  let summary = `Order for ${order.customer_name}:\n`;

  if (order.items && order.items.length > 0) {
    summary += '\nItems:\n';
    order.items.forEach((item) => {
      summary += `- ${item.quantity}x ${item.name}`;
      if (item.special_requests) {
        summary += ` (${item.special_requests})`;
      }
      summary += '\n';
    });
  }

  if (order.total) {
    summary += `\nTotal: $${order.total}`;
  }

  if (order.pickup_time) {
    summary += `\nPickup Time: ${order.pickup_time}`;
  }

  if (order.customer_phone) {
    summary += `\nContact: ${order.customer_phone}`;
  }

  return summary;
}

/**
 * Convert order to JSON for API
 */
export function orderToJSON(order) {
  return {
    customerId: order.customer_id || null,
    customerName: order.customer_name,
    customerPhone: order.customer_phone,
    customerEmail: order.customer_email || null,
    items: order.items || [],
    notes: order.notes || '',
    pickupTime: order.pickup_time || 'ASAP',
    total: order.total || 0,
    status: 'pending',
    createdAt: new Date().toISOString(),
  };
}

/**
 * Simulate menu search with scoring
 */
export function searchMenu(menu, query) {
  if (!query || query.length < 2) return [];

  const queryLower = query.toLowerCase();
  const scored = menu.map((item) => {
    let score = 0;

    // Exact match in name
    if (item.name.toLowerCase() === queryLower) score += 100;
    // Name contains
    else if (item.name.toLowerCase().includes(queryLower)) score += 50;
    // Category match
    else if (item.category.toLowerCase().includes(queryLower)) score += 30;
    // Description match
    else if (item.description.toLowerCase().includes(queryLower)) score += 20;

    return { ...item, score };
  });

  return scored
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);
}

/**
 * Generate order ID
 */
export function generateOrderId() {
  const timestamp = Date.now().toString(36);
  const randomPart = Math.random().toString(36).substr(2, 5);
  return `ORD-${timestamp}-${randomPart}`.toUpperCase();
}

/**
 * Get current hour in 12-hour format
 */
export function getCurrentTimeFormatted() {
  return new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(new Date());
}

/**
 * Log conversation event (for debugging/analytics)
 */
export function logEvent(eventType, data) {
  console.log(
    `[${new Date().toISOString()}] ${eventType}:`,
    JSON.stringify(data, null, 2)
  );

  // In production, send to analytics service
  // analytics.track(eventType, data);
}

/**
 * Retry async function with exponential backoff
 */
export async function retryWithBackoff(fn, maxAttempts = 3, delay = 1000) {
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (error) {
      if (attempt === maxAttempts) throw error;
      const waitTime = delay * Math.pow(2, attempt - 1);
      console.log(
        `Attempt ${attempt} failed. Retrying in ${waitTime}ms...`
      );
      await new Promise((resolve) => setTimeout(resolve, waitTime));
    }
  }
}

/**
 * Sanitize user input for safety
 */
export function sanitizeInput(input) {
  if (typeof input !== 'string') return '';
  return input
    .trim()
    .replace(/[<>\"']/g, '') // Remove HTML special chars
    .slice(0, 500); // Limit length
}

/**
 * Check if time slot is available
 */
export function isTimeSlotAvailable(requestedTime, bookedSlots = []) {
  // Simplified check - implement actual availability logic
  return !bookedSlots.some((slot) => slot === requestedTime);
}

export default {
  calculateOrderTotal,
  formatCurrencyForSpeech,
  getWaitTimeMessage,
  validatePhoneNumber,
  formatPhoneNumber,
  isCafeOpen,
  getMenuByMealType,
  getMenuByDiet,
  createOrderSummary,
  orderToJSON,
  searchMenu,
  generateOrderId,
  getCurrentTimeFormatted,
  logEvent,
  retryWithBackoff,
  sanitizeInput,
  isTimeSlotAvailable,
};
