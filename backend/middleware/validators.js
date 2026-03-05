const { body, param, query, validationResult } = require("express-validator");

/**
 * Middleware to check validation results and return errors if any.
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: "Validation failed",
      details: errors.array().map((e) => ({ field: e.path, message: e.msg })),
    });
  }
  next();
};

// --------------- Product Validators ---------------
const validateProduct = [
  body("name").trim().notEmpty().withMessage("Product name is required"),
  body("price").isFloat({ min: 0 }).withMessage("Price must be a positive number"),
  body("category_id").optional().isUUID().withMessage("Invalid category ID"),
  body("sku").optional().trim().notEmpty().withMessage("SKU cannot be empty"),
  body("stock_quantity").optional().isInt({ min: 0 }).withMessage("Stock must be a non-negative integer"),
  validate,
];

// --------------- Category Validators ---------------
const validateCategory = [
  body("name").trim().notEmpty().withMessage("Category name is required"),
  body("parent_id").optional({ nullable: true }).isUUID().withMessage("Invalid parent category ID"),
  validate,
];

// --------------- Cart Validators ---------------
const validateCartItem = [
  body("product_id").isUUID().withMessage("Valid product ID is required"),
  body("variant_id").optional({ nullable: true }).isUUID().withMessage("Invalid variant ID"),
  body("quantity").isInt({ min: 1 }).withMessage("Quantity must be at least 1"),
  validate,
];

// --------------- Order Validators ---------------
const validateOrder = [
  body("shipping_address").isObject().withMessage("Shipping address is required"),
  body("shipping_address.full_name").trim().notEmpty().withMessage("Full name is required"),
  body("shipping_address.address_line1").trim().notEmpty().withMessage("Address is required"),
  body("shipping_address.city").trim().notEmpty().withMessage("City is required"),
  body("shipping_address.postal_code").trim().notEmpty().withMessage("Postal code is required"),
  body("shipping_address.country").trim().notEmpty().withMessage("Country is required"),
  body("payment_method").trim().notEmpty().withMessage("Payment method is required"),
  validate,
];

// --------------- UUID Param Validator ---------------
const validateUUID = (paramName = "id") => [
  param(paramName).isUUID().withMessage(`Invalid ${paramName}`),
  validate,
];

// --------------- Pagination Validators ---------------
const validatePagination = [
  query("page").optional().isInt({ min: 1 }).withMessage("Page must be a positive integer"),
  query("limit").optional().isInt({ min: 1, max: 100 }).withMessage("Limit must be between 1 and 100"),
  validate,
];

module.exports = {
  validate,
  validateProduct,
  validateCategory,
  validateCartItem,
  validateOrder,
  validateUUID,
  validatePagination,
};
