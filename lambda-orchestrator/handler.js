'use strict';

const axios = require('axios');

/**
 * Creates a standard success response for API Gateway.
 * @param {number} statusCode - The HTTP status code.
 * @param {object} body - The response body.
 * @returns {object} API Gateway response object.
 */
const createSuccessResponse = (body) => ({
  statusCode: 201, // Created
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify(body),
});

/**
 * Creates a standard error response for API Gateway.
 * @param {number} statusCode - The HTTP status code.
 * @param {string} message - The error message.
 * @param {string|null} correlationId - The correlation ID from the request.
 * @returns {object} API Gateway response object.
 */
const createErrorResponse = (statusCode, message, correlationId = null) => ({
  statusCode,
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    success: false,
    correlationId,
    message,
  }),
});


// --- Main Lambda Handler ---

module.exports.createAndConfirmOrder = async (event) => {
  let requestBody;
  try {
    requestBody = JSON.parse(event.body);
  } catch (error) {
    return createErrorResponse(400, 'Invalid JSON format in request body.');
  }

  const { customer_id, items, idempotency_key, correlation_id } = requestBody;

  if (!customer_id || !items || !Array.isArray(items) || items.length === 0 || !idempotency_key) {
    return createErrorResponse(400, 'Missing required fields: customer_id, items, and idempotency_key are mandatory.', correlation_id);
  }

  // Read configuration from environment variables
  const CUSTOMERS_API_URL = process.env.CUSTOMERS_API_BASE;
  const ORDERS_API_URL = process.env.ORDERS_API_BASE;
  const SERVICE_TOKEN = process.env.SERVICE_TOKEN;

  if (!CUSTOMERS_API_URL || !ORDERS_API_URL || !SERVICE_TOKEN) {
    console.error('Missing environment variables for API URLs or Service Token');
    return createErrorResponse(500, 'Internal server configuration error.', correlation_id);
  }

  try {
    // --- Step 1: Validate Customer ---
    console.info(`[${correlation_id}] Validating customer ${customer_id}...`);
    const customerResponse = await axios.get(`${CUSTOMERS_API_URL}/internal/customers/${customer_id}`, {
      headers: { 'Authorization': `Bearer ${SERVICE_TOKEN}` },
    });
    const customerData = customerResponse.data;
    console.info(`[${correlation_id}] Customer ${customer_id} is valid.`);

    // --- Step 2: Create Order ---
    console.info(`[${correlation_id}] Creating order for customer ${customer_id}...`);
    const createOrderResponse = await axios.post(`${ORDERS_API_URL}/orders`, {
      customer_id,
      items,
    }, {
      headers: { 'Authorization': `Bearer ${SERVICE_TOKEN}` },
    });
    const createdOrder = createOrderResponse.data;
    console.info(`[${correlation_id}] Order ${createdOrder.id} created with status ${createdOrder.status}.`);

    // --- Step 3: Confirm Order ---
    console.info(`[${correlation_id}] Confirming order ${createdOrder.id}...`);
    const confirmOrderResponse = await axios.post(`${ORDERS_API_URL}/orders/${createdOrder.id}/confirm`,
      {},
      {
        headers: {
          'X-Idempotency-Key': idempotency_key,
          'Authorization': `Bearer ${SERVICE_TOKEN}`,
        },
      }
    );

    const confirmedOrder = confirmOrderResponse.data;
    console.info(`[${correlation_id}] Order ${confirmedOrder.id} confirmed successfully.`);

    // --- Step 4: Consolidate and Respond ---
    const finalResponse = {
      success: true,
      correlationId: correlation_id || null,
      data: {
        customer: customerData,
        order: confirmedOrder,
      },
    };

    return createSuccessResponse(finalResponse);

  } catch (error) {
    console.error(`[${correlation_id}] Orchestration failed:`, error.message);

    // Handle specific errors from downstream APIs
    if (error.response) {
      console.error('Downstream API Error:', error.response.data);
      return createErrorResponse(
        error.response.status || 500,
        `Error from downstream service: ${error.response.data.message || 'Unknown error'}`,
        correlation_id
      );
    }

    // Handle generic errors
    return createErrorResponse(500, 'An unexpected error occurred during orchestration.', correlation_id);
  }
};
