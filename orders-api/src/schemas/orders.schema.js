import { z } from 'zod';

export const createOrderSchema = z.object({
  body: z.object({
    customer_id: z.number({
        required_error: 'Customer ID is required.',
        invalid_type_error: 'Customer ID must be a number.',
      })
      .int()
      .positive('Customer ID must be a positive integer.'),

    items: z.array(
        z.object({
          product_id: z.number({
              required_error: 'Product ID is required.',
              invalid_type_error: 'Product ID must be a number.',
            })
            .int()
            .positive('Product ID must be a positive integer.'),

          qty: z.number({
              required_error: 'Quantity is required.',
              invalid_type_error: 'Quantity must be a number.',
            })
            .int()
            .positive('Quantity must be a positive integer.'),
        }),
        {
          required_error: 'Items array is required.',
          invalid_type_error: 'Items must be an array of products.',
        },
      )
      .min(1, 'Order must contain at least one item.'),
  }),
});

export const getOrdersSchema = z.object({
  query: z.object({
    status: z.enum(['CREATED', 'CONFIRMED', 'CANCELED']).optional(),
    from: z.coerce.date({ invalid_type_error: 'Invalid "from" date format.' }).optional(),
    to: z.coerce.date({ invalid_type_error: 'Invalid "to" date format.' }).optional(),
    cursor: z.string().regex(/^\d+$/, 'Cursor must be a positive integer.').optional(),
    limit: z.string().regex(/^\d+$/, 'Limit must be a positive integer.').optional(),
  }),
});

const orderIdParamsSchema = z.object({
    params: z.object({
        id: z.string().regex(/^\d+$/, 'Order ID must be a positive integer.'),
    }),
});

export const getOrderSchema = orderIdParamsSchema;
export const confirmOrderSchema = orderIdParamsSchema;
export const cancelOrderSchema = orderIdParamsSchema;
