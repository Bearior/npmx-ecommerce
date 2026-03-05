const swaggerJsdoc = require("swagger-jsdoc");

const options = {
  definition: {
    openapi: "3.0.3",
    info: {
      title: "NPMX Ecommerce API",
      version: "1.0.0",
      description:
        "RESTful API for NPMX Ecommerce platform — Express + Supabase. Provides endpoints for authentication, products, categories, cart, orders, search, admin management, and analytics.",
      contact: { name: "NPMX Team" },
    },
    servers: [
      { url: "http://localhost:4000", description: "Development" },
    ],
    components: {
      securitySchemes: {
        BearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
          description: "Supabase access token obtained from /api/auth/login",
        },
      },
      schemas: {
        // ─── Error ───
        Error: {
          type: "object",
          properties: {
            error: { type: "string", example: "Something went wrong" },
          },
        },
        ValidationError: {
          type: "object",
          properties: {
            error: { type: "string", example: "Validation failed" },
            details: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  field: { type: "string" },
                  message: { type: "string" },
                },
              },
            },
          },
        },
        // ─── Pagination ───
        Pagination: {
          type: "object",
          properties: {
            page: { type: "integer", example: 1 },
            limit: { type: "integer", example: 20 },
            total: { type: "integer", example: 100 },
            totalPages: { type: "integer", example: 5 },
          },
        },
        // ─── Auth / User ───
        Session: {
          type: "object",
          properties: {
            access_token: { type: "string" },
            refresh_token: { type: "string" },
            expires_at: { type: "integer" },
          },
        },
        UserProfile: {
          type: "object",
          properties: {
            id: { type: "string", format: "uuid" },
            email: { type: "string", format: "email" },
            full_name: { type: "string" },
            role: { type: "string", enum: ["customer", "admin"] },
            avatar_url: { type: "string", nullable: true },
            phone: { type: "string", nullable: true },
            created_at: { type: "string", format: "date-time" },
            updated_at: { type: "string", format: "date-time" },
          },
        },
        // ─── Product ───
        ProductImage: {
          type: "object",
          properties: {
            id: { type: "string", format: "uuid" },
            url: { type: "string" },
            alt_text: { type: "string" },
            is_primary: { type: "boolean" },
            sort_order: { type: "integer" },
          },
        },
        ProductVariant: {
          type: "object",
          properties: {
            id: { type: "string", format: "uuid" },
            name: { type: "string" },
            sku: { type: "string" },
            price_modifier: { type: "number" },
            stock_quantity: { type: "integer" },
            attributes: { type: "object" },
            is_active: { type: "boolean" },
          },
        },
        Product: {
          type: "object",
          properties: {
            id: { type: "string", format: "uuid" },
            name: { type: "string", example: "Wireless Headphones" },
            slug: { type: "string", example: "wireless-headphones" },
            description: { type: "string" },
            short_description: { type: "string" },
            sku: { type: "string" },
            price: { type: "number", example: 2990 },
            discount_price: { type: "number", nullable: true },
            cost_price: { type: "number", nullable: true },
            stock_quantity: { type: "integer", example: 50 },
            low_stock_threshold: { type: "integer", example: 5 },
            category_id: { type: "string", format: "uuid", nullable: true },
            brand: { type: "string", nullable: true },
            tags: { type: "array", items: { type: "string" } },
            is_active: { type: "boolean" },
            is_featured: { type: "boolean" },
            weight: { type: "number", nullable: true },
            dimensions: { type: "object", nullable: true },
            metadata: { type: "object" },
            created_at: { type: "string", format: "date-time" },
            updated_at: { type: "string", format: "date-time" },
            category: { $ref: "#/components/schemas/CategoryRef" },
            images: { type: "array", items: { $ref: "#/components/schemas/ProductImage" } },
            variants: { type: "array", items: { $ref: "#/components/schemas/ProductVariant" } },
          },
        },
        ProductListItem: {
          type: "object",
          description: "Product in list view (includes category & images joins)",
          properties: {
            id: { type: "string", format: "uuid" },
            name: { type: "string" },
            slug: { type: "string" },
            price: { type: "number" },
            discount_price: { type: "number", nullable: true },
            stock_quantity: { type: "integer" },
            is_active: { type: "boolean" },
            is_featured: { type: "boolean" },
            brand: { type: "string", nullable: true },
            tags: { type: "array", items: { type: "string" } },
            created_at: { type: "string", format: "date-time" },
            category: { $ref: "#/components/schemas/CategoryRef" },
            images: { type: "array", items: { $ref: "#/components/schemas/ProductImage" } },
          },
        },
        // ─── Category ───
        CategoryRef: {
          type: "object",
          properties: {
            id: { type: "string", format: "uuid" },
            name: { type: "string" },
            slug: { type: "string" },
          },
        },
        Category: {
          type: "object",
          properties: {
            id: { type: "string", format: "uuid" },
            name: { type: "string", example: "Electronics" },
            slug: { type: "string", example: "electronics" },
            description: { type: "string", nullable: true },
            image_url: { type: "string", nullable: true },
            parent_id: { type: "string", format: "uuid", nullable: true },
            sort_order: { type: "integer" },
            is_active: { type: "boolean" },
            created_at: { type: "string", format: "date-time" },
          },
        },
        CategoryTree: {
          allOf: [
            { $ref: "#/components/schemas/Category" },
            {
              type: "object",
              properties: {
                subcategories: {
                  type: "array",
                  items: { $ref: "#/components/schemas/Category" },
                },
              },
            },
          ],
        },
        // ─── Cart ───
        CartItem: {
          type: "object",
          properties: {
            id: { type: "string", format: "uuid" },
            user_id: { type: "string", format: "uuid" },
            product_id: { type: "string", format: "uuid" },
            variant_id: { type: "string", format: "uuid", nullable: true },
            quantity: { type: "integer" },
            unit_price: { type: "number" },
            total_price: { type: "number" },
            product: { $ref: "#/components/schemas/ProductListItem" },
            variant: { $ref: "#/components/schemas/ProductVariant" },
            created_at: { type: "string", format: "date-time" },
          },
        },
        CartSummary: {
          type: "object",
          properties: {
            item_count: { type: "integer" },
            subtotal: { type: "number" },
            shipping: { type: "number" },
            total: { type: "number" },
          },
        },
        // ─── Order ───
        ShippingAddress: {
          type: "object",
          required: ["full_name", "address_line1", "city", "postal_code", "country"],
          properties: {
            full_name: { type: "string" },
            address_line1: { type: "string" },
            address_line2: { type: "string" },
            city: { type: "string" },
            state: { type: "string" },
            postal_code: { type: "string" },
            country: { type: "string" },
            phone: { type: "string" },
          },
        },
        OrderItem: {
          type: "object",
          properties: {
            id: { type: "string", format: "uuid" },
            order_id: { type: "string", format: "uuid" },
            product_id: { type: "string", format: "uuid" },
            variant_id: { type: "string", format: "uuid", nullable: true },
            product_name: { type: "string" },
            product_sku: { type: "string" },
            quantity: { type: "integer" },
            unit_price: { type: "number" },
            total_price: { type: "number" },
          },
        },
        Order: {
          type: "object",
          properties: {
            id: { type: "string", format: "uuid" },
            order_number: { type: "string", example: "NPMX-20240101-1234" },
            user_id: { type: "string", format: "uuid" },
            status: {
              type: "string",
              enum: ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled", "refunded"],
            },
            subtotal: { type: "number" },
            discount_amount: { type: "number" },
            shipping_cost: { type: "number" },
            tax_amount: { type: "number" },
            total: { type: "number" },
            shipping_address: { $ref: "#/components/schemas/ShippingAddress" },
            billing_address: { $ref: "#/components/schemas/ShippingAddress" },
            payment_method: { type: "string" },
            payment_status: { type: "string", enum: ["pending", "paid", "failed", "refunded"] },
            notes: { type: "string", nullable: true },
            created_at: { type: "string", format: "date-time" },
            updated_at: { type: "string", format: "date-time" },
            items: { type: "array", items: { $ref: "#/components/schemas/OrderItem" } },
          },
        },
        // ─── Review ───
        Review: {
          type: "object",
          properties: {
            id: { type: "string", format: "uuid" },
            product_id: { type: "string", format: "uuid" },
            user_id: { type: "string", format: "uuid" },
            rating: { type: "integer", minimum: 1, maximum: 5 },
            comment: { type: "string" },
            created_at: { type: "string", format: "date-time" },
            user: {
              type: "object",
              nullable: true,
              properties: {
                id: { type: "string", format: "uuid" },
                full_name: { type: "string" },
                avatar_url: { type: "string" },
              },
            },
          },
        },
        // ─── Analytics ───
        DashboardStats: {
          type: "object",
          properties: {
            totalRevenue: { type: "number" },
            totalOrders: { type: "integer" },
            totalCustomers: { type: "integer" },
            totalProducts: { type: "integer" },
            pendingOrders: { type: "integer" },
            lowStockProducts: { type: "integer" },
          },
        },
        LowStockItem: {
          type: "object",
          properties: {
            id: { type: "string", format: "uuid" },
            name: { type: "string" },
            stock_quantity: { type: "integer" },
            low_stock_threshold: { type: "integer" },
          },
        },
        RevenueDataPoint: {
          type: "object",
          properties: {
            date: { type: "string", format: "date", example: "2024-01-15" },
            revenue: { type: "number" },
          },
        },
        TopProduct: {
          type: "object",
          properties: {
            product_id: { type: "string", format: "uuid" },
            product_name: { type: "string" },
            total_quantity: { type: "integer" },
            total_revenue: { type: "number" },
          },
        },
        OrdersByStatusItem: {
          type: "object",
          properties: {
            status: { type: "string" },
            count: { type: "integer" },
          },
        },
      },
    },
    tags: [
      { name: "Health", description: "Service health check" },
      { name: "Auth", description: "Authentication & user account management" },
      { name: "Products", description: "Public product browsing" },
      { name: "Categories", description: "Public category browsing" },
      { name: "Cart", description: "Shopping cart operations (authenticated)" },
      { name: "Orders", description: "Customer order operations (authenticated)" },
      { name: "Search", description: "Product search & suggestions" },
      { name: "Admin - Products", description: "Admin product management" },
      { name: "Admin - Categories", description: "Admin category management" },
      { name: "Admin - Orders", description: "Admin order management" },
      { name: "Admin - Users", description: "Admin user management" },
      { name: "Analytics", description: "Admin dashboard analytics" },
    ],
    paths: {
      // ══════════════════════════════════════════
      //  HEALTH
      // ══════════════════════════════════════════
      "/health": {
        get: {
          tags: ["Health"],
          summary: "Health check",
          responses: {
            200: {
              description: "Service is running",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      status: { type: "string", example: "ok" },
                      timestamp: { type: "string", format: "date-time" },
                    },
                  },
                },
              },
            },
          },
        },
      },

      // ══════════════════════════════════════════
      //  AUTH
      // ══════════════════════════════════════════
      "/api/auth/register": {
        post: {
          tags: ["Auth"],
          summary: "Register a new user",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["email", "password"],
                  properties: {
                    email: { type: "string", format: "email", example: "user@example.com" },
                    password: { type: "string", minLength: 6, example: "password123" },
                    full_name: { type: "string", example: "John Doe" },
                  },
                },
              },
            },
          },
          responses: {
            201: {
              description: "Registration successful",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      message: { type: "string" },
                      session: { $ref: "#/components/schemas/Session" },
                      user: { $ref: "#/components/schemas/UserProfile" },
                    },
                  },
                },
              },
            },
            400: { description: "Invalid input or email already exists", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
          },
        },
      },
      "/api/auth/login": {
        post: {
          tags: ["Auth"],
          summary: "Login with email & password",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["email", "password"],
                  properties: {
                    email: { type: "string", format: "email" },
                    password: { type: "string" },
                  },
                },
              },
            },
          },
          responses: {
            200: {
              description: "Login successful",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      message: { type: "string" },
                      session: { $ref: "#/components/schemas/Session" },
                      user: { $ref: "#/components/schemas/UserProfile" },
                    },
                  },
                },
              },
            },
            401: { description: "Invalid credentials", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
          },
        },
      },
      "/api/auth/logout": {
        post: {
          tags: ["Auth"],
          summary: "Logout current session",
          responses: {
            200: {
              description: "Logged out",
              content: { "application/json": { schema: { type: "object", properties: { message: { type: "string" } } } } },
            },
          },
        },
      },
      "/api/auth/forgot-password": {
        post: {
          tags: ["Auth"],
          summary: "Request password reset email",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["email"],
                  properties: { email: { type: "string", format: "email" } },
                },
              },
            },
          },
          responses: {
            200: { description: "Reset email sent", content: { "application/json": { schema: { type: "object", properties: { message: { type: "string" } } } } } },
            400: { description: "Invalid email", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
          },
        },
      },
      "/api/auth/reset-password": {
        post: {
          tags: ["Auth"],
          summary: "Reset password with token",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["access_token", "new_password"],
                  properties: {
                    access_token: { type: "string" },
                    new_password: { type: "string", minLength: 6 },
                  },
                },
              },
            },
          },
          responses: {
            200: { description: "Password updated", content: { "application/json": { schema: { type: "object", properties: { message: { type: "string" } } } } } },
            400: { description: "Invalid token or password", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
          },
        },
      },
      "/api/auth/profile": {
        get: {
          tags: ["Auth"],
          summary: "Get current user profile",
          security: [{ BearerAuth: [] }],
          responses: {
            200: {
              description: "User profile",
              content: { "application/json": { schema: { type: "object", properties: { profile: { $ref: "#/components/schemas/UserProfile" } } } } },
            },
            401: { description: "Not authenticated", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
          },
        },
        put: {
          tags: ["Auth"],
          summary: "Update current user profile",
          security: [{ BearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    full_name: { type: "string" },
                    phone: { type: "string" },
                    avatar_url: { type: "string" },
                  },
                },
              },
            },
          },
          responses: {
            200: {
              description: "Profile updated",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      message: { type: "string" },
                      profile: { $ref: "#/components/schemas/UserProfile" },
                    },
                  },
                },
              },
            },
            401: { description: "Not authenticated", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
          },
        },
      },
      "/api/auth/change-password": {
        put: {
          tags: ["Auth"],
          summary: "Change password",
          security: [{ BearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["new_password"],
                  properties: { new_password: { type: "string", minLength: 6 } },
                },
              },
            },
          },
          responses: {
            200: { description: "Password changed", content: { "application/json": { schema: { type: "object", properties: { message: { type: "string" } } } } } },
            400: { description: "Invalid password", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
            401: { description: "Not authenticated", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
          },
        },
      },

      // ══════════════════════════════════════════
      //  PRODUCTS
      // ══════════════════════════════════════════
      "/api/products": {
        get: {
          tags: ["Products"],
          summary: "List products with filtering, sorting & pagination",
          parameters: [
            { name: "page", in: "query", schema: { type: "integer", default: 1 } },
            { name: "limit", in: "query", schema: { type: "integer", default: 20, maximum: 100 } },
            { name: "category", in: "query", description: "Filter by category slug", schema: { type: "string" } },
            { name: "min_price", in: "query", schema: { type: "number" } },
            { name: "max_price", in: "query", schema: { type: "number" } },
            { name: "brand", in: "query", schema: { type: "string" } },
            { name: "tags", in: "query", description: "Comma-separated tag list", schema: { type: "string" } },
            { name: "sort", in: "query", schema: { type: "string", enum: ["price-asc", "price-desc", "newest", "name"] } },
          ],
          responses: {
            200: {
              description: "Paginated list of active products",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      products: { type: "array", items: { $ref: "#/components/schemas/ProductListItem" } },
                      pagination: { $ref: "#/components/schemas/Pagination" },
                    },
                  },
                },
              },
            },
          },
        },
      },
      "/api/products/featured": {
        get: {
          tags: ["Products"],
          summary: "Get featured products (max 12)",
          responses: {
            200: {
              description: "Featured product list",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      products: { type: "array", items: { $ref: "#/components/schemas/ProductListItem" } },
                    },
                  },
                },
              },
            },
          },
        },
      },
      "/api/products/slug/{slug}": {
        get: {
          tags: ["Products"],
          summary: "Get product by slug",
          parameters: [{ name: "slug", in: "path", required: true, schema: { type: "string" } }],
          responses: {
            200: {
              description: "Full product detail including variants",
              content: {
                "application/json": {
                  schema: { type: "object", properties: { product: { $ref: "#/components/schemas/Product" } } },
                },
              },
            },
            404: { description: "Product not found", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
          },
        },
      },
      "/api/products/{id}": {
        get: {
          tags: ["Products"],
          summary: "Get product by ID",
          parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
          responses: {
            200: {
              description: "Full product detail",
              content: { "application/json": { schema: { type: "object", properties: { product: { $ref: "#/components/schemas/Product" } } } } },
            },
            404: { description: "Product not found", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
          },
        },
      },
      "/api/products/{id}/reviews": {
        get: {
          tags: ["Products"],
          summary: "Get product reviews",
          parameters: [
            { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } },
            { name: "page", in: "query", schema: { type: "integer", default: 1 } },
            { name: "limit", in: "query", schema: { type: "integer", default: 10, maximum: 50 } },
          ],
          responses: {
            200: {
              description: "Paginated reviews with average rating",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      reviews: { type: "array", items: { $ref: "#/components/schemas/Review" } },
                      average_rating: { type: "number" },
                      total_reviews: { type: "integer" },
                      pagination: { $ref: "#/components/schemas/Pagination" },
                    },
                  },
                },
              },
            },
          },
        },
      },

      // ══════════════════════════════════════════
      //  CATEGORIES
      // ══════════════════════════════════════════
      "/api/categories": {
        get: {
          tags: ["Categories"],
          summary: "List all active categories",
          responses: {
            200: {
              description: "Flat list of categories",
              content: {
                "application/json": {
                  schema: { type: "object", properties: { categories: { type: "array", items: { $ref: "#/components/schemas/Category" } } } },
                },
              },
            },
          },
        },
      },
      "/api/categories/tree": {
        get: {
          tags: ["Categories"],
          summary: "Get category tree (parent → subcategories)",
          responses: {
            200: {
              description: "Nested category tree",
              content: {
                "application/json": {
                  schema: { type: "object", properties: { categories: { type: "array", items: { $ref: "#/components/schemas/CategoryTree" } } } },
                },
              },
            },
          },
        },
      },
      "/api/categories/{slug}": {
        get: {
          tags: ["Categories"],
          summary: "Get category by slug with subcategories",
          parameters: [{ name: "slug", in: "path", required: true, schema: { type: "string" } }],
          responses: {
            200: {
              description: "Category with subcategories",
              content: { "application/json": { schema: { type: "object", properties: { category: { $ref: "#/components/schemas/CategoryTree" } } } } },
            },
            404: { description: "Not found", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
          },
        },
      },
      "/api/categories/{slug}/products": {
        get: {
          tags: ["Categories"],
          summary: "Get products in a category (includes subcategories)",
          parameters: [
            { name: "slug", in: "path", required: true, schema: { type: "string" } },
            { name: "page", in: "query", schema: { type: "integer", default: 1 } },
            { name: "limit", in: "query", schema: { type: "integer", default: 20, maximum: 100 } },
          ],
          responses: {
            200: {
              description: "Paginated products",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      products: { type: "array", items: { $ref: "#/components/schemas/ProductListItem" } },
                      pagination: { $ref: "#/components/schemas/Pagination" },
                    },
                  },
                },
              },
            },
            404: { description: "Category not found", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
          },
        },
      },

      // ══════════════════════════════════════════
      //  CART
      // ══════════════════════════════════════════
      "/api/cart": {
        get: {
          tags: ["Cart"],
          summary: "Get current user's cart",
          security: [{ BearerAuth: [] }],
          responses: {
            200: {
              description: "Cart items with summary",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      items: { type: "array", items: { $ref: "#/components/schemas/CartItem" } },
                      summary: { $ref: "#/components/schemas/CartSummary" },
                    },
                  },
                },
              },
            },
            401: { description: "Not authenticated", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
          },
        },
        delete: {
          tags: ["Cart"],
          summary: "Clear entire cart",
          security: [{ BearerAuth: [] }],
          responses: {
            200: { description: "Cart cleared", content: { "application/json": { schema: { type: "object", properties: { message: { type: "string" } } } } } },
            401: { description: "Not authenticated", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
          },
        },
      },
      "/api/cart/items": {
        post: {
          tags: ["Cart"],
          summary: "Add item to cart",
          security: [{ BearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["product_id", "quantity"],
                  properties: {
                    product_id: { type: "string", format: "uuid" },
                    variant_id: { type: "string", format: "uuid", nullable: true },
                    quantity: { type: "integer", minimum: 1 },
                  },
                },
              },
            },
          },
          responses: {
            201: {
              description: "Item added",
              content: {
                "application/json": {
                  schema: { type: "object", properties: { message: { type: "string" }, item: { $ref: "#/components/schemas/CartItem" } } },
                },
              },
            },
            400: { description: "Validation or stock error", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
            401: { description: "Not authenticated", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
            404: { description: "Product/variant not found", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
          },
        },
      },
      "/api/cart/items/{id}": {
        put: {
          tags: ["Cart"],
          summary: "Update cart item quantity",
          security: [{ BearerAuth: [] }],
          parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["quantity"],
                  properties: { quantity: { type: "integer", minimum: 1 } },
                },
              },
            },
          },
          responses: {
            200: { description: "Item updated", content: { "application/json": { schema: { type: "object", properties: { message: { type: "string" }, item: { $ref: "#/components/schemas/CartItem" } } } } } },
            404: { description: "Item not found", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
          },
        },
        delete: {
          tags: ["Cart"],
          summary: "Remove item from cart",
          security: [{ BearerAuth: [] }],
          parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
          responses: {
            200: { description: "Item removed", content: { "application/json": { schema: { type: "object", properties: { message: { type: "string" } } } } } },
          },
        },
      },

      // ══════════════════════════════════════════
      //  ORDERS
      // ══════════════════════════════════════════
      "/api/orders": {
        get: {
          tags: ["Orders"],
          summary: "List current user's orders",
          security: [{ BearerAuth: [] }],
          parameters: [
            { name: "page", in: "query", schema: { type: "integer", default: 1 } },
            { name: "limit", in: "query", schema: { type: "integer", default: 10, maximum: 50 } },
            { name: "status", in: "query", schema: { type: "string", enum: ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled", "refunded"] } },
          ],
          responses: {
            200: {
              description: "Paginated order list",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      orders: { type: "array", items: { $ref: "#/components/schemas/Order" } },
                      pagination: { $ref: "#/components/schemas/Pagination" },
                    },
                  },
                },
              },
            },
          },
        },
        post: {
          tags: ["Orders"],
          summary: "Create a new order from cart",
          description: "Validates cart stock, calculates totals (7 % tax, free shipping over ฿100), creates the order, deducts stock, clears the cart, and simulates payment.",
          security: [{ BearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["shipping_address", "payment_method"],
                  properties: {
                    shipping_address: { $ref: "#/components/schemas/ShippingAddress" },
                    billing_address: { $ref: "#/components/schemas/ShippingAddress" },
                    payment_method: { type: "string", example: "credit_card" },
                    notes: { type: "string" },
                  },
                },
              },
            },
          },
          responses: {
            201: {
              description: "Order created",
              content: {
                "application/json": {
                  schema: { type: "object", properties: { message: { type: "string" }, order: { $ref: "#/components/schemas/Order" } } },
                },
              },
            },
            400: { description: "Empty cart or stock error", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
          },
        },
      },
      "/api/orders/{id}": {
        get: {
          tags: ["Orders"],
          summary: "Get order details by ID",
          security: [{ BearerAuth: [] }],
          parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
          responses: {
            200: {
              description: "Order with items",
              content: { "application/json": { schema: { type: "object", properties: { order: { $ref: "#/components/schemas/Order" } } } } },
            },
            404: { description: "Not found", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
          },
        },
      },
      "/api/orders/{id}/cancel": {
        put: {
          tags: ["Orders"],
          summary: "Cancel an order (pending/confirmed only)",
          description: "Restores product & variant stock, sets status to cancelled and payment to refunded.",
          security: [{ BearerAuth: [] }],
          parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
          responses: {
            200: { description: "Order cancelled", content: { "application/json": { schema: { type: "object", properties: { message: { type: "string" }, order: { $ref: "#/components/schemas/Order" } } } } } },
            400: { description: "Cannot cancel at this stage", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
            404: { description: "Not found", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
          },
        },
      },

      // ══════════════════════════════════════════
      //  SEARCH
      // ══════════════════════════════════════════
      "/api/search": {
        get: {
          tags: ["Search"],
          summary: "Full-text product search",
          parameters: [
            { name: "q", in: "query", required: true, description: "Search term (min 2 chars)", schema: { type: "string" } },
            { name: "page", in: "query", schema: { type: "integer", default: 1 } },
            { name: "limit", in: "query", schema: { type: "integer", default: 20, maximum: 100 } },
            { name: "category", in: "query", description: "Filter by category slug", schema: { type: "string" } },
            { name: "min_price", in: "query", schema: { type: "number" } },
            { name: "max_price", in: "query", schema: { type: "number" } },
            { name: "sort", in: "query", schema: { type: "string", enum: ["relevance", "price-asc", "price-desc", "newest", "name"] } },
          ],
          responses: {
            200: {
              description: "Search results",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      query: { type: "string" },
                      products: { type: "array", items: { $ref: "#/components/schemas/ProductListItem" } },
                      pagination: { $ref: "#/components/schemas/Pagination" },
                    },
                  },
                },
              },
            },
            400: { description: "Query too short", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
          },
        },
      },
      "/api/search/suggestions": {
        get: {
          tags: ["Search"],
          summary: "Search suggestions (max 8)",
          parameters: [{ name: "q", in: "query", required: true, schema: { type: "string" } }],
          responses: {
            200: {
              description: "Suggestion list",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      suggestions: {
                        type: "array",
                        items: {
                          type: "object",
                          properties: {
                            name: { type: "string" },
                            slug: { type: "string" },
                            brand: { type: "string" },
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },

      // ══════════════════════════════════════════
      //  ADMIN – PRODUCTS
      // ══════════════════════════════════════════
      "/api/admin/products": {
        get: {
          tags: ["Admin - Products"],
          summary: "List all products (admin)",
          security: [{ BearerAuth: [] }],
          parameters: [
            { name: "page", in: "query", schema: { type: "integer", default: 1 } },
            { name: "limit", in: "query", schema: { type: "integer", default: 20, maximum: 100 } },
            { name: "search", in: "query", description: "Search by name or SKU", schema: { type: "string" } },
            { name: "category", in: "query", description: "Filter by category UUID", schema: { type: "string", format: "uuid" } },
            { name: "active", in: "query", schema: { type: "string", enum: ["true", "false"] } },
          ],
          responses: {
            200: {
              description: "Paginated products (including inactive)",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      products: { type: "array", items: { $ref: "#/components/schemas/ProductListItem" } },
                      pagination: { $ref: "#/components/schemas/Pagination" },
                    },
                  },
                },
              },
            },
            401: { description: "Not authenticated", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
            403: { description: "Admin access required", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
          },
        },
        post: {
          tags: ["Admin - Products"],
          summary: "Create a new product",
          security: [{ BearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["name", "price"],
                  properties: {
                    name: { type: "string" },
                    slug: { type: "string", description: "Auto-generated from name if omitted" },
                    description: { type: "string" },
                    short_description: { type: "string" },
                    sku: { type: "string" },
                    price: { type: "number" },
                    discount_price: { type: "number" },
                    cost_price: { type: "number" },
                    stock_quantity: { type: "integer", default: 0 },
                    low_stock_threshold: { type: "integer", default: 5 },
                    category_id: { type: "string", format: "uuid" },
                    brand: { type: "string" },
                    tags: { type: "array", items: { type: "string" } },
                    is_active: { type: "boolean", default: true },
                    is_featured: { type: "boolean", default: false },
                    weight: { type: "number" },
                    dimensions: { type: "object" },
                    metadata: { type: "object" },
                    images: {
                      type: "array",
                      items: {
                        type: "object",
                        properties: {
                          url: { type: "string" },
                          alt_text: { type: "string" },
                          is_primary: { type: "boolean" },
                        },
                      },
                    },
                    variants: {
                      type: "array",
                      items: {
                        type: "object",
                        properties: {
                          name: { type: "string" },
                          sku: { type: "string" },
                          price_modifier: { type: "number" },
                          stock_quantity: { type: "integer" },
                          attributes: { type: "object" },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
          responses: {
            201: { description: "Product created", content: { "application/json": { schema: { type: "object", properties: { message: { type: "string" }, product: { $ref: "#/components/schemas/Product" } } } } } },
            400: { description: "Validation error", content: { "application/json": { schema: { $ref: "#/components/schemas/ValidationError" } } } },
          },
        },
      },
      "/api/admin/products/{id}": {
        get: {
          tags: ["Admin - Products"],
          summary: "Get product detail (admin, includes inactive)",
          security: [{ BearerAuth: [] }],
          parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
          responses: {
            200: { description: "Product detail", content: { "application/json": { schema: { type: "object", properties: { product: { $ref: "#/components/schemas/Product" } } } } } },
            404: { description: "Not found", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
          },
        },
        put: {
          tags: ["Admin - Products"],
          summary: "Update a product",
          security: [{ BearerAuth: [] }],
          parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  description: "Any subset of product fields. Images/variants arrays replace existing.",
                  properties: {
                    name: { type: "string" },
                    price: { type: "number" },
                    discount_price: { type: "number" },
                    stock_quantity: { type: "integer" },
                    is_active: { type: "boolean" },
                    is_featured: { type: "boolean" },
                    category_id: { type: "string", format: "uuid" },
                    images: { type: "array", items: { type: "object", properties: { url: { type: "string" }, alt_text: { type: "string" }, is_primary: { type: "boolean" } } } },
                    variants: { type: "array", items: { type: "object", properties: { name: { type: "string" }, sku: { type: "string" }, price_modifier: { type: "number" }, stock_quantity: { type: "integer" }, attributes: { type: "object" } } } },
                  },
                },
              },
            },
          },
          responses: {
            200: { description: "Product updated", content: { "application/json": { schema: { type: "object", properties: { message: { type: "string" }, product: { $ref: "#/components/schemas/Product" } } } } } },
            404: { description: "Not found", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
          },
        },
        delete: {
          tags: ["Admin - Products"],
          summary: "Soft-delete a product (deactivate)",
          security: [{ BearerAuth: [] }],
          parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
          responses: {
            200: { description: "Product deactivated", content: { "application/json": { schema: { type: "object", properties: { message: { type: "string" } } } } } },
          },
        },
      },

      // ══════════════════════════════════════════
      //  ADMIN – CATEGORIES
      // ══════════════════════════════════════════
      "/api/admin/categories": {
        get: {
          tags: ["Admin - Categories"],
          summary: "List all categories (admin, includes inactive)",
          security: [{ BearerAuth: [] }],
          responses: {
            200: {
              description: "Category list",
              content: { "application/json": { schema: { type: "object", properties: { categories: { type: "array", items: { $ref: "#/components/schemas/Category" } } } } } },
            },
          },
        },
        post: {
          tags: ["Admin - Categories"],
          summary: "Create a new category",
          security: [{ BearerAuth: [] }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["name"],
                  properties: {
                    name: { type: "string" },
                    slug: { type: "string" },
                    description: { type: "string" },
                    image_url: { type: "string" },
                    parent_id: { type: "string", format: "uuid", nullable: true },
                    sort_order: { type: "integer", default: 0 },
                    is_active: { type: "boolean", default: true },
                  },
                },
              },
            },
          },
          responses: {
            201: { description: "Category created", content: { "application/json": { schema: { type: "object", properties: { message: { type: "string" }, category: { $ref: "#/components/schemas/Category" } } } } } },
            400: { description: "Validation error", content: { "application/json": { schema: { $ref: "#/components/schemas/ValidationError" } } } },
          },
        },
      },
      "/api/admin/categories/{id}": {
        put: {
          tags: ["Admin - Categories"],
          summary: "Update a category",
          security: [{ BearerAuth: [] }],
          parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    name: { type: "string" },
                    slug: { type: "string" },
                    description: { type: "string" },
                    image_url: { type: "string" },
                    parent_id: { type: "string", format: "uuid", nullable: true },
                    sort_order: { type: "integer" },
                    is_active: { type: "boolean" },
                  },
                },
              },
            },
          },
          responses: {
            200: { description: "Category updated", content: { "application/json": { schema: { type: "object", properties: { message: { type: "string" }, category: { $ref: "#/components/schemas/Category" } } } } } },
            404: { description: "Not found", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
          },
        },
        delete: {
          tags: ["Admin - Categories"],
          summary: "Soft-delete a category (deactivate)",
          security: [{ BearerAuth: [] }],
          parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
          responses: {
            200: { description: "Category deactivated", content: { "application/json": { schema: { type: "object", properties: { message: { type: "string" } } } } } },
          },
        },
      },

      // ══════════════════════════════════════════
      //  ADMIN – ORDERS
      // ══════════════════════════════════════════
      "/api/admin/orders": {
        get: {
          tags: ["Admin - Orders"],
          summary: "List all orders (admin)",
          security: [{ BearerAuth: [] }],
          parameters: [
            { name: "page", in: "query", schema: { type: "integer", default: 1 } },
            { name: "limit", in: "query", schema: { type: "integer", default: 20, maximum: 100 } },
            { name: "status", in: "query", schema: { type: "string" } },
            { name: "search", in: "query", description: "Search by order number", schema: { type: "string" } },
          ],
          responses: {
            200: {
              description: "Paginated orders with user info",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      orders: {
                        type: "array",
                        items: {
                          allOf: [
                            { $ref: "#/components/schemas/Order" },
                            { type: "object", properties: { user: { type: "object", nullable: true, properties: { id: { type: "string" }, email: { type: "string" }, full_name: { type: "string" } } } } },
                          ],
                        },
                      },
                      pagination: { $ref: "#/components/schemas/Pagination" },
                    },
                  },
                },
              },
            },
          },
        },
      },
      "/api/admin/orders/{id}": {
        get: {
          tags: ["Admin - Orders"],
          summary: "Get order details (admin)",
          security: [{ BearerAuth: [] }],
          parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
          responses: {
            200: { description: "Order with items and user info", content: { "application/json": { schema: { type: "object", properties: { order: { $ref: "#/components/schemas/Order" } } } } } },
            404: { description: "Not found", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
          },
        },
      },
      "/api/admin/orders/{id}/status": {
        put: {
          tags: ["Admin - Orders"],
          summary: "Update order status / payment status",
          security: [{ BearerAuth: [] }],
          parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    status: { type: "string", enum: ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled", "refunded"] },
                    payment_status: { type: "string", enum: ["pending", "paid", "failed", "refunded"] },
                  },
                },
              },
            },
          },
          responses: {
            200: { description: "Status updated", content: { "application/json": { schema: { type: "object", properties: { message: { type: "string" }, order: { $ref: "#/components/schemas/Order" } } } } } },
            400: { description: "Invalid status value", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
            404: { description: "Not found", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
          },
        },
      },

      // ══════════════════════════════════════════
      //  ADMIN – USERS
      // ══════════════════════════════════════════
      "/api/admin/users": {
        get: {
          tags: ["Admin - Users"],
          summary: "List all users",
          security: [{ BearerAuth: [] }],
          parameters: [
            { name: "page", in: "query", schema: { type: "integer", default: 1 } },
            { name: "limit", in: "query", schema: { type: "integer", default: 20, maximum: 100 } },
          ],
          responses: {
            200: {
              description: "Paginated user list",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      users: { type: "array", items: { $ref: "#/components/schemas/UserProfile" } },
                      pagination: { $ref: "#/components/schemas/Pagination" },
                    },
                  },
                },
              },
            },
          },
        },
      },
      "/api/admin/users/{id}/role": {
        put: {
          tags: ["Admin - Users"],
          summary: "Update user role",
          security: [{ BearerAuth: [] }],
          parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["role"],
                  properties: { role: { type: "string", enum: ["customer", "admin"] } },
                },
              },
            },
          },
          responses: {
            200: { description: "Role updated", content: { "application/json": { schema: { type: "object", properties: { message: { type: "string" }, user: { $ref: "#/components/schemas/UserProfile" } } } } } },
            400: { description: "Invalid role", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
            404: { description: "User not found", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
          },
        },
      },

      // ══════════════════════════════════════════
      //  ANALYTICS
      // ══════════════════════════════════════════
      "/api/analytics/dashboard": {
        get: {
          tags: ["Analytics"],
          summary: "Dashboard summary stats",
          security: [{ BearerAuth: [] }],
          responses: {
            200: {
              description: "Dashboard stats",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      stats: { $ref: "#/components/schemas/DashboardStats" },
                      lowStockItems: { type: "array", items: { $ref: "#/components/schemas/LowStockItem" } },
                    },
                  },
                },
              },
            },
          },
        },
      },
      "/api/analytics/dashboard-full": {
        get: {
          tags: ["Analytics"],
          summary: "Combined dashboard data (stats + revenue + top products + orders by status)",
          description: "Single endpoint replacing 4 separate calls to /dashboard, /revenue, /top-products, and /orders-by-status.",
          security: [{ BearerAuth: [] }],
          parameters: [
            { name: "period", in: "query", description: "Revenue period", schema: { type: "string", enum: ["7d", "30d", "90d", "1y"], default: "30d" } },
            { name: "topLimit", in: "query", description: "Number of top products", schema: { type: "integer", default: 5, maximum: 50 } },
          ],
          responses: {
            200: {
              description: "Full dashboard payload",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      stats: { $ref: "#/components/schemas/DashboardStats" },
                      lowStockItems: { type: "array", items: { $ref: "#/components/schemas/LowStockItem" } },
                      revenueData: { type: "array", items: { $ref: "#/components/schemas/RevenueDataPoint" } },
                      topProducts: { type: "array", items: { $ref: "#/components/schemas/TopProduct" } },
                      ordersByStatus: { type: "array", items: { $ref: "#/components/schemas/OrdersByStatusItem" } },
                      period: { type: "string" },
                    },
                  },
                },
              },
            },
          },
        },
      },
      "/api/analytics/revenue": {
        get: {
          tags: ["Analytics"],
          summary: "Revenue data by day",
          security: [{ BearerAuth: [] }],
          parameters: [
            { name: "period", in: "query", schema: { type: "string", enum: ["7d", "30d", "90d", "1y"], default: "30d" } },
          ],
          responses: {
            200: {
              description: "Daily revenue array",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      period: { type: "string" },
                      data: { type: "array", items: { $ref: "#/components/schemas/RevenueDataPoint" } },
                    },
                  },
                },
              },
            },
          },
        },
      },
      "/api/analytics/top-products": {
        get: {
          tags: ["Analytics"],
          summary: "Top selling products by revenue",
          security: [{ BearerAuth: [] }],
          parameters: [
            { name: "limit", in: "query", schema: { type: "integer", default: 10, maximum: 50 } },
          ],
          responses: {
            200: {
              description: "Top products list",
              content: {
                "application/json": {
                  schema: { type: "object", properties: { topProducts: { type: "array", items: { $ref: "#/components/schemas/TopProduct" } } } },
                },
              },
            },
          },
        },
      },
      "/api/analytics/orders-by-status": {
        get: {
          tags: ["Analytics"],
          summary: "Order count grouped by status",
          security: [{ BearerAuth: [] }],
          responses: {
            200: {
              description: "Status breakdown",
              content: {
                "application/json": {
                  schema: { type: "object", properties: { ordersByStatus: { type: "array", items: { $ref: "#/components/schemas/OrdersByStatusItem" } } } },
                },
              },
            },
          },
        },
      },
      "/api/analytics/recent-orders": {
        get: {
          tags: ["Analytics"],
          summary: "Recent orders with user info",
          security: [{ BearerAuth: [] }],
          parameters: [
            { name: "limit", in: "query", schema: { type: "integer", default: 10, maximum: 50 } },
          ],
          responses: {
            200: {
              description: "Recent order list",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      orders: {
                        type: "array",
                        items: {
                          allOf: [
                            { $ref: "#/components/schemas/Order" },
                            { type: "object", properties: { user: { type: "object", nullable: true, properties: { id: { type: "string" }, email: { type: "string" }, full_name: { type: "string" } } } } },
                          ],
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
  },
  apis: [], // all paths defined inline above
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
