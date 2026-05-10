import express from 'express';
import { 
  CreateOrder, 
  GetAllOrder, 
  GetOrderById, 
  GetOrdersByBuyer, 
  UpdateOrderStatus, 
  UpdatePaymentStatus,
  GetOrdersBySeller
} from '../controller/Order/order.mjs';

import { authMiddleware } from '../Middleware/authMiddleware.mjs';
import { authorizedRole } from '../Middleware/roleMiddleware.mjs';

const Router = express.Router();

// Buyer creates an order
Router.post(
  '/',
  authMiddleware,
  authorizedRole('buyer'),
  CreateOrder
);

// Admin can view all orders
Router.get(
  '/',
  authMiddleware,
  authorizedRole('admin'),
  GetAllOrder
);

// Buyer can view only his own orders
Router.get(
  '/buyer',
  authMiddleware,
  authorizedRole('buyer', 'admin'),
  GetOrdersByBuyer
);

// Admin & buyer can view single order
Router.get(
  '/:id',
  authMiddleware,
  authorizedRole('admin', 'buyer' , 'seller'),
  GetOrderById
);


// Seller can view only his own orders
Router.get(
  "/seller/:sellerId",
  authMiddleware,
  authorizedRole("seller", "admin"),
  GetOrdersBySeller
);

// Admin can update order status
Router.put(
  '/:id/status',
  authMiddleware,
  authorizedRole('admin'),
  UpdateOrderStatus
);

// Admin can update payment status
Router.put(
  '/:id/payment',
  authMiddleware,
  authorizedRole('admin'),
  UpdatePaymentStatus
);

export default Router;
