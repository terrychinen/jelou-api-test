import 'dotenv/config';
import express from 'express';
import swaggerUi from 'swagger-ui-express';
import swaggerJsdoc from 'swagger-jsdoc';
import swaggerOptions from './config/swagger.config.js';
import customersRoutes from './routes/customers.routes.js';
import internalRoutes from './routes/internal.routes.js';
import errorHandler from './middlewares/error-handler.middleware.js';
import notFoundHandler from './middlewares/not-found-handler.middleware.js';

const app = express();

const port = process.env.CUSTOMERS_API_PORT || 3001;

const swaggerSpec = swaggerJsdoc(swaggerOptions);

app.use(express.json());
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use('/customers', customersRoutes);
app.use('/internal', internalRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

app.listen(port, () => {
  console.info(`Customers API listening on port ${port}`);
  console.info(`API Docs available at http://localhost:${port}/api-docs`);
});
