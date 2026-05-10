import express from "express";
import {
  CreateCategory,
  DeleteCategory,
  GetAllCategories,
  GetAllMainCategories,
  GetAllSubCategories,
  GetCategoryById,
  GetSubcategoriesByParent,
  UpdateCategory,
  UpdateCategoryStatus
} from "../controller/Category/mainCategory.mjs";

import { authMiddleware } from "../Middleware/authMiddleware.mjs";
import { authorizedRole } from "../Middleware/roleMiddleware.mjs";

const router = express.Router();



// Create category (Admin only)
router.post("/", authMiddleware, authorizedRole("admin"), CreateCategory);

// Get all categories
router.get("/", GetAllCategories);

// Get main categories
router.get("/main", GetAllMainCategories);

// Get sub categories
router.get("/sub", GetAllSubCategories);

// Get category by ID
router.get("/:id", GetCategoryById);

// Get Sub category by Parent
router.get("/:id/subcategories", GetSubcategoriesByParent);



// Update category (Admin only)
router.put("/:id", authMiddleware, authorizedRole("admin"), UpdateCategory);

// Update category status (Admin only)
router.put("/:id/status", authMiddleware, authorizedRole("admin"), UpdateCategoryStatus);

// Delete category (Admin only)
router.delete("/:id", authMiddleware, authorizedRole("admin"), DeleteCategory);

export default router;
