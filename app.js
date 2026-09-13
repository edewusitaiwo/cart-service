import express from 'express';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import morgan from 'morgan';
import compression from 'compression';

import cartRouter from './routes.js';
import globalErrorHandler from './errorController.js';

const app = express();
app.use(express.json());
app.use(helmet());
app.use(morgan('dev'));
app.use(compression());

app.use(express.json());

app.use('/api/v1/carts', cartRouter);

// const limiter = rateLimit({
//   windowMs: 15 * 60 * 1000,
//   max: 100,
// });
// app.use(limiter);
app.use(globalErrorHandler);

app.get('/', (req, res) => {
  res.json({
    message: 'Cart Service is running',
  });
});

export default app;
