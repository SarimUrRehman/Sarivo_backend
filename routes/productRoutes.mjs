import express from 'express';
import { 
  InsertProduct, 
  DeleteProd, 
  GetProduct, 
  GetProductById, 
  UpdateProduct,
  GetProductsByCategories,
  GetProductBySubCategoryId,
  GiveProductRating
  
} from '../controller/Product/product.mjs';

import { GetProdBySeller } from '../controller/Product/product.mjs';

import { authMiddleware } from '../Middleware/authMiddleware.mjs';
import { authorizedRole } from '../Middleware/roleMiddleware.mjs';

const Router = express.Router();

// Create a product (seller or admin)
Router.post(
  '/',
  authMiddleware,
  authorizedRole('seller', 'admin'),
  InsertProduct
);

// Get all products (public)
Router.get('/', GetProduct);


Router.get(
  '/getProductBySeller',
  authMiddleware,
  authorizedRole('seller', 'admin'),
  GetProdBySeller
);

// Get product by ID (public)
Router.get('/by-categories',  GetProductsByCategories);

Router.get('/by-subcategory/:id', GetProductBySubCategoryId);

// Get product by ID (public)
Router.get('/:id', GetProductById);

// Update product (seller or admin)
Router.put(
  '/:id',
  authMiddleware,
  authorizedRole('seller', 'admin'),
  UpdateProduct
);

// Delete product (admin only or seller who owns it)
Router.delete(
  '/:id',
  authMiddleware,
  authorizedRole('seller', 'admin'),
  DeleteProd
);
Router.post("/:id/rate", authMiddleware, authorizedRole('buyer'), GiveProductRating);

// 👇 Add this line here
console.log("✅ Product routes loaded");

export default Router;
