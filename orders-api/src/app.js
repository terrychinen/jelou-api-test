import 'dotenv/config';
import express from 'express';
import swaggerUi from 'swagger-ui-express';
import swaggerJsdoc from 'swagger-jsdoc';
import swaggerOptions from './config/swagger.config.js';

import ordersRoutes from './routes/orders.route.js';
import productsRoutes from './routes/products.route.js';
import errorHandler from './middlewares/error-handler.middleware.js';

const app = express();

const swaggerSpec = swaggerJsdoc(swaggerOptions);

app.use(express.json());

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use('/products', productsRoutes);
app.use('/orders', ordersRoutes);

app.use(errorHandler);

const port = process.env.ORDERS_API_PORT || 3002;

app.listen(port, () => {
  console.info(`Orders API listening on port ${port}`);
  console.info(`API Docs available at http://localhost:${port}/api-docs`);
});
