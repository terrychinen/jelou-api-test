import { z } from 'zod';

export const createProductSchema = z.object({
  body: z.object({
    sku: z.string({
        required_error: 'SKU is required.',
        invalid_type_error: 'SKU must be a string.',
      })
      .min(1, 'SKU cannot be empty.')
      .max(100, 'SKU cannot exceed 100 characters.')
      .trim(),

    name: z.string({
        required_error: 'Product name is required.',
        invalid_type_error: 'Name must be a string.',
      })
      .min(3, 'Name must be at least 3 characters long.')
      .max(255, 'Name cannot exceed 255 characters.')
      .trim(),

    price_cents: z.number({
        required_error: 'Price in cents is required.',
        invalid_type_error: 'Price must be a number.',
      })
      .int('Price must be an integer.')
      .positive('Price must be a positive number greater than zero.'),

    stock: z.number({
        required_error: 'Stock is required.',
        invalid_type_error: 'Stock must be a number.',
      })
      .int('Stock must be an integer.')
      .nonnegative('Stock cannot be a negative number.'),
  }),
});

export const updateProductSchema = z.object({
  body: createProductSchema.shape.body.partial(),

  params: z.object({
    id: z.string().regex(/^\d+$/, 'Product ID must be a positive integer.'),
  }),
});

export const getProductSchema = z.object({
  params: z.object({
    id: z.string().regex(/^\d+$/, 'Product ID must be a positive integer.'),
  }),
});
