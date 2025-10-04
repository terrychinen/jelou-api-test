import { z } from 'zod';

export const createCustomersSchema = z.object({
  body: z.object({
    name: z.string({
      required_error: 'Name is required',
      invalid_type_error: 'Name must be a string',
    }),
    email: z.string({
      required_error: 'Email is required',
    }).email('Invalid email format'),
    phone: z.string({
      required_error: 'Phone is required',
      invalid_type_error: 'Phone must be a string',
    }),
  }),
});

export const updateCustomerSchema = z.object({
  body: z.object({
      name: z.string({
        invalid_type_error: 'Name must be a string',
      }),
      email: z.string({
        required_error: 'Email is required',
      }).email('Invalid email format'),
      phone: z.string({
        invalid_type_error: 'Phone must be a string',
      }),
    })
    .partial()
    .refine((data) => Object.keys(data).length > 0, {
      message: 'Update body cannot be empty. At least one field must be provided.',
    }),
});
