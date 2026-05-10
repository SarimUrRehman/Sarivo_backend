import express from 'express';
import { 
  createBrand,
  DeleteBrand,
  GetAllBrand,
  GetBrandById,
  ProdByBrand,
  UpdateBrand,
  UpdateStatus 
} from '../controller/Brand/brand.mjs';

import { authMiddleware } from '../Middleware/authMiddleware.mjs';
import { authorizedRole } from '../Middleware/roleMiddleware.mjs';

const Router = express.Router();

// Create brand (admin only)
Router.post(
  '/',
  authMiddleware,
  authorizedRole('admin'),
  createBrand
);

// Get all brands (public)
Router.get(
  '/',
  GetAllBrand
);

// Get brand by ID (public)
Router.get(
  '/:id',
  GetBrandById
);

// Get products by brand (public)
Router.get(
  '/:brandId/products',
  ProdByBrand
);

// Update brand info (admin only)
Router.put(
  '/:id',
  authMiddleware,
  authorizedRole('admin'),
  UpdateBrand
);

// Update brand status (admin only)
Router.put(
  '/:id/status',
  authMiddleware,
  authorizedRole('admin'),
  UpdateStatus
);

// Delete brand (admin only)
Router.delete(
  '/:id',
  authMiddleware,
  authorizedRole('admin'),
  DeleteBrand
);

export default Router;
