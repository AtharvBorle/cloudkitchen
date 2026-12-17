/**
 * Complete OpenAPI 3.0.3 Specification for Neo Cloud Kitchen & Room Rental API
 * Includes full Bearer Token authorization and all 160+ backend endpoints.
 */

export const swaggerSpec = {
  "openapi": "3.0.3",
  "info": {
    "title": "Neo Cloud Kitchen & Room Rental API",
    "version": "1.1.0",
    "description": "\n## 🚀 Mobile & Frontend Developer API Interactive Documentation\n\nWelcome to the **Neo Cloud Kitchen & Room Rental REST API Console**.\n\n### 🌐 Web Portals & Subdomain Architecture\n| Entity | Production | Development | Localhost |\n|---|---|---|---|\n| **Customer App** | `https://neocloudbites.com` | `https://dev.neocloudbites.com` | `http://localhost:3000` |\n| **Seller Portal** | `https://seller.neocloudbites.com` | `https://dev.seller.neocloudbites.com` | `http://seller.localhost:3000` |\n| **Rider Portal** | `https://rider.neocloudbites.com` | `https://dev.rider.neocloudbites.com` | `http://rider.localhost:3000` |\n| **Backend API** | `https://api.neocloudbites.com` | `https://dev.api.neocloudbites.com` | `http://localhost:5000` |\n\n### 📜 Legal Policy Web Routes (Query programmatically via `GET /api/public/legal` or `GET /api/public/portal-routes`)\n- **Customer (`neocloudbites.com` / `dev.neocloudbites.com`)**: `/termsandcondition`, `/privacypolicy`, `/cancellation-refund-policy`, `/delivery-policy`, `/food-safety`, `/cod-policy`, `/account-deletion`, `/contact-grievance`, `/intellectual-property`, `/about`, `/cookie-policy`, `/legal`\n- **Seller (`seller.neocloudbites.com` / `dev.seller.neocloudbites.com`)**: `/termsandcondition`, `/privacypolicy`, `/subscription-billing-policy`, `/food-listing-policy`, `/delivery-rider-agreement`, `/cod-policy`, `/account-deletion`, `/intellectual-property`, `/contact-grievance`, `/about`, `/legal`\n- **Rider (`rider.neocloudbites.com` / `dev.rider.neocloudbites.com`)**: `/termsandcondition`, `/privacypolicy`, `/operational-agreement`, `/delivery-safety`, `/cod-policy`, `/account-deletion`, `/chatbot-support-policy`, `/contact-grievance`, `/about`, `/legal`\n\n### 🔐 How to Test Authorized Endpoints:\n1. First, call **`POST /api/auth/login`** with your credentials (or **`POST /api/auth/register`** to create a new user/seller/rider).\n2. Copy the **`token`** value from the response: `\"eyJhbGciOiJIUzI1NiIsInR5cCI6...\"`.\n3. Click the green **`Authorize 🔓`** button at the top-right of this page.\n4. Paste the token into the **Value** field and click **Authorize**. *(You can paste just the token, or format it as `Bearer <token>`)*.\n5. Click **Close**. All authorized endpoints will now automatically send the `Authorization: Bearer <token>` header with every request!\n    ",
    "contact": {
      "name": "Neo Cloud Kitchen Engineering Team",
      "email": "hello@neocloudbites.com"
    }
  },
  "servers": [
    {
      "url": "/",
      "description": "Current Server (Auto-detects Localhost, Dev, or Production)"
    },
    {
      "url": "https://api.neocloudbites.com",
      "description": "Production Backend API Server"
    },
    {
      "url": "https://dev.api.neocloudbites.com",
      "description": "Development Backend API Server"
    },
    {
      "url": "http://localhost:5000",
      "description": "Localhost Development Server"
    }
  ],
  "tags": [
    {
      "name": "Authentication",
      "description": "Registration and login endpoints for Customers, Sellers, and Riders"
    },
    {
      "name": "Public-Discovery",
      "description": "Public storefront, search, explore, categories, rooms, and banners"
    },
    {
      "name": "Customer-User",
      "description": "User profile, delivery addresses, orders, payments, reviews, and bookings"
    },
    {
      "name": "Seller-Profile",
      "description": "Seller profile, store online/offline switch, overview stats, and offers"
    },
    {
      "name": "Seller-Food-Menu",
      "description": "Dishes, categories, pricing, stock availability, and delivery pincodes"
    },
    {
      "name": "Seller-Meal-Plans",
      "description": "Recurring weekly/monthly meal plans"
    },
    {
      "name": "Seller-Rooms",
      "description": "Room listings, photos, amenities, pricing, and tenant bookings"
    },
    {
      "name": "Seller-Orders",
      "description": "Live order processing, rider assignment, and customer review responses"
    },
    {
      "name": "Seller-Delivery",
      "description": "In-house delivery rider roster, cash collection (COD), and ledger"
    },
    {
      "name": "Seller-Subscriptions",
      "description": "Platform subscription tiers, Razorpay payment verification, and coupons"
    },
    {
      "name": "Seller-Notifications",
      "description": "Real-time order alerts, inventory notifications, system messages, preferences, and counter badges"
    },
    {
      "name": "Delivery-Rider",
      "description": "Rider task dashboard, route details, COD collection, and transactions"
    },
    {
      "name": "Coupons-Discounts",
      "description": "Discount coupon validation and management"
    },
    {
      "name": "Refunds-Disputes",
      "description": "Order cancellation and refund tracking"
    },
    {
      "name": "Support-Tickets",
      "description": "Support tickets and messaging threads"
    },
    {
      "name": "Furniture-Inquiries",
      "description": "Custom furniture rental enquiries"
    },
    {
      "name": "Admin-Superadmin",
      "description": "Platform administration, approvals, categories, sellers, and system settings"
    },
    {
      "name": "Customer-Meal-Subscriptions",
      "description": "Customer recurring meal plan subscriptions, start date options, pause/resume, and address management"
    },
    {
      "name": "App-Feedback",
      "description": "Mobile and web customer app ratings and feedback"
    },
    {
      "name": "Google-Maps-Location",
      "description": "Google Maps Places Autocomplete, Geocoding, Reverse Geocoding, and map configuration"
    },
    {
      "name": "Customer-Notifications",
      "description": "Customer notification center, unread counters, preferences, and dismissals"
    },
    {
      "name": "Documentation",
      "description": "Interactive OpenAPI specification and developer documentation"
    },
    {
      "name": "Portal-Routes-And-Legal",
      "description": "Portal subdomain origins (Customer, Seller, Rider across Prod/Dev/Local) and official legal policy directory routes"
    }
  ],
  "components": {
    "securitySchemes": {
      "BearerAuth": {
        "type": "http",
        "scheme": "bearer",
        "bearerFormat": "JWT",
        "description": "Enter your Bearer JWT token from POST /api/auth/login or POST /api/auth/register."
      }
    },
    "schemas": {
      "StandardResponse": {
        "type": "object",
        "properties": {
          "success": {
            "type": "boolean",
            "example": true
          },
          "data": {
            "type": "object"
          },
          "message": {
            "type": "string",
            "example": "Operation successful"
          },
          "statusCode": {
            "type": "integer",
            "example": 200
          }
        }
      },
      "ErrorResponse": {
        "type": "object",
        "properties": {
          "success": {
            "type": "boolean",
            "example": false
          },
          "error": {
            "type": "string",
            "example": "Error message description"
          },
          "statusCode": {
            "type": "integer",
            "example": 400
          }
        }
      },
      "LoginRequest": {
        "type": "object",
        "required": [
          "email",
          "password"
        ],
        "properties": {
          "email": {
            "type": "string",
            "format": "email",
            "example": "seller@example.com"
          },
          "password": {
            "type": "string",
            "example": "SecurePassword123!"
          }
        }
      },
      "CustomerRegisterRequest": {
        "type": "object",
        "required": [
          "name",
          "email",
          "password",
          "role"
        ],
        "properties": {
          "name": {
            "type": "string",
            "example": "Aman Sharma"
          },
          "email": {
            "type": "string",
            "format": "email",
            "example": "aman@example.com"
          },
          "phone": {
            "type": "string",
            "example": "9876543210"
          },
          "password": {
            "type": "string",
            "example": "SecurePassword123!"
          },
          "role": {
            "type": "string",
            "enum": [
              "USER",
              "SELLER",
              "DELIVERY"
            ],
            "example": "USER"
          },
          "city": {
            "type": "string",
            "example": "Pune"
          },
          "pincode": {
            "type": "string",
            "example": "411001"
          }
        }
      },
      "SellerRegisterRequest": {
        "type": "object",
        "required": [
          "name",
          "email",
          "password",
          "businessName",
          "sellerType"
        ],
        "properties": {
          "name": {
            "type": "string",
            "example": "Rohan Mehra"
          },
          "email": {
            "type": "string",
            "format": "email",
            "example": "rohan@kitchen.com"
          },
          "phone": {
            "type": "string",
            "example": "9876543210"
          },
          "password": {
            "type": "string",
            "example": "SecurePassword123!"
          },
          "role": {
            "type": "string",
            "example": "SELLER"
          },
          "sellerType": {
            "type": "string",
            "enum": [
              "FOOD",
              "PROPERTY",
              "BOTH"
            ],
            "example": "FOOD"
          },
          "businessName": {
            "type": "string",
            "example": "Spice Symphony Cloud Kitchen"
          },
          "foodType": {
            "type": "string",
            "enum": [
              "BOTH",
              "PURE_VEG",
              "NON_VEG"
            ],
            "example": "BOTH"
          },
          "city": {
            "type": "string",
            "example": "Pune"
          },
          "pincode": {
            "type": "string",
            "example": "411038"
          },
          "addressArea": {
            "type": "string",
            "example": "Kothrud, Pune"
          },
          "addressFlat": {
            "type": "string",
            "example": "Shop 12, Floor 1"
          },
          "latitude": {
            "type": "number",
            "format": "float",
            "example": 18.5074,
            "description": "Accurate GPS Latitude for delivery routing"
          },
          "longitude": {
            "type": "number",
            "format": "float",
            "example": 73.8077,
            "description": "Accurate GPS Longitude for delivery routing"
          },
          "isLocationPinned": {
            "type": "boolean",
            "example": true
          }
        }
      }
    },
    "responses": {
      "Unauthorized": {
        "description": "Unauthorized - Authentication token missing or invalid",
        "content": {
          "application/json": {
            "schema": {
              "$ref": "#/components/schemas/ErrorResponse"
            }
          }
        }
      },
      "UnauthorizedError": {
        "description": "Unauthorized - Authentication token missing or invalid",
        "content": {
          "application/json": {
            "schema": {
              "$ref": "#/components/schemas/ErrorResponse"
            }
          }
        }
      },
      "Forbidden": {
        "description": "Forbidden - Insufficient permissions or role required",
        "content": {
          "application/json": {
            "schema": {
              "$ref": "#/components/schemas/ErrorResponse"
            }
          }
        }
      },
      "NotFound": {
        "description": "Not Found - The requested resource does not exist",
        "content": {
          "application/json": {
            "schema": {
              "$ref": "#/components/schemas/ErrorResponse"
            }
          }
        }
      },
      "ValidationError": {
        "description": "Bad Request - Validation failed or required parameter missing",
        "content": {
          "application/json": {
            "schema": {
              "$ref": "#/components/schemas/ErrorResponse"
            }
          }
        }
      },
      "InternalServerError": {
        "description": "Internal Server Error - Unexpected server exception",
        "content": {
          "application/json": {
            "schema": {
              "$ref": "#/components/schemas/ErrorResponse"
            }
          }
        }
      }
    }
  },
  "paths": {
    "/api/auth/login": {
      "post": {
        "tags": [
          "Authentication"
        ],
        "summary": "User / Seller / Rider Login",
        "description": "Authenticates user credentials and returns a JWT Bearer token valid for 30 days.",
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "$ref": "#/components/schemas/LoginRequest"
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Login successful with JWT token",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "data": {
                      "type": "object",
                      "properties": {
                        "token": {
                          "type": "string",
                          "example": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                        },
                        "user": {
                          "type": "object",
                          "properties": {
                            "id": {
                              "type": "string",
                              "example": "usr_12345"
                            },
                            "name": {
                              "type": "string",
                              "example": "Aman Sharma"
                            },
                            "email": {
                              "type": "string",
                              "example": "aman@example.com"
                            },
                            "role": {
                              "type": "string",
                              "example": "USER"
                            }
                          }
                        }
                      }
                    },
                    "message": {
                      "type": "string",
                      "example": "Login successful"
                    }
                  }
                }
              }
            }
          },
          "401": {
            "description": "Invalid email or password",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/auth/token-session": {
      "post": {
        "tags": [
          "Authentication"
        ],
        "summary": "Sync Mobile Token to Web Session",
        "description": "Validates a mobile JWT authentication token and establishes the browser NextAuth session cookie.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": false,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "properties": {
                  "token": {
                    "type": "string",
                    "example": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Session authenticated successfully",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          },
          "401": {
            "description": "Invalid or expired token",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                }
              }
            }
          }
        }
      },
      "get": {
        "tags": [
          "Authentication"
        ],
        "summary": "Verify Token & Session",
        "description": "Validates a mobile JWT authentication token passed in query parameter or Bearer header.",
        "parameters": [
          {
            "name": "token",
            "in": "query",
            "schema": {
              "type": "string"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Session authenticated successfully",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          },
          "401": {
            "description": "Invalid or expired token",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/auth/register": {
      "post": {
        "tags": [
          "Authentication"
        ],
        "summary": "User / Seller / Rider Registration",
        "description": "Registers a new customer (JSON) or seller/rider with KYC documents and GPS delivery pin coordinates (JSON or multipart/form-data).",
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "oneOf": [
                  {
                    "$ref": "#/components/schemas/CustomerRegisterRequest"
                  },
                  {
                    "$ref": "#/components/schemas/SellerRegisterRequest"
                  }
                ]
              }
            },
            "multipart/form-data": {
              "schema": {
                "type": "object",
                "properties": {
                  "name": {
                    "type": "string",
                    "example": "Rohan Mehra"
                  },
                  "email": {
                    "type": "string",
                    "example": "seller@example.com"
                  },
                  "phone": {
                    "type": "string",
                    "example": "9876543210"
                  },
                  "password": {
                    "type": "string",
                    "example": "SecurePassword123!"
                  },
                  "role": {
                    "type": "string",
                    "example": "SELLER"
                  },
                  "sellerType": {
                    "type": "string",
                    "enum": [
                      "FOOD",
                      "PROPERTY",
                      "BOTH"
                    ],
                    "example": "FOOD"
                  },
                  "businessName": {
                    "type": "string",
                    "example": "Spice Symphony Kitchen"
                  },
                  "foodType": {
                    "type": "string",
                    "enum": [
                      "BOTH",
                      "PURE_VEG",
                      "NON_VEG"
                    ],
                    "example": "BOTH"
                  },
                  "city": {
                    "type": "string",
                    "example": "Pune"
                  },
                  "pincode": {
                    "type": "string",
                    "example": "411038"
                  },
                  "addressArea": {
                    "type": "string",
                    "example": "Kothrud, Pune"
                  },
                  "latitude": {
                    "type": "number",
                    "example": 18.5074
                  },
                  "longitude": {
                    "type": "number",
                    "example": 73.8077
                  },
                  "isLocationPinned": {
                    "type": "boolean",
                    "example": true
                  },
                  "adhaarFrontFile": {
                    "type": "string",
                    "format": "binary"
                  },
                  "adhaarBackFile": {
                    "type": "string",
                    "format": "binary"
                  },
                  "fssaiFile": {
                    "type": "string",
                    "format": "binary"
                  },
                  "lightBillFile": {
                    "type": "string",
                    "format": "binary"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "201": {
            "description": "Registration successful",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "data": {
                      "type": "object",
                      "properties": {
                        "user": {
                          "type": "object"
                        },
                        "sellerProfile": {
                          "type": "object",
                          "properties": {
                            "id": {
                              "type": "string"
                            },
                            "trackingId": {
                              "type": "string",
                              "example": "SHOP-772910"
                            },
                            "businessName": {
                              "type": "string",
                              "example": "Spice Symphony Kitchen"
                            },
                            "latitude": {
                              "type": "number",
                              "example": 18.5074
                            },
                            "longitude": {
                              "type": "number",
                              "example": 73.8077
                            },
                            "isLocationPinned": {
                              "type": "boolean",
                              "example": true
                            },
                            "verificationStatus": {
                              "type": "string",
                              "example": "PENDING"
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Validation error or duplicate user",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/auth/session": {
      "get": {
        "tags": [
          "Authentication"
        ],
        "summary": "Get Active Session (Web NextAuth)",
        "description": "Returns active user session when authenticated via NextAuth browser cookie or Bearer token.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "Active session object",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "user": {
                      "type": "object",
                      "properties": {
                        "id": {
                          "type": "string"
                        },
                        "name": {
                          "type": "string"
                        },
                        "email": {
                          "type": "string"
                        },
                        "role": {
                          "type": "string"
                        }
                      }
                    },
                    "expires": {
                      "type": "string",
                      "format": "date-time"
                    }
                  }
                }
              }
            }
          }
        }
      }
    },
    "/api/auth/csrf": {
      "get": {
        "tags": [
          "Authentication"
        ],
        "summary": "Get CSRF Token (Web NextAuth)",
        "description": "Returns the anti-CSRF token required by NextAuth for browser-based form logins.",
        "responses": {
          "200": {
            "description": "CSRF token response",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "csrfToken": {
                      "type": "string",
                      "example": "9f8a3b2c1e..."
                    }
                  }
                }
              }
            }
          }
        }
      }
    },
    "/api/auth/providers": {
      "get": {
        "tags": [
          "Authentication"
        ],
        "summary": "List Auth Providers (Web NextAuth)",
        "description": "Returns configured NextAuth authentication providers (e.g., credentials).",
        "responses": {
          "200": {
            "description": "Providers list",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "credentials": {
                      "type": "object",
                      "properties": {
                        "id": {
                          "type": "string",
                          "example": "credentials"
                        },
                        "name": {
                          "type": "string",
                          "example": "Credentials"
                        },
                        "type": {
                          "type": "string",
                          "example": "credentials"
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    },
    "/api/auth/callback/credentials": {
      "post": {
        "tags": [
          "Authentication"
        ],
        "summary": "NextAuth Browser Credentials Login",
        "description": "Browser NextAuth credentials endpoint. Validates email & password, establishes HTTP-only session cookie for the web frontend.",
        "requestBody": {
          "required": true,
          "content": {
            "application/x-www-form-urlencoded": {
              "schema": {
                "type": "object",
                "required": [
                  "email",
                  "password",
                  "csrfToken"
                ],
                "properties": {
                  "email": {
                    "type": "string",
                    "example": "seller@example.com"
                  },
                  "password": {
                    "type": "string",
                    "example": "SecurePassword123!"
                  },
                  "csrfToken": {
                    "type": "string"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Logged in and session cookie set"
          },
          "401": {
            "description": "Invalid credentials"
          }
        }
      }
    },
    "/api/auth/signout": {
      "post": {
        "tags": [
          "Authentication"
        ],
        "summary": "Sign Out (Web NextAuth)",
        "description": "Clears active NextAuth session cookies in the browser.",
        "responses": {
          "200": {
            "description": "Session cleared successfully"
          }
        }
      }
    },
    "/api/public/explore": {
      "get": {
        "tags": [
          "Public-Discovery"
        ],
        "summary": "Explore Hub (Home Screen)",
        "description": "Returns trending kitchens, featured meal plans, popular rooms, and promo banners.",
        "responses": {
          "200": {
            "description": "Explore feed data",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/public/search": {
      "get": {
        "tags": [
          "Public-Discovery"
        ],
        "summary": "Global Search",
        "description": "Search across menu dishes, cuisines, kitchens, and room rentals.",
        "parameters": [
          {
            "name": "q",
            "in": "query",
            "required": true,
            "schema": {
              "type": "string",
              "example": "Biryani"
            }
          },
          {
            "name": "type",
            "in": "query",
            "schema": {
              "type": "string",
              "enum": [
                "FOOD",
                "ROOM",
                "ALL"
              ],
              "default": "ALL"
            }
          },
          {
            "name": "city",
            "in": "query",
            "schema": {
              "type": "string",
              "example": "Pune"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Search results",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/public/categories": {
      "get": {
        "tags": [
          "Public-Discovery"
        ],
        "summary": "List Food Categories",
        "description": "Retrieves all active food categories and subcategories.",
        "responses": {
          "200": {
            "description": "Category list",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/public/coupons": {
      "get": {
        "tags": [
          "Public-Discovery"
        ],
        "summary": "Public Promotional Coupons",
        "description": "Returns active discount coupons for food and room bookings.",
        "responses": {
          "200": {
            "description": "Coupons list",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/public/meal-plans": {
      "get": {
        "tags": [
          "Public-Discovery"
        ],
        "summary": "Public Meal Plans",
        "description": "Lists active recurring subscription meal plans from all verified kitchens.",
        "responses": {
          "200": {
            "description": "Meal plans list",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/public/rooms": {
      "get": {
        "tags": [
          "Public-Discovery"
        ],
        "summary": "Discover Rooms & Properties",
        "description": "Search available rooms with filters (city, type, price range, furnishing).",
        "parameters": [
          {
            "name": "city",
            "in": "query",
            "schema": {
              "type": "string",
              "example": "Pune"
            }
          },
          {
            "name": "minPrice",
            "in": "query",
            "schema": {
              "type": "number"
            }
          },
          {
            "name": "maxPrice",
            "in": "query",
            "schema": {
              "type": "number"
            }
          },
          {
            "name": "furnishing",
            "in": "query",
            "schema": {
              "type": "string",
              "enum": [
                "FURNISHED",
                "SEMI_FURNISHED",
                "UNFURNISHED"
              ]
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Rooms listing",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/public/rooms/{id}": {
      "get": {
        "tags": [
          "Public-Discovery"
        ],
        "summary": "Room Details",
        "description": "Get comprehensive details for a room listing including amenities, photos, and landlord info.",
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Room details",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/public/rooms/{id}/availability": {
      "get": {
        "tags": [
          "Public-Discovery"
        ],
        "summary": "Check Room Availability",
        "description": "Checks if a room is available for specified check-in and check-out dates.",
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          },
          {
            "name": "startDate",
            "in": "query",
            "required": true,
            "schema": {
              "type": "string",
              "format": "date",
              "example": "2026-10-01"
            }
          },
          {
            "name": "endDate",
            "in": "query",
            "required": true,
            "schema": {
              "type": "string",
              "format": "date",
              "example": "2026-10-31"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Availability result",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/public/shop/{trackingId}": {
      "get": {
        "tags": [
          "Public-Discovery"
        ],
        "summary": "Storefront Menu & Details",
        "description": "Retrieves complete store profile, active dishes, ratings, and address by tracking ID.",
        "parameters": [
          {
            "name": "trackingId",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string",
              "example": "SHOP-772910"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Storefront details",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/public/promo-banners": {
      "get": {
        "tags": [
          "Public-Discovery"
        ],
        "summary": "Promotional Carousel Banners",
        "description": "Returns active hero promo banners for the mobile app home screen.",
        "responses": {
          "200": {
            "description": "Promo banners list",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/public/popup-banners": {
      "get": {
        "tags": [
          "Public-Discovery"
        ],
        "summary": "Popup Modal Banners",
        "description": "Returns active splash and modal popup alerts.",
        "responses": {
          "200": {
            "description": "Popup banners list",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/user/profile": {
      "get": {
        "tags": [
          "Customer-User"
        ],
        "summary": "Get User Profile",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "User profile",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      },
      "put": {
        "tags": [
          "Customer-User"
        ],
        "summary": "Update User Profile",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "properties": {
                  "name": {
                    "type": "string",
                    "example": "Aman Sharma"
                  },
                  "phone": {
                    "type": "string",
                    "example": "9876543210"
                  },
                  "city": {
                    "type": "string",
                    "example": "Pune"
                  },
                  "pincode": {
                    "type": "string",
                    "example": "411001"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Updated profile",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/user/dashboard": {
      "get": {
        "tags": [
          "Customer-User"
        ],
        "summary": "Customer Dashboard Summary",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "Dashboard summary",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/user/addresses": {
      "get": {
        "tags": [
          "Customer-User"
        ],
        "summary": "List Saved Addresses",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "Addresses list",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      },
      "post": {
        "tags": [
          "Customer-User"
        ],
        "summary": "Add New Delivery Address",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "addressFlat",
                  "addressArea",
                  "city",
                  "pincode"
                ],
                "properties": {
                  "addressFlat": {
                    "type": "string",
                    "example": "Flat 302, Royal Palms"
                  },
                  "addressArea": {
                    "type": "string",
                    "example": "Viman Nagar"
                  },
                  "addressLandmark": {
                    "type": "string",
                    "example": "Near Phoenix Marketcity"
                  },
                  "city": {
                    "type": "string",
                    "example": "Pune"
                  },
                  "pincode": {
                    "type": "string",
                    "example": "411014"
                  },
                  "type": {
                    "type": "string",
                    "enum": [
                      "HOME",
                      "WORK",
                      "OTHER"
                    ],
                    "default": "HOME"
                  },
                  "isDefault": {
                    "type": "boolean",
                    "default": true
                  }
                }
              }
            }
          }
        },
        "responses": {
          "201": {
            "description": "Address added",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/user/addresses/{id}": {
      "put": {
        "tags": [
          "Customer-User"
        ],
        "summary": "Update Address",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object"
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Address updated",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      },
      "delete": {
        "tags": [
          "Customer-User"
        ],
        "summary": "Delete Address",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Address deleted",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/user/addresses/{id}/default": {
      "put": {
        "tags": [
          "Customer-User"
        ],
        "summary": "Set Default Address",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Default address updated",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      },
      "patch": {
        "tags": [
          "Customer-User"
        ],
        "summary": "Set Default Delivery Address (PATCH)",
        "description": "Sets the selected delivery address as the user's default address for one-click checkout.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string",
              "example": "addr_123"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Default address set successfully",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/user/location": {
      "get": {
        "tags": [
          "Customer-User"
        ],
        "summary": "Get Current GPS Location",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "User location",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      },
      "post": {
        "tags": [
          "Customer-User"
        ],
        "summary": "Save GPS Coordinates",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "latitude",
                  "longitude"
                ],
                "properties": {
                  "latitude": {
                    "type": "number",
                    "example": 18.5204
                  },
                  "longitude": {
                    "type": "number",
                    "example": 73.8567
                  },
                  "address": {
                    "type": "string",
                    "example": "FC Road, Shivajinagar, Pune"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Location saved",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/user/orders": {
      "get": {
        "tags": [
          "Customer-User"
        ],
        "summary": "Customer Orders History",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "Orders list",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      },
      "post": {
        "tags": [
          "Customer-User"
        ],
        "summary": "Place Food Order",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "sellerId",
                  "items",
                  "deliveryAddressId",
                  "paymentMethod"
                ],
                "properties": {
                  "sellerId": {
                    "type": "string",
                    "example": "sel_123"
                  },
                  "items": {
                    "type": "array",
                    "items": {
                      "type": "object",
                      "properties": {
                        "menuItemId": {
                          "type": "string",
                          "example": "item_001"
                        },
                        "quantity": {
                          "type": "integer",
                          "example": 2
                        },
                        "price": {
                          "type": "number",
                          "example": 220
                        }
                      }
                    }
                  },
                  "deliveryAddress": {
                    "type": "string",
                    "example": "Flat 302, Royal Palms, Pune - 411014"
                  },
                  "customerPhone": {
                    "type": "string",
                    "example": "9876543210"
                  },
                  "paymentMethod": {
                    "type": "string",
                    "enum": [
                      "COD",
                      "ONLINE"
                    ],
                    "example": "ONLINE"
                  },
                  "appliedCouponId": {
                    "type": "string",
                    "example": "cpm_xyz123"
                  },
                  "razorpay_order_id": {
                    "type": "string",
                    "example": "order_Kxyz123",
                    "description": "Required when paymentMethod is ONLINE"
                  },
                  "razorpay_payment_id": {
                    "type": "string",
                    "example": "pay_Kabc456",
                    "description": "Required when paymentMethod is ONLINE"
                  },
                  "razorpay_signature": {
                    "type": "string",
                    "example": "e9a0...32f",
                    "description": "Required when paymentMethod is ONLINE"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "201": {
            "description": "Order created successfully",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/user/orders/{id}": {
      "get": {
        "tags": [
          "Customer-User"
        ],
        "summary": "Track Single Order",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Order details",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      },
      "patch": {
        "tags": [
          "Customer-User"
        ],
        "summary": "Cancel User Order (Auto-Refund for Paid Orders)",
        "description": "Cancels an order placed by the user if it is in PENDING or PLACED status (before the kitchen begins food preparation). If the cancelled order was paid online, the system automatically creates a refund request in the Superadmin refund management queue with an informative auto-submission message.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string",
              "example": "ord_12345"
            },
            "description": "Order ID to cancel"
          }
        ],
        "requestBody": {
          "required": false,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "properties": {
                  "ticketId": {
                    "type": "string",
                    "example": "tkt_9876",
                    "description": "Optional support ticket ID associated with the cancellation"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Order cancelled successfully and auto-refund initiated if paid",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Order cancelled successfully"
                    },
                    "data": {
                      "type": "object",
                      "properties": {
                        "id": {
                          "type": "string",
                          "example": "ord_12345"
                        },
                        "status": {
                          "type": "string",
                          "example": "CANCELLED"
                        },
                        "isPaid": {
                          "type": "boolean",
                          "example": true
                        },
                        "refund": {
                          "type": "object",
                          "properties": {
                            "id": {
                              "type": "string",
                              "example": "ref_5566"
                            },
                            "amount": {
                              "type": "number",
                              "example": 350
                            },
                            "status": {
                              "type": "string",
                              "example": "PROCESSING"
                            },
                            "reason": {
                              "type": "string",
                              "example": "Order #ord_12345 was cancelled by customer prior to preparation. Auto-submitted for refund processing."
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Order cannot be cancelled (e.g. already preparing or delivered)",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized"
          },
          "404": {
            "description": "Order not found"
          }
        }
      }
    },
    "/api/user/orders/initiate-payment": {
      "post": {
        "tags": [
          "Customer-User"
        ],
        "summary": "Initiate Razorpay Online Payment for Order",
        "description": "Initializes a Razorpay order before placing the final order in the database. Returns razorpayOrderId and amount.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "totalAmount"
                ],
                "properties": {
                  "totalAmount": {
                    "type": "number",
                    "example": 300
                  },
                  "sellerId": {
                    "type": "string",
                    "example": "sel_123"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Razorpay order initialized",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "data": {
                      "type": "object",
                      "properties": {
                        "razorpayOrderId": {
                          "type": "string",
                          "example": "order_Kxyz123"
                        },
                        "amount": {
                          "type": "number",
                          "example": 30000
                        },
                        "currency": {
                          "type": "string",
                          "example": "INR"
                        },
                        "keyId": {
                          "type": "string",
                          "example": "rzp_test_TX4MPQgJuetMFP"
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    },
    "/api/user/orders/verify": {
      "post": {
        "tags": [
          "Customer-User"
        ],
        "summary": "Verify Razorpay Payment for Order",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "razorpay_order_id",
                  "razorpay_payment_id",
                  "razorpay_signature",
                  "orderId"
                ],
                "properties": {
                  "razorpay_order_id": {
                    "type": "string"
                  },
                  "razorpay_payment_id": {
                    "type": "string"
                  },
                  "razorpay_signature": {
                    "type": "string"
                  },
                  "orderId": {
                    "type": "string"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Payment verified and order confirmed",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/user/orders/stream": {
      "get": {
        "tags": [
          "Customer-User"
        ],
        "summary": "Live Real-Time Order Stream (Server-Sent Events / SSE)",
        "description": "Establishes a real-time event stream (`text/event-stream`) to receive instant push updates when user orders are accepted, preparing, out for delivery, delivered, or cancelled without polling.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "Active SSE stream emitting 'order' and 'connected' events",
            "content": {
              "text/event-stream": {
                "schema": {
                  "type": "string",
                  "example": "event: order\ndata: {\"event\":\"ORDER_UPDATED\",\"orderId\":\"ord_123\",\"status\":\"OUT_FOR_DELIVERY\"}\n\n"
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized"
          }
        }
      }
    },
    "/api/user/orders/{id}/review": {
      "post": {
        "tags": [
          "Customer-User"
        ],
        "summary": "Review Food Order",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "rating"
                ],
                "properties": {
                  "rating": {
                    "type": "number",
                    "minimum": 1,
                    "maximum": 5,
                    "example": 5
                  },
                  "review": {
                    "type": "string",
                    "example": "Delicious authentic biryani, fast delivery!"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Review submitted",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      },
      "get": {
        "tags": [
          "Customer-User"
        ],
        "summary": "Get Order Review & Ratings",
        "description": "Retrieves submitted overall review, star rating, and individual item ratings for a completed food order.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string",
              "example": "ord_12345"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Review details",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "data": {
                      "type": "object",
                      "properties": {
                        "rating": {
                          "type": "number",
                          "example": 5
                        },
                        "comment": {
                          "type": "string",
                          "example": "Amazing food quality and super fast delivery!"
                        },
                        "itemRatings": {
                          "type": "array",
                          "items": {
                            "type": "object",
                            "properties": {
                              "menuItemId": {
                                "type": "string",
                                "example": "item_123"
                              },
                              "rating": {
                                "type": "number",
                                "example": 5
                              },
                              "comment": {
                                "type": "string",
                                "example": "Perfect spicy flavor"
                              }
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "404": {
            "description": "Review not found"
          }
        }
      }
    },
    "/api/user/bookings": {
      "get": {
        "tags": [
          "Customer-User"
        ],
        "summary": "Customer Room Bookings",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "Bookings list",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      },
      "post": {
        "tags": [
          "Customer-User"
        ],
        "summary": "Create Room Booking",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "roomId",
                  "startDate",
                  "endDate"
                ],
                "properties": {
                  "roomId": {
                    "type": "string"
                  },
                  "startDate": {
                    "type": "string",
                    "format": "date",
                    "example": "2026-10-01"
                  },
                  "endDate": {
                    "type": "string",
                    "format": "date",
                    "example": "2026-10-31"
                  },
                  "guestsCount": {
                    "type": "integer",
                    "default": 1
                  }
                }
              }
            }
          }
        },
        "responses": {
          "201": {
            "description": "Booking created",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/user/bookings/{id}/pay": {
      "post": {
        "tags": [
          "Customer-User"
        ],
        "summary": "Initiate Booking Payment",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Razorpay order initialized",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/user/bookings/{id}/verify": {
      "post": {
        "tags": [
          "Customer-User"
        ],
        "summary": "Verify Booking Payment",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object"
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Booking confirmed",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/seller/profile": {
      "get": {
        "tags": [
          "Seller-Profile"
        ],
        "summary": "Get Merchant Profile",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "Seller profile data",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      },
      "put": {
        "tags": [
          "Seller-Profile"
        ],
        "summary": "Update Merchant Profile",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "properties": {
                  "businessName": {
                    "type": "string",
                    "example": "Spice Symphony Cloud Hub"
                  },
                  "phone": {
                    "type": "string",
                    "example": "9876543210"
                  },
                  "city": {
                    "type": "string",
                    "example": "Pune"
                  },
                  "pincode": {
                    "type": "string",
                    "example": "411038"
                  },
                  "infoAddress": {
                    "type": "string",
                    "example": "Kothrud, Pune"
                  },
                  "latitude": {
                    "type": "number",
                    "example": 18.5074
                  },
                  "longitude": {
                    "type": "number",
                    "example": 73.8077
                  },
                  "isLocationPinned": {
                    "type": "boolean",
                    "example": true
                  },
                  "upiId": {
                    "type": "string",
                    "example": "merchant@okhdfcbank"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Profile updated",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      },
      "post": {
        "tags": [
          "Seller-Profile"
        ],
        "summary": "Initialize Seller Profile (POST)",
        "description": "Initializes a new merchant profile record.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object"
              }
            }
          }
        },
        "responses": {
          "201": {
            "description": "Seller profile initialized",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      },
      "patch": {
        "tags": [
          "Seller-Profile"
        ],
        "summary": "Partial Update Seller Profile (PATCH)",
        "description": "Updates specific merchant profile fields such as contact phone, business address, GPS pin.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object"
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Seller profile updated",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/seller/profile/status": {
      "get": {
        "tags": [
          "Seller-Profile"
        ],
        "summary": "Get Store Online/Offline Switch",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "Online status",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      },
      "put": {
        "tags": [
          "Seller-Profile"
        ],
        "summary": "Toggle Store Online/Offline",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "isOnline"
                ],
                "properties": {
                  "isOnline": {
                    "type": "boolean",
                    "example": true
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Online status updated",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/seller/profile/{id}": {
      "get": {
        "tags": [
          "Seller-Profile"
        ],
        "summary": "Fetch Public Merchant Profile by ID",
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Seller details",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/seller/dashboard/overview": {
      "get": {
        "tags": [
          "Seller-Profile"
        ],
        "summary": "Seller Dashboard Analytics Overview",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "Dashboard metrics (sales, active orders, ratings)",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/seller/dashboard/status": {
      "get": {
        "tags": [
          "Seller-Profile"
        ],
        "summary": "Seller Verification & Subscriptions Status",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "Active subscriptions, stacked validity dates, category verification status",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/seller/dashboard/offers": {
      "get": {
        "tags": [
          "Seller-Profile"
        ],
        "summary": "List Store Custom Offers",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "Offers list",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      },
      "post": {
        "tags": [
          "Seller-Profile"
        ],
        "summary": "Create Store Custom Offer",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "title",
                  "discountPercentage",
                  "minOrderValue"
                ],
                "properties": {
                  "title": {
                    "type": "string",
                    "example": "Flat 20% Off"
                  },
                  "discountPercentage": {
                    "type": "number",
                    "example": 20
                  },
                  "minOrderValue": {
                    "type": "number",
                    "example": 300
                  },
                  "maxDiscountAmount": {
                    "type": "number",
                    "example": 60
                  }
                }
              }
            }
          }
        },
        "responses": {
          "201": {
            "description": "Offer created",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      },
      "put": {
        "tags": [
          "Seller-Profile"
        ],
        "summary": "Update Store Offer (PUT)",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object"
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Offer updated",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      },
      "delete": {
        "tags": [
          "Seller-Profile"
        ],
        "summary": "Delete Store Offer (DELETE)",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "query",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Offer deleted",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/seller/dashboard/offers/{id}": {
      "put": {
        "tags": [
          "Seller-Profile"
        ],
        "summary": "Update Store Offer",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object"
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Offer updated",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      },
      "delete": {
        "tags": [
          "Seller-Profile"
        ],
        "summary": "Delete Store Offer",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Offer deleted",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/seller/reapply": {
      "get": {
        "tags": [
          "Seller-Profile"
        ],
        "summary": "Get Reapplication & Verification Details",
        "description": "Retrieve the current seller verification status, admin rejection notes/remarks, and existing uploaded documents to display in the mobile reapply screen.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "Reapplication details retrieved successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Seller application reapply/revision details retrieved successfully."
                    },
                    "data": {
                      "type": "object",
                      "properties": {
                        "id": {
                          "type": "string",
                          "example": "cm123abc456"
                        },
                        "businessName": {
                          "type": "string",
                          "example": "Spice Delight Cloud Kitchen"
                        },
                        "businessCategory": {
                          "type": "string",
                          "enum": [
                            "FOOD",
                            "PROPERTY",
                            "BOTH"
                          ],
                          "example": "FOOD"
                        },
                        "verificationStatus": {
                          "type": "string",
                          "enum": [
                            "PENDING",
                            "APPROVED",
                            "REJECTED",
                            "REVISION"
                          ],
                          "example": "REJECTED"
                        },
                        "verificationNote": {
                          "type": "string",
                          "example": "FSSAI certificate is blurry and light bill is older than 3 months. Please re-upload clear copies."
                        },
                        "foodVerificationStatus": {
                          "type": "string",
                          "enum": [
                            "PENDING",
                            "APPROVED",
                            "REJECTED"
                          ],
                          "example": "REJECTED"
                        },
                        "propertyVerificationStatus": {
                          "type": "string",
                          "enum": [
                            "PENDING",
                            "APPROVED",
                            "REJECTED"
                          ],
                          "example": "PENDING"
                        },
                        "addressLocality": {
                          "type": "string",
                          "example": "Shop 4, Kothrud, Pune - 411038"
                        },
                        "adhaarUrl": {
                          "type": "string",
                          "example": "https://res.cloudinary.com/demo/image/upload/v1/adhaar.jpg"
                        },
                        "fssaiUrl": {
                          "type": "string",
                          "example": "https://res.cloudinary.com/demo/image/upload/v1/fssai.pdf"
                        },
                        "lightBillUrl": {
                          "type": "string",
                          "example": "https://res.cloudinary.com/demo/image/upload/v1/lightbill.jpg"
                        },
                        "passbookUrl": {
                          "type": "string",
                          "example": "https://res.cloudinary.com/demo/image/upload/v1/passbook.jpg"
                        },
                        "kitchenImages": {
                          "type": "array",
                          "items": {
                            "type": "string"
                          },
                          "example": [
                            "https://res.cloudinary.com/demo/image/upload/v1/k1.jpg"
                          ]
                        },
                        "cuisineImages": {
                          "type": "array",
                          "items": {
                            "type": "string"
                          },
                          "example": [
                            "https://res.cloudinary.com/demo/image/upload/v1/c1.jpg"
                          ]
                        },
                        "roomImages": {
                          "type": "array",
                          "items": {
                            "type": "string"
                          },
                          "example": []
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized - SELLER session required"
          },
          "404": {
            "description": "Seller profile not found"
          }
        }
      },
      "post": {
        "tags": [
          "Seller-Profile"
        ],
        "summary": "Reapply / Resubmit Seller Application (Multipart Form-Data)",
        "description": "Allows a seller whose application was REJECTED or requested for REVISION to re-upload required documents, update address/business name, and re-submit for admin verification.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "multipart/form-data": {
              "schema": {
                "type": "object",
                "properties": {
                  "businessName": {
                    "type": "string",
                    "description": "Updated Business Name",
                    "example": "Spice Delight Cloud Kitchen"
                  },
                  "businessAddress": {
                    "type": "string",
                    "description": "Updated Business Address",
                    "example": "Shop 4, Green Avenue, Kothrud, Pune"
                  },
                  "adhaarFrontFile": {
                    "type": "string",
                    "format": "binary",
                    "description": "Aadhaar Card Front Photo"
                  },
                  "adhaarBackFile": {
                    "type": "string",
                    "format": "binary",
                    "description": "Aadhaar Card Back Photo"
                  },
                  "adhaarFile": {
                    "type": "string",
                    "format": "binary",
                    "description": "Identity / PAN Card document fallback"
                  },
                  "fssaiFile": {
                    "type": "string",
                    "format": "binary",
                    "description": "FSSAI Certificate (Mandatory for Food)"
                  },
                  "lightBillFile": {
                    "type": "string",
                    "format": "binary",
                    "description": "Electricity / Utility Bill"
                  },
                  "passbookFile": {
                    "type": "string",
                    "format": "binary",
                    "description": "Bank Passbook / Cancelled Cheque"
                  },
                  "kitchenImage_0": {
                    "type": "string",
                    "format": "binary",
                    "description": "Kitchen Photo 1"
                  },
                  "kitchenImage_1": {
                    "type": "string",
                    "format": "binary",
                    "description": "Kitchen Photo 2"
                  },
                  "cuisineImage_0": {
                    "type": "string",
                    "format": "binary",
                    "description": "Cuisine/Dish Photo 1"
                  },
                  "cuisineImage_1": {
                    "type": "string",
                    "format": "binary",
                    "description": "Cuisine/Dish Photo 2"
                  },
                  "roomImage_0": {
                    "type": "string",
                    "format": "binary",
                    "description": "Room/Property Photo 1 (for Property/Both)"
                  },
                  "roomImage_1": {
                    "type": "string",
                    "format": "binary",
                    "description": "Room/Property Photo 2 (for Property/Both)"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Application resubmitted successfully. Verification status set to PENDING.",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Seller application re-submitted successfully! Your application is now under review."
                    },
                    "data": {
                      "type": "object",
                      "properties": {
                        "id": {
                          "type": "string",
                          "example": "cm123abc456"
                        },
                        "businessName": {
                          "type": "string",
                          "example": "Spice Delight Cloud Kitchen"
                        },
                        "verificationStatus": {
                          "type": "string",
                          "example": "PENDING"
                        },
                        "verificationNote": {
                          "type": "string",
                          "nullable": true,
                          "example": null
                        },
                        "foodVerificationStatus": {
                          "type": "string",
                          "example": "PENDING"
                        },
                        "propertyVerificationStatus": {
                          "type": "string",
                          "example": "PENDING"
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Profile already approved or invalid parameters"
          },
          "401": {
            "description": "Unauthorized"
          }
        }
      }
    },
    "/api/seller/revision": {
      "get": {
        "tags": [
          "Seller-Profile"
        ],
        "summary": "Get Verification Revision Details (Alias)",
        "description": "Alias endpoint to retrieve the current seller verification status, admin rejection notes, and existing uploaded documents.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "Revision notes and required fields",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      },
      "post": {
        "tags": [
          "Seller-Profile"
        ],
        "summary": "Resubmit KYC Documents for Revision (Multipart Form-Data)",
        "description": "Submit updated documents after admin requests revisions or marks application as REJECTED/REVISION.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "multipart/form-data": {
              "schema": {
                "type": "object",
                "properties": {
                  "businessName": {
                    "type": "string",
                    "example": "Spice Kitchen"
                  },
                  "businessAddress": {
                    "type": "string",
                    "example": "Shop 12, FC Road, Pune"
                  },
                  "adhaarFrontFile": {
                    "type": "string",
                    "format": "binary"
                  },
                  "adhaarBackFile": {
                    "type": "string",
                    "format": "binary"
                  },
                  "fssaiFile": {
                    "type": "string",
                    "format": "binary"
                  },
                  "lightBillFile": {
                    "type": "string",
                    "format": "binary"
                  },
                  "passbookFile": {
                    "type": "string",
                    "format": "binary"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Documents resubmitted for admin review",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/seller/category-application": {
      "post": {
        "tags": [
          "Seller-Profile"
        ],
        "summary": "Apply for Additional Business Category",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "category"
                ],
                "properties": {
                  "category": {
                    "type": "string",
                    "enum": [
                      "FOOD",
                      "PROPERTY",
                      "BOTH"
                    ],
                    "example": "PROPERTY"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Application submitted",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/seller/menu": {
      "get": {
        "tags": [
          "Seller-Food-Menu"
        ],
        "summary": "List Seller Menu Items",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "Menu list",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      },
      "post": {
        "tags": [
          "Seller-Food-Menu"
        ],
        "summary": "Add New Menu Item",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "name",
                  "price",
                  "category"
                ],
                "properties": {
                  "name": {
                    "type": "string",
                    "example": "Hyderabadi Chicken Biryani"
                  },
                  "description": {
                    "type": "string",
                    "example": "Aromatic basmati rice cooked with tender spices."
                  },
                  "price": {
                    "type": "number",
                    "example": 280
                  },
                  "category": {
                    "type": "string",
                    "example": "Biryani"
                  },
                  "isVeg": {
                    "type": "boolean",
                    "example": false
                  },
                  "imageUrl": {
                    "type": "string",
                    "example": "https://example.com/biryani.jpg"
                  },
                  "isAvailable": {
                    "type": "boolean",
                    "default": true
                  }
                }
              }
            }
          }
        },
        "responses": {
          "201": {
            "description": "Menu item created",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/seller/menu/{id}": {
      "get": {
        "tags": [
          "Seller-Food-Menu"
        ],
        "summary": "Get Single Menu Item",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Menu item details",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      },
      "put": {
        "tags": [
          "Seller-Food-Menu"
        ],
        "summary": "Update Menu Item",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object"
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Menu item updated",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      },
      "delete": {
        "tags": [
          "Seller-Food-Menu"
        ],
        "summary": "Delete Menu Item",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Menu item deleted",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      },
      "patch": {
        "tags": [
          "Seller-Food-Menu"
        ],
        "summary": "Fast Toggle Item Stock / Price (PATCH)",
        "description": "Instantly toggle dish in-stock availability (`isAvailable: false`) or quick update price.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string",
              "example": "item_001"
            }
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "properties": {
                  "isAvailable": {
                    "type": "boolean",
                    "example": false
                  },
                  "price": {
                    "type": "number",
                    "example": 250
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Menu item updated",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/seller/menu/pincodes": {
      "get": {
        "tags": [
          "Seller-Food-Menu"
        ],
        "summary": "List Serviceable Delivery Pincodes",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "Pincodes list",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      },
      "post": {
        "tags": [
          "Seller-Food-Menu"
        ],
        "summary": "Add Serviceable Pincode",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "pincode"
                ],
                "properties": {
                  "pincode": {
                    "type": "string",
                    "example": "411038"
                  },
                  "areaName": {
                    "type": "string",
                    "example": "Kothrud"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "201": {
            "description": "Pincode added",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/seller/menu/pincodes/{id}": {
      "delete": {
        "tags": [
          "Seller-Food-Menu"
        ],
        "summary": "Remove Serviceable Pincode",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Pincode removed",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/seller/meal-plans": {
      "get": {
        "tags": [
          "Seller-Meal-Plans"
        ],
        "summary": "List Seller Meal Plans",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "Meal plans list",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      },
      "post": {
        "tags": [
          "Seller-Meal-Plans"
        ],
        "summary": "Create Subscription Meal Plan",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "name",
                  "price",
                  "durationDays"
                ],
                "properties": {
                  "name": {
                    "type": "string",
                    "example": "Monthly North Indian Thali"
                  },
                  "description": {
                    "type": "string",
                    "example": "2 Roti, Sabji, Dal, Rice, Salad daily"
                  },
                  "price": {
                    "type": "number",
                    "example": 3600
                  },
                  "durationDays": {
                    "type": "integer",
                    "example": 30
                  },
                  "mealsPerDay": {
                    "type": "integer",
                    "default": 1
                  },
                  "isVeg": {
                    "type": "boolean",
                    "default": true
                  }
                }
              }
            }
          }
        },
        "responses": {
          "201": {
            "description": "Meal plan created",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      },
      "delete": {
        "tags": [
          "Seller-Meal-Plans"
        ],
        "summary": "Delete Meal Plan (Query Param ID)",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "query",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Meal plan deleted",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      },
      "patch": {
        "tags": [
          "Seller-Meal-Plans"
        ],
        "summary": "Partial Update Meal Plan (PATCH)",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object"
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Meal plan updated",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/seller/meal-plans/{id}": {
      "get": {
        "tags": [
          "Seller-Meal-Plans"
        ],
        "summary": "Get Meal Plan Details",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Meal plan details",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      },
      "put": {
        "tags": [
          "Seller-Meal-Plans"
        ],
        "summary": "Update Meal Plan",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object"
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Meal plan updated",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      },
      "delete": {
        "tags": [
          "Seller-Meal-Plans"
        ],
        "summary": "Delete Meal Plan (Safe Active Subscriber Check)",
        "description": "Permanently deletes a meal plan. If there are active customer subscriptions on this plan, deletion is blocked and returns 400. Inactivate the plan instead so no new users subscribe.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Meal plan deleted successfully",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          },
          "400": {
            "description": "Cannot delete plan because active subscribers exist (must inactivate first)",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                }
              }
            }
          },
          "404": {
            "description": "Meal plan not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                }
              }
            }
          }
        }
      },
      "patch": {
        "tags": [
          "Seller-Meal-Plans"
        ],
        "summary": "Partial Update Meal Plan by ID (PATCH)",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object"
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Meal plan updated",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/seller/meal-plans/{id}/status": {
      "patch": {
        "tags": [
          "Seller-Meal-Plans"
        ],
        "summary": "Activate or Inactivate Meal Subscription Plan",
        "description": "Toggles or sets the meal subscription plan status between 'Live' (active and visible to customers) and 'Inactive' (hidden from customers so no new users can subscribe).",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ],
        "requestBody": {
          "required": false,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "properties": {
                  "status": {
                    "type": "string",
                    "enum": [
                      "Live",
                      "Inactive"
                    ],
                    "example": "Inactive"
                  },
                  "isActive": {
                    "type": "boolean",
                    "example": false
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Meal plan status updated successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Meal subscription plan inactivated successfully. It is now hidden from users."
                    },
                    "data": {
                      "type": "object",
                      "properties": {
                        "id": {
                          "type": "string"
                        },
                        "name": {
                          "type": "string"
                        },
                        "status": {
                          "type": "string",
                          "example": "Inactive"
                        },
                        "isActive": {
                          "type": "boolean",
                          "example": false
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Invalid request or Plan ID missing",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                }
              }
            }
          },
          "404": {
            "description": "Meal plan not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                }
              }
            }
          }
        }
      },
      "put": {
        "tags": [
          "Seller-Meal-Plans"
        ],
        "summary": "Toggle Meal Plan Status (PUT)",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "properties": {
                  "status": {
                    "type": "string"
                  },
                  "isActive": {
                    "type": "boolean"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Meal plan status updated",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/seller/rooms": {
      "get": {
        "tags": [
          "Seller-Rooms"
        ],
        "summary": "List Landlord Room Listings",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "Rooms list",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      },
      "post": {
        "tags": [
          "Seller-Rooms"
        ],
        "summary": "Create Room Listing",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "title",
                  "monthlyRent",
                  "depositAmount",
                  "city"
                ],
                "properties": {
                  "title": {
                    "type": "string",
                    "example": "Spacious 1BHK in Viman Nagar"
                  },
                  "description": {
                    "type": "string",
                    "example": "Fully furnished with high-speed WiFi and power backup."
                  },
                  "monthlyRent": {
                    "type": "number",
                    "example": 18000
                  },
                  "depositAmount": {
                    "type": "number",
                    "example": 36000
                  },
                  "roomType": {
                    "type": "string",
                    "enum": [
                      "1BHK",
                      "2BHK",
                      "SINGLE_ROOM",
                      "SHARED"
                    ],
                    "example": "1BHK"
                  },
                  "furnishingStatus": {
                    "type": "string",
                    "enum": [
                      "FURNISHED",
                      "SEMI_FURNISHED",
                      "UNFURNISHED"
                    ],
                    "example": "FURNISHED"
                  },
                  "city": {
                    "type": "string",
                    "example": "Pune"
                  },
                  "pincode": {
                    "type": "string",
                    "example": "411014"
                  },
                  "address": {
                    "type": "string",
                    "example": "Plot 18, Clover Park, Viman Nagar"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "201": {
            "description": "Room listing created",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      },
      "delete": {
        "tags": [
          "Seller-Rooms"
        ],
        "summary": "Delete Room Listing (DELETE)",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "query",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Room deleted",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      },
      "patch": {
        "tags": [
          "Seller-Rooms"
        ],
        "summary": "Partial Update Room Listing / Toggle Availability (PATCH)",
        "description": "Instantly toggle room listing availability (`isAvailable: false` or `isAvailable: true`), update pricing, description, capacity, or amenities.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "roomId"
                ],
                "properties": {
                  "roomId": {
                    "type": "string",
                    "example": "cly1234567890"
                  },
                  "isAvailable": {
                    "type": "boolean",
                    "description": "Toggle room rental availability ON (true) or OFF (false)",
                    "example": false
                  },
                  "title": {
                    "type": "string",
                    "example": "Cozy 1BHK Studio Room"
                  },
                  "price": {
                    "type": "number",
                    "example": 7500
                  },
                  "description": {
                    "type": "string"
                  },
                  "capacity": {
                    "type": "number",
                    "example": 2
                  },
                  "floor": {
                    "type": "string",
                    "example": "2nd Floor"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Room updated successfully",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          },
          "400": {
            "$ref": "#/components/schemas/ErrorResponse"
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "404": {
            "$ref": "#/components/responses/NotFound"
          }
        }
      }
    },
    "/api/seller/rooms/{id}": {
      "get": {
        "tags": [
          "Seller-Rooms"
        ],
        "summary": "Get Room Details",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Room details",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      },
      "put": {
        "tags": [
          "Seller-Rooms"
        ],
        "summary": "Update Room Listing",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object"
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Room updated",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      },
      "delete": {
        "tags": [
          "Seller-Rooms"
        ],
        "summary": "Delete Room Listing",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Room deleted",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      },
      "patch": {
        "tags": [
          "Seller-Rooms"
        ],
        "summary": "Partial Update Room by ID / Toggle Availability (PATCH)",
        "description": "Partially update room listing attributes or toggle rental availability (`isAvailable: boolean`) by room ID.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            },
            "description": "Unique Room ID"
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "properties": {
                  "isAvailable": {
                    "type": "boolean",
                    "description": "Toggle room rental availability ON (true) or OFF (false)",
                    "example": true
                  },
                  "title": {
                    "type": "string",
                    "example": "Deluxe Master Bedroom"
                  },
                  "price": {
                    "type": "number",
                    "example": 9000
                  },
                  "capacity": {
                    "type": "number",
                    "example": 2
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Room updated successfully",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          },
          "400": {
            "$ref": "#/components/schemas/ErrorResponse"
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "404": {
            "$ref": "#/components/responses/NotFound"
          }
        }
      }
    },
    "/api/seller/rooms/bookings": {
      "get": {
        "tags": [
          "Seller-Rooms"
        ],
        "summary": "List Tenant Bookings for Landlord",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "Bookings list",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      },
      "patch": {
        "tags": [
          "Seller-Rooms"
        ],
        "summary": "Update Room Booking Status (PATCH)",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "bookingId",
                  "status"
                ],
                "properties": {
                  "bookingId": {
                    "type": "string",
                    "example": "bkg_123"
                  },
                  "status": {
                    "type": "string",
                    "enum": [
                      "CONFIRMED",
                      "CANCELLED",
                      "COMPLETED"
                    ],
                    "example": "CONFIRMED"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Booking status updated",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/seller/orders/stream": {
      "get": {
        "tags": [
          "Seller-Orders"
        ],
        "summary": "Live Real-Time Kitchen Order Stream (Server-Sent Events / SSE)",
        "description": "Establishes a persistent Server-Sent Events stream (`text/event-stream`) to instantly push new customer incoming orders, cancellations, and status transitions to the kitchen without client polling.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "Active SSE stream emitting 'order', 'connected', and heartbeat events",
            "content": {
              "text/event-stream": {
                "schema": {
                  "type": "string",
                  "example": "event: order\ndata: {\"event\":\"ORDER_CREATED\",\"order\":{...},\"orderId\":\"ord_abc\",\"status\":\"PENDING\"}\n\n"
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized - SELLER role required"
          }
        }
      }
    },
    "/api/seller/orders": {
      "get": {
        "tags": [
          "Seller-Orders"
        ],
        "summary": "Live Orders & Order History",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "status",
            "in": "query",
            "schema": {
              "type": "string",
              "enum": [
                "PENDING",
                "ACCEPTED",
                "PREPARING",
                "READY_FOR_PICKUP",
                "OUT_FOR_DELIVERY",
                "DELIVERED",
                "CANCELLED"
              ]
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Orders list",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/seller/orders/{orderId}": {
      "get": {
        "tags": [
          "Seller-Orders"
        ],
        "summary": "Get Order Details",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "orderId",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Order details",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      },
      "put": {
        "tags": [
          "Seller-Orders"
        ],
        "summary": "Update Order Status",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "orderId",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "status"
                ],
                "properties": {
                  "status": {
                    "type": "string",
                    "enum": [
                      "ACCEPTED",
                      "PREPARING",
                      "READY_FOR_PICKUP",
                      "COMPLETED",
                      "CANCELLED"
                    ]
                  },
                  "cancellationReason": {
                    "type": "string"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Order status updated",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      },
      "patch": {
        "tags": [
          "Seller-Orders"
        ],
        "summary": "Kitchen Update Order Status (Accept / Reject with Auto-Refund / Prep)",
        "description": "Kitchen updates order milestone: `ACCEPTED`, `PREPARING`, `READY_FOR_PICKUP`, `REJECTED`, `DELIVERED`, `CANCELLED`. If a paid order is rejected, auto-submits a refund request to Superadmin.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "orderId",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string",
              "example": "ord_123"
            }
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "status"
                ],
                "properties": {
                  "status": {
                    "type": "string",
                    "enum": [
                      "ACCEPTED",
                      "PREPARING",
                      "READY_FOR_PICKUP",
                      "REJECTED",
                      "DELIVERED",
                      "CANCELLED"
                    ],
                    "example": "ACCEPTED"
                  },
                  "rejectReason": {
                    "type": "string",
                    "example": "Item out of stock"
                  },
                  "preparationTime": {
                    "type": "integer",
                    "example": 25,
                    "description": "Estimated prep time in minutes"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Order status updated",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/seller/orders/{orderId}/assign": {
      "post": {
        "tags": [
          "Seller-Orders"
        ],
        "summary": "Assign Delivery Rider to Order",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "orderId",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "riderId"
                ],
                "properties": {
                  "riderId": {
                    "type": "string",
                    "example": "rdr_102"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Rider assigned",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      },
      "patch": {
        "tags": [
          "Seller-Orders"
        ],
        "summary": "Assign Rider to Live Order (PATCH)",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "orderId",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string",
              "example": "ord_123"
            }
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "riderId"
                ],
                "properties": {
                  "riderId": {
                    "type": "string",
                    "example": "rdr_456"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Rider assigned to order",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/seller/reviews": {
      "get": {
        "tags": [
          "Seller-Orders"
        ],
        "summary": "Customer Reviews for Seller",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "Reviews list",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/seller/reviews/{id}/reply": {
      "post": {
        "tags": [
          "Seller-Orders"
        ],
        "summary": "Reply to Customer Review",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "reply"
                ],
                "properties": {
                  "reply": {
                    "type": "string",
                    "example": "Thank you for the wonderful feedback! Looking forward to serving you again."
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Reply added",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/seller/delivery": {
      "get": {
        "tags": [
          "Seller-Delivery"
        ],
        "summary": "List In-House Delivery Riders",
        "description": "Retrieves all delivery agents registered under the authenticated seller, including active duty status, outstanding COD cash balance, vehicle details, and active pending delivery counts.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "Roster of delivery agents",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "data": {
                      "type": "object",
                      "properties": {
                        "deliveryPersons": {
                          "type": "array",
                          "items": {
                            "type": "object",
                            "properties": {
                              "id": {
                                "type": "string",
                                "example": "dp_101"
                              },
                              "userId": {
                                "type": "string",
                                "example": "usr_202"
                              },
                              "name": {
                                "type": "string",
                                "example": "Suresh Patil"
                              },
                              "phone": {
                                "type": "string",
                                "example": "9812345678"
                              },
                              "email": {
                                "type": "string",
                                "example": "suresh.rider@kitchen.com"
                              },
                              "vehicleType": {
                                "type": "string",
                                "example": "Motorcycle / Scooter"
                              },
                              "vehicleNumber": {
                                "type": "string",
                                "example": "MH-12-AB-1234"
                              },
                              "isActive": {
                                "type": "boolean",
                                "example": true
                              },
                              "outstandingBalance": {
                                "type": "number",
                                "example": 1250
                              },
                              "pendingDeliveriesCount": {
                                "type": "number",
                                "example": 2
                              },
                              "createdAt": {
                                "type": "string",
                                "format": "date-time"
                              },
                              "updatedAt": {
                                "type": "string",
                                "format": "date-time"
                              }
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized - SELLER role required"
          }
        }
      },
      "post": {
        "tags": [
          "Seller-Delivery"
        ],
        "summary": "Add In-House Delivery Rider",
        "description": "Registers a new in-house delivery rider account and creates their linked user credentials.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "name",
                  "phone",
                  "email",
                  "password"
                ],
                "properties": {
                  "name": {
                    "type": "string",
                    "example": "Suresh Patil"
                  },
                  "phone": {
                    "type": "string",
                    "example": "9812345678"
                  },
                  "email": {
                    "type": "string",
                    "example": "suresh.rider@kitchen.com"
                  },
                  "password": {
                    "type": "string",
                    "example": "RiderPass123!"
                  },
                  "vehicleType": {
                    "type": "string",
                    "example": "Motorcycle / Scooter"
                  },
                  "vehicleNumber": {
                    "type": "string",
                    "example": "MH-12-AB-1234"
                  },
                  "city": {
                    "type": "string",
                    "example": "Pune"
                  },
                  "pincode": {
                    "type": "string",
                    "example": "411038"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "201": {
            "description": "Delivery agent registered successfully",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          },
          "400": {
            "description": "Validation error or invalid phone/email format",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                }
              }
            }
          },
          "409": {
            "description": "Email address already registered to another account",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/seller/delivery/{id}": {
      "get": {
        "tags": [
          "Seller-Delivery"
        ],
        "summary": "Get Rider Details & Balance",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Rider details",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      },
      "put": {
        "tags": [
          "Seller-Delivery"
        ],
        "summary": "Edit Delivery Rider Details / Toggle Active Status",
        "description": "Updates delivery agent information (name, phone, email, optional new password, vehicle type/number) or toggles their active/inactive duty status.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "properties": {
                  "name": {
                    "type": "string",
                    "example": "Suresh R. Patil"
                  },
                  "phone": {
                    "type": "string",
                    "example": "9812345678"
                  },
                  "email": {
                    "type": "string",
                    "example": "suresh.new@kitchen.com"
                  },
                  "password": {
                    "type": "string",
                    "example": "NewSecret123!"
                  },
                  "vehicleType": {
                    "type": "string",
                    "example": "Electric Scooter"
                  },
                  "vehicleNumber": {
                    "type": "string",
                    "example": "MH-12-XY-9876"
                  },
                  "isActive": {
                    "type": "boolean",
                    "example": true
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Delivery agent updated successfully",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          },
          "400": {
            "description": "Invalid input or validation error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                }
              }
            }
          },
          "404": {
            "description": "Delivery agent not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                }
              }
            }
          },
          "409": {
            "description": "Email already taken by another user",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                }
              }
            }
          }
        }
      },
      "patch": {
        "tags": [
          "Seller-Delivery"
        ],
        "summary": "Patch Delivery Rider / Toggle Active Status",
        "description": "Partially updates delivery agent attributes or toggles `isActive` status.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "properties": {
                  "isActive": {
                    "type": "boolean",
                    "example": false
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Delivery agent updated successfully",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          },
          "404": {
            "description": "Delivery agent not found"
          }
        }
      },
      "delete": {
        "tags": [
          "Seller-Delivery"
        ],
        "summary": "Delete Delivery Rider Account",
        "description": "Permanently deletes the delivery agent account and linked user login. Deletion is strictly blocked if the agent has active pending deliveries or an outstanding COD cash balance.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Delivery agent deleted successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Delivery agent Suresh Patil deleted successfully."
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Cannot delete delivery agent due to active pending deliveries or outstanding COD cash balance",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": false
                    },
                    "message": {
                      "type": "string",
                      "example": "Cannot delete delivery agent: agent has active pending deliveries or an outstanding COD balance. Please reassign pending deliveries or settle balance first, or mark the agent as Inactive."
                    }
                  }
                }
              }
            }
          },
          "404": {
            "description": "Delivery agent not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/seller/delivery/{id}/collect": {
      "post": {
        "tags": [
          "Seller-Delivery"
        ],
        "summary": "Collect COD Cash from Delivery Rider",
        "description": "Records cash collected by the seller from the delivery agent, deducting from the agent's outstanding COD balance down to zero. Does not allow adding extra balance beyond platform tracking.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "amount"
                ],
                "properties": {
                  "amount": {
                    "type": "number",
                    "example": 1250
                  },
                  "description": {
                    "type": "string",
                    "example": "Cash handover to owner console"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Cash collected and balance deducted successfully",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          },
          "400": {
            "description": "Collection amount exceeds outstanding balance or is invalid"
          }
        }
      }
    },
    "/api/seller/delivery/{id}/transactions": {
      "get": {
        "tags": [
          "Seller-Delivery"
        ],
        "summary": "Rider Cash Ledger History",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Transactions ledger",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/seller/subscription/session": {
      "post": {
        "tags": [
          "Seller-Subscriptions"
        ],
        "summary": "Create Subscription Checkout Session (External Browser Handoff)",
        "description": "Validates the seller token and requested planId, returning the direct web payment checkout URL for launching in an external browser or custom tab.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "planId"
                ],
                "properties": {
                  "planId": {
                    "type": "string",
                    "example": "c4b69d9e-1234-4567-89ab-cdef01234567"
                  },
                  "token": {
                    "type": "string",
                    "example": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Checkout session generated successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Checkout session generated successfully"
                    },
                    "data": {
                      "type": "object",
                      "properties": {
                        "checkoutUrl": {
                          "type": "string",
                          "example": "https://dev.neocloudbites.com/seller/payment?token=...&planId=..."
                        },
                        "plan": {
                          "type": "object",
                          "properties": {
                            "id": {
                              "type": "string"
                            },
                            "name": {
                              "type": "string"
                            },
                            "price": {
                              "type": "number"
                            },
                            "durationMonths": {
                              "type": "number"
                            },
                            "category": {
                              "type": "string"
                            }
                          }
                        },
                        "seller": {
                          "type": "object",
                          "properties": {
                            "id": {
                              "type": "string"
                            },
                            "businessName": {
                              "type": "string"
                            },
                            "verificationStatus": {
                              "type": "string"
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "401": {
            "description": "Invalid or expired authentication token",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                }
              }
            }
          },
          "404": {
            "description": "Plan not found",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/seller/subscription/plans": {
      "get": {
        "tags": [
          "Seller-Subscriptions"
        ],
        "summary": "List Platform Subscription Plans",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "category",
            "in": "query",
            "schema": {
              "type": "string",
              "enum": [
                "FOOD",
                "PROPERTY",
                "BOTH"
              ],
              "example": "FOOD"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Subscription plans list",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/seller/subscription/create-order": {
      "post": {
        "tags": [
          "Seller-Subscriptions"
        ],
        "summary": "Create Razorpay Subscription Order",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "planId"
                ],
                "properties": {
                  "planId": {
                    "type": "string",
                    "example": "plan_food_monthly"
                  },
                  "couponCode": {
                    "type": "string",
                    "example": "GROW20"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Razorpay order initialized",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/seller/subscription/verify": {
      "post": {
        "tags": [
          "Seller-Subscriptions"
        ],
        "summary": "Verify & Activate Subscription Plan",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "razorpay_order_id",
                  "razorpay_payment_id",
                  "razorpay_signature",
                  "planId"
                ],
                "properties": {
                  "razorpay_order_id": {
                    "type": "string"
                  },
                  "razorpay_payment_id": {
                    "type": "string"
                  },
                  "razorpay_signature": {
                    "type": "string"
                  },
                  "planId": {
                    "type": "string"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Subscription activated successfully",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/seller/subscriptions/validate-coupon": {
      "post": {
        "tags": [
          "Seller-Subscriptions"
        ],
        "summary": "Validate Subscription Coupon",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "couponCode",
                  "planId"
                ],
                "properties": {
                  "couponCode": {
                    "type": "string",
                    "example": "SAVE50"
                  },
                  "planId": {
                    "type": "string"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Coupon validation result",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/seller/notifications": {
      "get": {
        "tags": [
          "Seller-Notifications"
        ],
        "summary": "Get Seller Notifications",
        "description": "Fetch real-time notifications for the authenticated seller including new orders, low stock items, delivery updates, meal subscriptions, customer reviews, and KYC alerts.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "category",
            "in": "query",
            "schema": {
              "type": "string",
              "enum": [
                "all",
                "orders",
                "stock",
                "delivery",
                "bookings",
                "reviews",
                "settlements",
                "system"
              ],
              "default": "all"
            },
            "description": "Filter notifications by category"
          },
          {
            "name": "severity",
            "in": "query",
            "schema": {
              "type": "string",
              "enum": [
                "all",
                "critical",
                "warning",
                "info",
                "success"
              ]
            },
            "description": "Filter notifications by severity level"
          },
          {
            "name": "limit",
            "in": "query",
            "schema": {
              "type": "integer",
              "default": 60
            },
            "description": "Maximum number of notifications to return"
          }
        ],
        "responses": {
          "200": {
            "description": "Seller notifications payload",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "data": {
                      "type": "object",
                      "properties": {
                        "unreadCount": {
                          "type": "integer",
                          "example": 4
                        },
                        "totalCount": {
                          "type": "integer",
                          "example": 28
                        },
                        "filteredCount": {
                          "type": "integer",
                          "example": 12
                        },
                        "countsByCategory": {
                          "type": "object",
                          "properties": {
                            "all": {
                              "type": "integer",
                              "example": 28
                            },
                            "orders": {
                              "type": "integer",
                              "example": 12
                            },
                            "stock": {
                              "type": "integer",
                              "example": 3
                            },
                            "delivery": {
                              "type": "integer",
                              "example": 5
                            },
                            "bookings": {
                              "type": "integer",
                              "example": 2
                            },
                            "reviews": {
                              "type": "integer",
                              "example": 4
                            },
                            "settlements": {
                              "type": "integer",
                              "example": 1
                            },
                            "system": {
                              "type": "integer",
                              "example": 1
                            }
                          }
                        },
                        "notifications": {
                          "type": "array",
                          "items": {
                            "type": "object",
                            "properties": {
                              "id": {
                                "type": "string",
                                "example": "ord-new-cm8190xyz"
                              },
                              "category": {
                                "type": "string",
                                "enum": [
                                  "orders",
                                  "stock",
                                  "delivery",
                                  "bookings",
                                  "reviews",
                                  "settlements",
                                  "system"
                                ],
                                "example": "orders"
                              },
                              "title": {
                                "type": "string",
                                "example": "New Order Received #ORD-90XYZ"
                              },
                              "message": {
                                "type": "string",
                                "example": "Order for ₹450 (3 items) received from Aman Sharma."
                              },
                              "details": {
                                "type": "string",
                                "example": "Payment: ONLINE • Status: Paid"
                              },
                              "timestamp": {
                                "type": "string",
                                "format": "date-time",
                                "example": "2026-09-26T10:15:00.000Z"
                              },
                              "timeAgo": {
                                "type": "string",
                                "example": "5m ago"
                              },
                              "isRead": {
                                "type": "boolean",
                                "example": false
                              },
                              "severity": {
                                "type": "string",
                                "enum": [
                                  "critical",
                                  "warning",
                                  "info",
                                  "success"
                                ],
                                "example": "success"
                              },
                              "actionLabel": {
                                "type": "string",
                                "example": "View Order"
                              },
                              "actionHref": {
                                "type": "string",
                                "example": "/orders?id=cm8190xyz"
                              },
                              "metadata": {
                                "type": "object"
                              }
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized / Missing Bearer token",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                }
              }
            }
          }
        }
      },
      "patch": {
        "tags": [
          "Seller-Notifications"
        ],
        "summary": "Mark Notification(s) as Read",
        "description": "Mark a single notification, multiple notifications, or all notifications as read.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": false,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "properties": {
                  "id": {
                    "type": "string",
                    "example": "ord-new-cm8190xyz",
                    "description": "Single notification ID to mark as read"
                  },
                  "ids": {
                    "type": "array",
                    "items": {
                      "type": "string"
                    },
                    "example": [
                      "ord-new-1",
                      "stock-2"
                    ],
                    "description": "Multiple IDs to mark as read"
                  },
                  "markAllRead": {
                    "type": "boolean",
                    "example": true,
                    "description": "Set true to mark all seller notifications as read"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Notifications marked as read",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      },
      "delete": {
        "tags": [
          "Seller-Notifications"
        ],
        "summary": "Clear All Seller Notifications",
        "description": "Permanently clears all active notifications for the authenticated seller.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "All notifications cleared permanently",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "All notifications cleared permanently"
                    },
                    "cleared": {
                      "type": "boolean",
                      "example": true
                    },
                    "clearedAt": {
                      "type": "string",
                      "example": "2026-10-15T05:00:00.000Z"
                    }
                  }
                }
              }
            }
          },
          "401": {
            "$ref": "#/components/responses/UnauthorizedError"
          }
        }
      }
    },
    "/api/seller/notifications/count": {
      "get": {
        "tags": [
          "Seller-Notifications"
        ],
        "summary": "Get Notification & Badge Count",
        "description": "Lightweight endpoint optimized for mobile app badge counters, bell icons, and background polling.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "Badge counters count summary",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "data": {
                      "type": "object",
                      "properties": {
                        "unreadCount": {
                          "type": "integer",
                          "example": 5
                        },
                        "pendingOrders": {
                          "type": "integer",
                          "example": 3
                        },
                        "lowStockItems": {
                          "type": "integer",
                          "example": 2
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    },
    "/api/seller/notifications/preferences": {
      "post": {
        "tags": [
          "Seller-Notifications"
        ],
        "summary": "Save Notification Preferences (POST)",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object"
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Preferences saved",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      },
      "put": {
        "tags": [
          "Seller-Notifications"
        ],
        "summary": "Update Notification Preferences (PUT)",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object"
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Preferences updated",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      },
      "get": {
        "tags": [
          "Seller-Notifications"
        ],
        "summary": "Get Notification Preferences (GET)",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "Preferences data",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/seller/notifications/{id}": {
      "patch": {
        "tags": [
          "Seller-Notifications"
        ],
        "summary": "Mark Single Notification as Read",
        "description": "Marks a specific notification ID as read.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            },
            "example": "ord-new-cm8190xyz"
          }
        ],
        "responses": {
          "200": {
            "description": "Notification marked read",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      },
      "delete": {
        "tags": [
          "Seller-Notifications"
        ],
        "summary": "Dismiss / Delete Notification",
        "description": "Dismisses a notification from the seller's active view.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            },
            "example": "ord-new-cm8190xyz"
          }
        ],
        "responses": {
          "200": {
            "description": "Notification dismissed",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/delivery/profile": {
      "get": {
        "tags": [
          "Delivery-Rider"
        ],
        "summary": "Rider Profile & Shift Status",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "Rider profile",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      },
      "put": {
        "tags": [
          "Delivery-Rider"
        ],
        "summary": "Update Rider Online / Duty Status",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "properties": {
                  "isAvailable": {
                    "type": "boolean",
                    "example": true
                  },
                  "currentLatitude": {
                    "type": "number",
                    "example": 18.5204
                  },
                  "currentLongitude": {
                    "type": "number",
                    "example": 73.8567
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Rider status updated",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      },
      "post": {
        "tags": [
          "Delivery-Rider"
        ],
        "summary": "Create / Update Delivery Rider Profile",
        "description": "Registers or updates rider duty availability, vehicle number, and phone.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "properties": {
                  "isOnline": {
                    "type": "boolean",
                    "example": true
                  },
                  "vehicleNumber": {
                    "type": "string",
                    "example": "MH-12-AB-1234"
                  },
                  "phone": {
                    "type": "string",
                    "example": "9876543210"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Rider profile updated",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/delivery/orders/stream": {
      "get": {
        "tags": [
          "Delivery-Rider"
        ],
        "summary": "Live Real-Time Delivery Task Stream (Server-Sent Events / SSE)",
        "description": "Establishes a real-time event stream (`text/event-stream`) to receive instant push alerts for newly available delivery orders and assigned task status changes without polling.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "Active SSE stream emitting 'order' and 'connected' events",
            "content": {
              "text/event-stream": {
                "schema": {
                  "type": "string",
                  "example": "event: order\ndata: {\"event\":\"ORDER_CREATED\",\"orderId\":\"ord_123\",\"deliveryPersonId\":null}\n\n"
                }
              }
            }
          },
          "401": {
            "description": "Unauthorized - DELIVERY role required"
          }
        }
      }
    },
    "/api/delivery/orders": {
      "get": {
        "tags": [
          "Delivery-Rider"
        ],
        "summary": "Assigned Delivery Orders",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "status",
            "in": "query",
            "schema": {
              "type": "string",
              "enum": [
                "ASSIGNED",
                "PICKED_UP",
                "DELIVERED",
                "ALL"
              ],
              "default": "ALL"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Assigned orders list",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/delivery/orders/{id}": {
      "get": {
        "tags": [
          "Delivery-Rider"
        ],
        "summary": "Get Delivery Task Details",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Delivery order details with pickup and customer location",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      },
      "put": {
        "tags": [
          "Delivery-Rider"
        ],
        "summary": "Update Delivery Progress",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "status"
                ],
                "properties": {
                  "status": {
                    "type": "string",
                    "enum": [
                      "PICKED_UP",
                      "OUT_FOR_DELIVERY",
                      "DELIVERED",
                      "FAILED"
                    ],
                    "example": "DELIVERED"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Delivery status updated",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      },
      "patch": {
        "tags": [
          "Delivery-Rider"
        ],
        "summary": "Rider Update Order Delivery Status",
        "description": "Updates order delivery milestone: `PICKED_UP`, `OUT_FOR_DELIVERY`, `DELIVERED`, `CANCELLED`.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string",
              "example": "ord_12345"
            }
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "status"
                ],
                "properties": {
                  "status": {
                    "type": "string",
                    "enum": [
                      "PICKED_UP",
                      "OUT_FOR_DELIVERY",
                      "DELIVERED",
                      "CANCELLED"
                    ],
                    "example": "DELIVERED"
                  },
                  "latitude": {
                    "type": "number",
                    "example": 18.5204
                  },
                  "longitude": {
                    "type": "number",
                    "example": 73.8567
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Order status updated by rider",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/delivery/orders/{id}/pay": {
      "get": {
        "tags": [
          "Delivery-Rider"
        ],
        "summary": "Get Order COD Collection Amount",
        "description": "Returns the Cash On Delivery (COD) amount that must be collected from the customer.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string",
              "example": "ord_12345"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "COD collection details",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "data": {
                      "type": "object",
                      "properties": {
                        "orderId": {
                          "type": "string",
                          "example": "ord_12345"
                        },
                        "amountToCollect": {
                          "type": "number",
                          "example": 280
                        },
                        "isPaid": {
                          "type": "boolean",
                          "example": false
                        },
                        "paymentMethod": {
                          "type": "string",
                          "example": "COD"
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      },
      "post": {
        "tags": [
          "Delivery-Rider"
        ],
        "summary": "Rider Confirm COD Cash Collection",
        "description": "Confirms that the delivery rider has collected cash for a Cash-On-Delivery order upon successful handover.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string",
              "example": "ord_12345"
            }
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "amountCollected"
                ],
                "properties": {
                  "amountCollected": {
                    "type": "number",
                    "example": 280
                  },
                  "paymentMode": {
                    "type": "string",
                    "enum": [
                      "CASH",
                      "UPI"
                    ],
                    "example": "CASH"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "COD collection confirmed and recorded in rider ledger",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/delivery/transactions": {
      "get": {
        "tags": [
          "Delivery-Rider"
        ],
        "summary": "Rider Earnings & COD Settlement History",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "Rider transaction history",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/coupons": {
      "get": {
        "tags": [
          "Coupons-Discounts"
        ],
        "summary": "List Active Coupons",
        "responses": {
          "200": {
            "description": "Coupons list",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      },
      "post": {
        "tags": [
          "Coupons-Discounts"
        ],
        "summary": "Validate / Apply Coupon to Cart",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "code",
                  "cartTotal"
                ],
                "properties": {
                  "code": {
                    "type": "string",
                    "example": "FIRST50"
                  },
                  "cartTotal": {
                    "type": "number",
                    "example": 400
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Calculated discount amount",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/coupons/{id}": {
      "get": {
        "tags": [
          "Coupons-Discounts"
        ],
        "summary": "Get Coupon Details",
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Coupon details",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      },
      "put": {
        "tags": [
          "Coupons-Discounts"
        ],
        "summary": "Update Coupon",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object"
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Coupon updated",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      },
      "delete": {
        "tags": [
          "Coupons-Discounts"
        ],
        "summary": "Delete Coupon",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Coupon deleted",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/refunds": {
      "get": {
        "tags": [
          "Refunds-Disputes"
        ],
        "summary": "List Refund Requests",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "Refund requests",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      },
      "post": {
        "tags": [
          "Refunds-Disputes"
        ],
        "summary": "Raise Order Refund Request",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "orderId",
                  "reason"
                ],
                "properties": {
                  "orderId": {
                    "type": "string"
                  },
                  "reason": {
                    "type": "string",
                    "example": "Order arrived cold / spilled"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "201": {
            "description": "Refund ticket created",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/refunds/{id}": {
      "get": {
        "tags": [
          "Refunds-Disputes"
        ],
        "summary": "Get Refund Details",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Refund details",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      },
      "put": {
        "tags": [
          "Refunds-Disputes"
        ],
        "summary": "Update Refund Status",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object"
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Refund updated",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      },
      "patch": {
        "tags": [
          "Refunds-Disputes"
        ],
        "summary": "Update Refund Request Status (Superadmin / Support)",
        "description": "Updates a refund request status to `APPROVED`, `REJECTED`, or `PROCESSED` with admin remarks and gateway transaction ID.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string",
              "example": "ref_12345"
            }
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "status"
                ],
                "properties": {
                  "status": {
                    "type": "string",
                    "enum": [
                      "APPROVED",
                      "REJECTED",
                      "PROCESSED"
                    ],
                    "example": "PROCESSED"
                  },
                  "adminNotes": {
                    "type": "string",
                    "example": "Refund processed via Razorpay API."
                  },
                  "transactionId": {
                    "type": "string",
                    "example": "rfnd_Kabc123456"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Refund status updated successfully",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/tickets": {
      "get": {
        "tags": [
          "Support-Tickets"
        ],
        "summary": "List User Support Tickets",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "Tickets list",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      },
      "post": {
        "tags": [
          "Support-Tickets"
        ],
        "summary": "Create Support Ticket",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "subject",
                  "category",
                  "message"
                ],
                "properties": {
                  "subject": {
                    "type": "string",
                    "example": "Issue with order delivery"
                  },
                  "category": {
                    "type": "string",
                    "enum": [
                      "ORDER",
                      "PAYMENT",
                      "ACCOUNT",
                      "GENERAL"
                    ],
                    "example": "ORDER"
                  },
                  "message": {
                    "type": "string",
                    "example": "Rider did not deliver items."
                  }
                }
              }
            }
          }
        },
        "responses": {
          "201": {
            "description": "Ticket created",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/tickets/{id}": {
      "get": {
        "tags": [
          "Support-Tickets"
        ],
        "summary": "Get Ticket Conversation Details",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Ticket details",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      },
      "put": {
        "tags": [
          "Support-Tickets"
        ],
        "summary": "Update Ticket Status",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object"
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Ticket status updated",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      },
      "patch": {
        "tags": [
          "Support-Tickets"
        ],
        "summary": "Update Support Ticket Status (PATCH)",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string",
              "example": "tkt_123"
            }
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "status"
                ],
                "properties": {
                  "status": {
                    "type": "string",
                    "enum": [
                      "OPEN",
                      "IN_PROGRESS",
                      "RESOLVED",
                      "CLOSED"
                    ],
                    "example": "RESOLVED"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Ticket status updated",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/tickets/{id}/messages": {
      "get": {
        "tags": [
          "Support-Tickets"
        ],
        "summary": "Get Ticket Messages",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Messages list",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      },
      "post": {
        "tags": [
          "Support-Tickets"
        ],
        "summary": "Send Message in Support Ticket",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "message"
                ],
                "properties": {
                  "message": {
                    "type": "string",
                    "example": "Providing additional details..."
                  }
                }
              }
            }
          }
        },
        "responses": {
          "201": {
            "description": "Message sent",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/furniture/query": {
      "post": {
        "tags": [
          "Furniture-Inquiries"
        ],
        "summary": "Submit Furniture Rental Enquiry",
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "name",
                  "phone",
                  "requirement"
                ],
                "properties": {
                  "name": {
                    "type": "string",
                    "example": "Aman Sharma"
                  },
                  "phone": {
                    "type": "string",
                    "example": "9876543210"
                  },
                  "email": {
                    "type": "string",
                    "example": "aman@example.com"
                  },
                  "requirement": {
                    "type": "string",
                    "example": "Need double bed, study table and 2 chairs for 6 months."
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Enquiry logged",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/admin/dashboard": {
      "get": {
        "tags": [
          "Admin-Superadmin"
        ],
        "summary": "Operations Admin Dashboard",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "Operations dashboard metrics",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/admin/registrations": {
      "get": {
        "tags": [
          "Admin-Superadmin"
        ],
        "summary": "Pending Seller Registrations Queue",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "Pending seller registrations",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      },
      "post": {
        "tags": [
          "Admin-Superadmin"
        ],
        "summary": "Update Seller Registration Status (Admin / Agent)",
        "description": "Approve, reject, or request revisions for a merchant onboarding KYC application.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "sellerId",
                  "status"
                ],
                "properties": {
                  "sellerId": {
                    "type": "string",
                    "example": "sel_123"
                  },
                  "status": {
                    "type": "string",
                    "enum": [
                      "APPROVED",
                      "REJECTED",
                      "REVISION"
                    ],
                    "example": "APPROVED"
                  },
                  "verificationNote": {
                    "type": "string",
                    "example": "Documents verified successfully"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Seller registration status updated",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/superadmin/dashboard": {
      "get": {
        "tags": [
          "Admin-Superadmin"
        ],
        "summary": "Superadmin Executive Dashboard",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "Platform GMV, active sellers, total riders",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/superadmin/approvals": {
      "get": {
        "tags": [
          "Admin-Superadmin"
        ],
        "summary": "List Pending Merchant Approvals",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "Approvals queue",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      },
      "put": {
        "tags": [
          "Admin-Superadmin"
        ],
        "summary": "Superadmin Approvals Handler (PUT)",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object"
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Approval updated",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/superadmin/approvals/{type}/{id}": {
      "put": {
        "tags": [
          "Admin-Superadmin"
        ],
        "summary": "Approve / Reject / Request Revision for Seller",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "type",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string",
              "enum": [
                "FOOD",
                "PROPERTY",
                "SELLER"
              ]
            }
          },
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "status"
                ],
                "properties": {
                  "status": {
                    "type": "string",
                    "enum": [
                      "APPROVED",
                      "REJECTED",
                      "REVISION"
                    ]
                  },
                  "note": {
                    "type": "string",
                    "example": "FSSAI license verified successfully"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Approval status updated",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/superadmin/sellers": {
      "get": {
        "tags": [
          "Admin-Superadmin"
        ],
        "summary": "List All Merchants on Platform",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "Sellers list",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/superadmin/sellers/{sellerId}": {
      "get": {
        "tags": [
          "Admin-Superadmin"
        ],
        "summary": "Get Detailed Seller Account",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "sellerId",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Seller details",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      },
      "put": {
        "tags": [
          "Admin-Superadmin"
        ],
        "summary": "Update / Block / Verify Seller Account",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "sellerId",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object"
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Seller updated",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      },
      "delete": {
        "tags": [
          "Admin-Superadmin"
        ],
        "summary": "Delete Merchant Account (Superadmin)",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "sellerId",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Seller account deleted",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/superadmin/plans": {
      "get": {
        "tags": [
          "Admin-Superadmin"
        ],
        "summary": "List Platform Subscription Plans",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "Plans list",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      },
      "post": {
        "tags": [
          "Admin-Superadmin"
        ],
        "summary": "Create Platform Subscription Plan Tier",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object"
              }
            }
          }
        },
        "responses": {
          "201": {
            "description": "Plan created",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/superadmin/plans/{id}": {
      "put": {
        "tags": [
          "Admin-Superadmin"
        ],
        "summary": "Update Subscription Plan",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object"
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Plan updated",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      },
      "delete": {
        "tags": [
          "Admin-Superadmin"
        ],
        "summary": "Delete Subscription Plan",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Plan deleted",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/superadmin/settings": {
      "get": {
        "tags": [
          "Admin-Superadmin"
        ],
        "summary": "Get Global System Settings",
        "description": "Retrieves global platform system settings (support contacts, maintenance mode, ENABLE_ROOM_MODULE, ENABLE_CHATBOT, auto-assignment). Optionally filter by a single `key` query parameter.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "key",
            "in": "query",
            "required": false,
            "description": "Optional single setting key to retrieve (e.g., ENABLE_ROOM_MODULE, ENABLE_CHATBOT, MAINTENANCE_MODE, SUBSCRIPTION_PRICE)",
            "schema": {
              "type": "string",
              "example": "ENABLE_ROOM_MODULE"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Platform settings or single key value",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "data": {
                      "type": "object",
                      "properties": {
                        "settings": {
                          "type": "array",
                          "items": {
                            "type": "object",
                            "properties": {
                              "id": {
                                "type": "string"
                              },
                              "key": {
                                "type": "string"
                              },
                              "value": {
                                "type": "string"
                              }
                            }
                          }
                        },
                        "settingsMap": {
                          "type": "object",
                          "properties": {
                            "SUPPORT_EMAIL": {
                              "type": "string"
                            },
                            "SUPPORT_PHONE": {
                              "type": "string"
                            },
                            "MAINTENANCE_MODE": {
                              "type": "string"
                            },
                            "AUTO_ASSIGN_DELIVERY": {
                              "type": "string"
                            },
                            "ENABLE_ROOM_MODULE": {
                              "type": "string",
                              "example": "true"
                            },
                            "ENABLE_CHATBOT": {
                              "type": "string",
                              "example": "true"
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "403": {
            "$ref": "#/components/responses/Forbidden"
          }
        }
      },
      "put": {
        "tags": [
          "Admin-Superadmin"
        ],
        "summary": "Update Global System Settings (Toggle Room / Chatbot / Flags)",
        "description": "Update one or multiple global platform settings. Can be used to toggle ENABLE_ROOM_MODULE (\"true\" | \"false\"), ENABLE_CHATBOT, MAINTENANCE_MODE, or batch update via `settings: { ENABLE_ROOM_MODULE: \"true\" }`.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "properties": {
                  "key": {
                    "type": "string",
                    "description": "Setting key to update (e.g. ENABLE_ROOM_MODULE, ENABLE_CHATBOT, MAINTENANCE_MODE, AUTO_ASSIGN_DELIVERY)",
                    "example": "ENABLE_ROOM_MODULE"
                  },
                  "value": {
                    "type": "string",
                    "description": "Setting value (string representation: \"true\", \"false\", or custom value)",
                    "example": "true"
                  },
                  "settings": {
                    "type": "object",
                    "description": "Batch update key-value pairs (alternative to single key/value)",
                    "example": {
                      "ENABLE_ROOM_MODULE": "true",
                      "ENABLE_CHATBOT": "true"
                    }
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Settings updated successfully",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          },
          "400": {
            "$ref": "#/components/schemas/ErrorResponse"
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "403": {
            "$ref": "#/components/responses/Forbidden"
          }
        }
      }
    },
    "/api/superadmin/users": {
      "get": {
        "tags": [
          "Admin-Superadmin"
        ],
        "summary": "List All Users",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "Users list",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/superadmin/users/{id}/activity": {
      "get": {
        "tags": [
          "Admin-Superadmin"
        ],
        "summary": "Get User Activity & Order History",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "User activity ledger",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/user/orders/validate-reorder": {
      "post": {
        "tags": [
          "Customer-User"
        ],
        "summary": "Validate Past Order Items for Reordering",
        "description": "Validates whether all dishes from a past order are currently active, in-stock, and available from the kitchen before adding them back to the user's cart.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "orderId"
                ],
                "properties": {
                  "orderId": {
                    "type": "string",
                    "example": "ord_12345",
                    "description": "ID of the past order to reorder"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Reorder validation result",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "data": {
                      "type": "object",
                      "properties": {
                        "isValid": {
                          "type": "boolean",
                          "example": true
                        },
                        "sellerId": {
                          "type": "string",
                          "example": "sel_123"
                        },
                        "sellerName": {
                          "type": "string",
                          "example": "Spice Symphony Kitchen"
                        },
                        "isSellerOnline": {
                          "type": "boolean",
                          "example": true
                        },
                        "availableItems": {
                          "type": "array",
                          "items": {
                            "type": "object"
                          }
                        },
                        "unavailableItems": {
                          "type": "array",
                          "items": {
                            "type": "string"
                          },
                          "example": []
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Invalid order or items unavailable"
          }
        }
      }
    },
    "/api/user/meal-subscriptions": {
      "get": {
        "tags": [
          "Customer-Meal-Subscriptions"
        ],
        "summary": "List User Meal Subscriptions (Supports Multi-Active Plans)",
        "description": "Retrieves all active, paused, and past recurring meal subscriptions belonging to the authenticated customer. Multiple active subscriptions across lunch, dinner, or different kitchens are supported concurrently.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "List of user meal subscriptions",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "data": {
                      "type": "array",
                      "items": {
                        "type": "object",
                        "properties": {
                          "id": {
                            "type": "string",
                            "example": "sub_12345"
                          },
                          "status": {
                            "type": "string",
                            "enum": [
                              "ACTIVE",
                              "PAUSED",
                              "EXPIRED",
                              "CANCELLED"
                            ],
                            "example": "ACTIVE"
                          },
                          "startDate": {
                            "type": "string",
                            "format": "date-time",
                            "example": "2026-10-01T08:00:00.000Z"
                          },
                          "endDate": {
                            "type": "string",
                            "format": "date-time",
                            "example": "2026-10-31T08:00:00.000Z"
                          },
                          "deliveryAddress": {
                            "type": "string",
                            "example": "Flat 402, Sunshine Apts, Pune"
                          },
                          "customerPhone": {
                            "type": "string",
                            "example": "9876543210"
                          },
                          "plan": {
                            "type": "object",
                            "properties": {
                              "id": {
                                "type": "string",
                                "example": "plan_99"
                              },
                              "name": {
                                "type": "string",
                                "example": "Executive North Indian Thali (Lunch)"
                              },
                              "sellerName": {
                                "type": "string",
                                "example": "Annapurna Kitchen"
                              },
                              "mealTimings": {
                                "type": "array",
                                "items": {
                                  "type": "string"
                                },
                                "example": [
                                  "LUNCH"
                                ]
                              },
                              "tier": {
                                "type": "string",
                                "example": "STANDARD"
                              },
                              "allowPause": {
                                "type": "boolean",
                                "example": true
                              },
                              "pauseBillingPeriod": {
                                "type": "string",
                                "example": "Allowed"
                              }
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      },
      "post": {
        "tags": [
          "Customer-Meal-Subscriptions"
        ],
        "summary": "Subscribe to Meal Plan (With Start Date Selection)",
        "description": "Subscribes the customer to a recurring meal plan. Supports start date preference options: 'Tomorrow', 'Monday', '1st' (1st of next month), 'Today', or a custom ISO start date.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "planId",
                  "deliveryAddress",
                  "customerPhone",
                  "paymentMethod"
                ],
                "properties": {
                  "planId": {
                    "type": "string",
                    "example": "plan_99"
                  },
                  "deliveryAddress": {
                    "type": "string",
                    "example": "Flat 402, Sunshine Apts, Kothrud, Pune - 411038"
                  },
                  "customerPhone": {
                    "type": "string",
                    "example": "9876543210"
                  },
                  "paymentMethod": {
                    "type": "string",
                    "enum": [
                      "COD",
                      "ONLINE"
                    ],
                    "example": "ONLINE"
                  },
                  "startDatePreference": {
                    "type": "string",
                    "enum": [
                      "Tomorrow",
                      "Monday",
                      "1st",
                      "Today",
                      "Custom"
                    ],
                    "example": "Tomorrow",
                    "description": "Start Date choice: Tomorrow, Coming Monday, 1st of next month, Today, or Custom"
                  },
                  "startDate": {
                    "type": "string",
                    "format": "date",
                    "example": "2026-10-01",
                    "description": "Required when startDatePreference is 'Custom' or when passing an explicit date"
                  },
                  "appliedCouponId": {
                    "type": "string",
                    "example": "cpm_sub10"
                  },
                  "razorpay_order_id": {
                    "type": "string",
                    "example": "order_Kxyz123",
                    "description": "Required for ONLINE payment"
                  },
                  "razorpay_payment_id": {
                    "type": "string",
                    "example": "pay_Kabc456",
                    "description": "Required for ONLINE payment"
                  },
                  "razorpay_signature": {
                    "type": "string",
                    "example": "e9a0...32f",
                    "description": "Required for ONLINE payment"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "201": {
            "description": "Meal subscription activated successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Meal subscription activated successfully"
                    },
                    "data": {
                      "type": "object",
                      "properties": {
                        "id": {
                          "type": "string",
                          "example": "sub_12345"
                        },
                        "status": {
                          "type": "string",
                          "example": "ACTIVE"
                        },
                        "startDate": {
                          "type": "string",
                          "format": "date-time",
                          "example": "2026-09-30T08:00:00.000Z"
                        },
                        "endDate": {
                          "type": "string",
                          "format": "date-time",
                          "example": "2026-10-30T08:00:00.000Z"
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Invalid plan or validation failure"
          }
        }
      },
      "patch": {
        "tags": [
          "Customer-Meal-Subscriptions"
        ],
        "summary": "Pause, Resume, or Update Delivery Address for Meal Subscription",
        "description": "Allows the customer to pause/resume meal deliveries (enforcing the kitchen partner's pause policy) or update the meal delivery address.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "action",
                  "subscriptionId"
                ],
                "properties": {
                  "action": {
                    "type": "string",
                    "enum": [
                      "PAUSE",
                      "RESUME",
                      "UPDATE_ADDRESS"
                    ],
                    "example": "PAUSE"
                  },
                  "subscriptionId": {
                    "type": "string",
                    "example": "sub_12345"
                  },
                  "deliveryAddress": {
                    "type": "string",
                    "example": "Updated Flat 501, Tower B, Pune",
                    "description": "Required when action is UPDATE_ADDRESS"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Meal subscription updated successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Subscription paused successfully."
                    },
                    "data": {
                      "type": "object",
                      "properties": {
                        "id": {
                          "type": "string",
                          "example": "sub_12345"
                        },
                        "status": {
                          "type": "string",
                          "enum": [
                            "ACTIVE",
                            "PAUSED"
                          ],
                          "example": "PAUSED"
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Pausing not allowed by kitchen policy or invalid action",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/user/meal-subscriptions/initiate-payment": {
      "post": {
        "tags": [
          "Customer-Meal-Subscriptions"
        ],
        "summary": "Initiate Razorpay Online Payment for Meal Subscription",
        "description": "Creates a Razorpay order for purchasing a recurring meal plan subscription before final activation.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "planId",
                  "amount"
                ],
                "properties": {
                  "planId": {
                    "type": "string",
                    "example": "plan_99"
                  },
                  "amount": {
                    "type": "number",
                    "example": 2400
                  },
                  "durationDays": {
                    "type": "integer",
                    "example": 30
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Razorpay order initialized for meal subscription",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "data": {
                      "type": "object",
                      "properties": {
                        "razorpayOrderId": {
                          "type": "string",
                          "example": "order_Mxyz789"
                        },
                        "amount": {
                          "type": "number",
                          "example": 240000
                        },
                        "currency": {
                          "type": "string",
                          "example": "INR"
                        },
                        "keyId": {
                          "type": "string",
                          "example": "rzp_test_TX4MPQgJuetMFP"
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    },
    "/api/user/location/default": {
      "get": {
        "tags": [
          "Customer-User"
        ],
        "summary": "Get Default Saved Delivery Location Coordinates",
        "description": "Fetches user's active default GPS coordinates and address for nearest kitchen proximity search.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "Default location data",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "data": {
                      "type": "object",
                      "properties": {
                        "latitude": {
                          "type": "number",
                          "example": 18.5204
                        },
                        "longitude": {
                          "type": "number",
                          "example": 73.8567
                        },
                        "address": {
                          "type": "string",
                          "example": "FC Road, Shivajinagar, Pune"
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    },
    "/api/user/rate-app": {
      "get": {
        "tags": [
          "App-Feedback"
        ],
        "summary": "Get User Mobile App Rating & Feedback",
        "description": "Fetches the current user's submitted mobile app star rating and review feedback.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "User app rating details",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "data": {
                      "type": "object",
                      "properties": {
                        "rating": {
                          "type": "number",
                          "example": 5
                        },
                        "feedback": {
                          "type": "string",
                          "example": "Super smooth food ordering experience!"
                        },
                        "platform": {
                          "type": "string",
                          "example": "ANDROID"
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      },
      "post": {
        "tags": [
          "App-Feedback"
        ],
        "summary": "Submit Mobile App Star Rating & Feedback",
        "description": "Submits or updates the customer's mobile app satisfaction rating (1-5 stars) and feedback comments.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "rating"
                ],
                "properties": {
                  "rating": {
                    "type": "number",
                    "minimum": 1,
                    "maximum": 5,
                    "example": 5
                  },
                  "feedback": {
                    "type": "string",
                    "example": "Great UI, love the live order tracking!"
                  },
                  "appVersion": {
                    "type": "string",
                    "example": "1.2.0"
                  },
                  "platform": {
                    "type": "string",
                    "enum": [
                      "ANDROID",
                      "IOS",
                      "WEB"
                    ],
                    "example": "ANDROID"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "App rating submitted successfully",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/auth/forgot-password": {
      "post": {
        "tags": [
          "Authentication"
        ],
        "summary": "Forgot Password Request",
        "description": "Sends a secure password reset link or token to the user's registered email address.",
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "email"
                ],
                "properties": {
                  "email": {
                    "type": "string",
                    "format": "email",
                    "example": "user@example.com"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Password reset instructions sent to your email.",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/auth/reset-password": {
      "post": {
        "tags": [
          "Authentication"
        ],
        "summary": "Reset Password with Token",
        "description": "Resets the account password using the valid reset token received via email.",
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "token",
                  "newPassword"
                ],
                "properties": {
                  "token": {
                    "type": "string",
                    "example": "rst_tok_abc123"
                  },
                  "newPassword": {
                    "type": "string",
                    "example": "NewSecurePassword123!"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Password reset successfully. You can now login with your new password.",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/coupons/validate": {
      "get": {
        "tags": [
          "Coupons-Discounts"
        ],
        "summary": "Validate Coupon Code (Query Param)",
        "description": "Validates a promo discount coupon against order total and category requirements.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "code",
            "in": "query",
            "required": true,
            "schema": {
              "type": "string",
              "example": "WELCOME50"
            }
          },
          {
            "name": "orderTotal",
            "in": "query",
            "required": true,
            "schema": {
              "type": "number",
              "example": 350
            }
          },
          {
            "name": "sellerId",
            "in": "query",
            "schema": {
              "type": "string",
              "example": "sel_123"
            }
          },
          {
            "name": "type",
            "in": "query",
            "schema": {
              "type": "string",
              "enum": [
                "FOOD",
                "ROOM",
                "SUBSCRIPTION"
              ],
              "default": "FOOD"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Coupon validation result",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "data": {
                      "type": "object",
                      "properties": {
                        "valid": {
                          "type": "boolean",
                          "example": true
                        },
                        "discountAmount": {
                          "type": "number",
                          "example": 50
                        },
                        "finalTotal": {
                          "type": "number",
                          "example": 300
                        },
                        "couponId": {
                          "type": "string",
                          "example": "cpm_123"
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      },
      "post": {
        "tags": [
          "Coupons-Discounts"
        ],
        "summary": "Validate Coupon Code (JSON Body)",
        "description": "Validates a promo discount coupon code in checkout cart.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "code",
                  "orderTotal"
                ],
                "properties": {
                  "code": {
                    "type": "string",
                    "example": "FLAT100"
                  },
                  "orderTotal": {
                    "type": "number",
                    "example": 500
                  },
                  "sellerId": {
                    "type": "string",
                    "example": "sel_123"
                  },
                  "type": {
                    "type": "string",
                    "enum": [
                      "FOOD",
                      "ROOM",
                      "SUBSCRIPTION"
                    ],
                    "example": "FOOD"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Coupon validation result",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "data": {
                      "type": "object",
                      "properties": {
                        "valid": {
                          "type": "boolean",
                          "example": true
                        },
                        "discountAmount": {
                          "type": "number",
                          "example": 100
                        },
                        "finalTotal": {
                          "type": "number",
                          "example": 400
                        },
                        "couponId": {
                          "type": "string",
                          "example": "cpm_456"
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    },
    "/api/seller/meal-plans/status": {
      "put": {
        "tags": [
          "Seller-Meal-Plans"
        ],
        "summary": "Bulk Toggle Seller Meal Plans Service (PUT)",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "properties": {
                  "isEnabled": {
                    "type": "boolean"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Meal plans service status updated",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      },
      "patch": {
        "tags": [
          "Seller-Meal-Plans"
        ],
        "summary": "Bulk Toggle Seller Meal Plans Service (PATCH)",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "properties": {
                  "isEnabled": {
                    "type": "boolean"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Meal plans service status updated",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/seller/delivery/{id}/adjust": {
      "post": {
        "tags": [
          "Seller-Delivery"
        ],
        "summary": "Adjust Rider Ledger Balance (Credit / Settlement)",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string",
              "example": "rdr_123"
            }
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "amount",
                  "type"
                ],
                "properties": {
                  "amount": {
                    "type": "number",
                    "example": 500
                  },
                  "type": {
                    "type": "string",
                    "enum": [
                      "CREDIT",
                      "DEBIT",
                      "SETTLEMENT"
                    ],
                    "example": "SETTLEMENT"
                  },
                  "description": {
                    "type": "string",
                    "example": "Cash settled for evening deliveries"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Ledger balance adjusted",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/admin/banners": {
      "delete": {
        "tags": [
          "Admin-Superadmin"
        ],
        "summary": "Delete Promo Banner (Admin)",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "query",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Banner deleted",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/admin/banners/sellers": {
      "get": {
        "tags": [
          "Admin-Superadmin"
        ],
        "summary": "Get Sellers for Banner Association",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "Sellers list for banner targeting",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/admin/delivery": {
      "get": {
        "tags": [
          "Admin-Superadmin"
        ],
        "summary": "Admin Delivery Fleet Overview",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "Fleet status",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/admin/popup-banners": {
      "get": {
        "tags": [
          "Admin-Superadmin"
        ],
        "summary": "List Modal Popup Banners",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "Popup banners",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      },
      "post": {
        "tags": [
          "Admin-Superadmin"
        ],
        "summary": "Create Modal Popup Banner",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object"
              }
            }
          }
        },
        "responses": {
          "201": {
            "description": "Popup banner created",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/admin/popup-banners/{id}": {
      "put": {
        "tags": [
          "Admin-Superadmin"
        ],
        "summary": "Update Popup Banner",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object"
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Popup banner updated",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      },
      "delete": {
        "tags": [
          "Admin-Superadmin"
        ],
        "summary": "Delete Popup Banner",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Popup banner deleted",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/superadmin/admins": {
      "get": {
        "tags": [
          "Admin-Superadmin"
        ],
        "summary": "List Sub-Admins",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "Admins list",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      },
      "post": {
        "tags": [
          "Admin-Superadmin"
        ],
        "summary": "Create Sub-Admin",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object"
              }
            }
          }
        },
        "responses": {
          "201": {
            "description": "Admin created",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/superadmin/admins/{adminId}": {
      "put": {
        "tags": [
          "Admin-Superadmin"
        ],
        "summary": "Update Sub-Admin",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "adminId",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object"
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Admin updated",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      },
      "delete": {
        "tags": [
          "Admin-Superadmin"
        ],
        "summary": "Delete Sub-Admin",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "adminId",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Admin deleted",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/superadmin/categories": {
      "get": {
        "tags": [
          "Admin-Superadmin"
        ],
        "summary": "List Store Categories",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "Categories list",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      },
      "post": {
        "tags": [
          "Admin-Superadmin"
        ],
        "summary": "Create Store Category",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object"
              }
            }
          }
        },
        "responses": {
          "201": {
            "description": "Category created",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/superadmin/categories/{categoryId}": {
      "delete": {
        "tags": [
          "Admin-Superadmin"
        ],
        "summary": "Delete Category",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "categoryId",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Category deleted",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/superadmin/coupons": {
      "get": {
        "tags": [
          "Admin-Superadmin"
        ],
        "summary": "List All Platform Coupons",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "Coupons list",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      },
      "post": {
        "tags": [
          "Admin-Superadmin"
        ],
        "summary": "Create Platform Coupon",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object"
              }
            }
          }
        },
        "responses": {
          "201": {
            "description": "Coupon created",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/superadmin/coupons/{couponId}": {
      "delete": {
        "tags": [
          "Admin-Superadmin"
        ],
        "summary": "Delete Coupon",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "couponId",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Coupon deleted",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/superadmin/dashboard/available-sellers": {
      "get": {
        "tags": [
          "Admin-Superadmin"
        ],
        "summary": "List Available Verified Sellers for Admin Dashboard",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "Available sellers",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/superadmin/food-categories": {
      "get": {
        "tags": [
          "Admin-Superadmin"
        ],
        "summary": "List Food Categories (Admin)",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "Food categories",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      },
      "post": {
        "tags": [
          "Admin-Superadmin"
        ],
        "summary": "Create Food Category (Admin)",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object"
              }
            }
          }
        },
        "responses": {
          "201": {
            "description": "Food category created",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/superadmin/food-categories/{id}": {
      "patch": {
        "tags": [
          "Admin-Superadmin"
        ],
        "summary": "Update Food Category",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object"
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Food category updated",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      },
      "delete": {
        "tags": [
          "Admin-Superadmin"
        ],
        "summary": "Delete Food Category",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Food category deleted",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/superadmin/food-subcategories": {
      "post": {
        "tags": [
          "Admin-Superadmin"
        ],
        "summary": "Create Food Subcategory",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object"
              }
            }
          }
        },
        "responses": {
          "201": {
            "description": "Food subcategory created",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/superadmin/food-subcategories/{id}": {
      "patch": {
        "tags": [
          "Admin-Superadmin"
        ],
        "summary": "Update Food Subcategory",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object"
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Food subcategory updated",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      },
      "delete": {
        "tags": [
          "Admin-Superadmin"
        ],
        "summary": "Delete Food Subcategory",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Food subcategory deleted",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/superadmin/promo-banners": {
      "get": {
        "tags": [
          "Admin-Superadmin"
        ],
        "summary": "List Promotional Hero Banners (Admin)",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "Promo banners",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      },
      "post": {
        "tags": [
          "Admin-Superadmin"
        ],
        "summary": "Create Promotional Hero Banner",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object"
              }
            }
          }
        },
        "responses": {
          "201": {
            "description": "Promo banner created",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/superadmin/promo-banners/{id}": {
      "patch": {
        "tags": [
          "Admin-Superadmin"
        ],
        "summary": "Update Promotional Hero Banner",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object"
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Promo banner updated",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      },
      "delete": {
        "tags": [
          "Admin-Superadmin"
        ],
        "summary": "Delete Promotional Hero Banner",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Promo banner deleted",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/superadmin/stats": {
      "get": {
        "tags": [
          "Admin-Superadmin"
        ],
        "summary": "Get Platform Analytics & Revenue Metrics",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "Analytics stats",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/superadmin/subscriptions": {
      "get": {
        "tags": [
          "Admin-Superadmin"
        ],
        "summary": "List Platform Merchant Subscriptions",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "Merchant subscription records",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/superadmin/subscriptions/coupons": {
      "get": {
        "tags": [
          "Admin-Superadmin"
        ],
        "summary": "List Merchant Subscription Coupons",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "Subscription coupons",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      },
      "post": {
        "tags": [
          "Admin-Superadmin"
        ],
        "summary": "Create Merchant Subscription Coupon",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object"
              }
            }
          }
        },
        "responses": {
          "201": {
            "description": "Subscription coupon created",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/superadmin/subscriptions/coupons/{id}": {
      "put": {
        "tags": [
          "Admin-Superadmin"
        ],
        "summary": "Update Subscription Coupon",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object"
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Coupon updated",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      },
      "delete": {
        "tags": [
          "Admin-Superadmin"
        ],
        "summary": "Delete Subscription Coupon",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Coupon deleted",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/auth/check-email": {
      "get": {
        "tags": [
          "Authentication"
        ],
        "summary": "Check Email Availability (Query)",
        "description": "Checks if an email address is already in use by an active account via query parameter.",
        "parameters": [
          {
            "name": "email",
            "in": "query",
            "required": true,
            "schema": {
              "type": "string",
              "format": "email",
              "example": "user@example.com"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Availability result",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "data": {
                      "type": "object",
                      "properties": {
                        "available": {
                          "type": "boolean",
                          "example": true
                        },
                        "exists": {
                          "type": "boolean",
                          "example": false
                        },
                        "email": {
                          "type": "string",
                          "example": "user@example.com"
                        }
                      }
                    },
                    "message": {
                      "type": "string",
                      "example": "Email is available and verified."
                    }
                  }
                }
              }
            }
          }
        }
      },
      "post": {
        "tags": [
          "Authentication"
        ],
        "summary": "Check Email Availability (JSON Body)",
        "description": "Checks if an email address is already in use by an active account via JSON payload.",
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "email"
                ],
                "properties": {
                  "email": {
                    "type": "string",
                    "format": "email",
                    "example": "user@example.com"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Availability result",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "data": {
                      "type": "object",
                      "properties": {
                        "available": {
                          "type": "boolean",
                          "example": true
                        },
                        "exists": {
                          "type": "boolean",
                          "example": false
                        },
                        "email": {
                          "type": "string",
                          "example": "user@example.com"
                        }
                      }
                    },
                    "message": {
                      "type": "string",
                      "example": "Email is available and verified."
                    }
                  }
                }
              }
            }
          }
        }
      }
    },
    "/api/auth/check-phone": {
      "get": {
        "tags": [
          "Authentication"
        ],
        "summary": "Check Mobile Phone Availability (Query)",
        "description": "Checks if a 10-digit mobile phone number is already registered via query parameter.",
        "parameters": [
          {
            "name": "phone",
            "in": "query",
            "required": true,
            "schema": {
              "type": "string",
              "example": "9876543210"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Availability result",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "data": {
                      "type": "object",
                      "properties": {
                        "available": {
                          "type": "boolean",
                          "example": true
                        },
                        "exists": {
                          "type": "boolean",
                          "example": false
                        },
                        "phone": {
                          "type": "string",
                          "example": "9876543210"
                        }
                      }
                    },
                    "message": {
                      "type": "string",
                      "example": "Mobile number is available and verified."
                    }
                  }
                }
              }
            }
          }
        }
      },
      "post": {
        "tags": [
          "Authentication"
        ],
        "summary": "Check Mobile Phone Availability (JSON Body)",
        "description": "Checks if a 10-digit mobile phone number is already registered via JSON payload.",
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "phone"
                ],
                "properties": {
                  "phone": {
                    "type": "string",
                    "example": "9876543210"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Availability result",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "data": {
                      "type": "object",
                      "properties": {
                        "available": {
                          "type": "boolean",
                          "example": true
                        },
                        "exists": {
                          "type": "boolean",
                          "example": false
                        },
                        "phone": {
                          "type": "string",
                          "example": "9876543210"
                        }
                      }
                    },
                    "message": {
                      "type": "string",
                      "example": "Mobile number is available and verified."
                    }
                  }
                }
              }
            }
          }
        }
      }
    },
    "/api/user/delete-account": {
      "get": {
        "tags": [
          "Customer-User"
        ],
        "summary": "Get Account Deletion Status",
        "description": "Retrieves the user's account deletion status, soft delete timestamp, and scheduled permanent deletion date.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "Account deletion status",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "data": {
                      "type": "object",
                      "properties": {
                        "isSoftDeleted": {
                          "type": "boolean",
                          "example": false
                        },
                        "isPermanentlyDeleted": {
                          "type": "boolean",
                          "example": false
                        },
                        "deletedAt": {
                          "type": "string",
                          "format": "date-time",
                          "nullable": true
                        },
                        "scheduledPermanentDeletionDate": {
                          "type": "string",
                          "format": "date-time",
                          "nullable": true
                        },
                        "isExpired": {
                          "type": "boolean",
                          "example": false
                        },
                        "gracePeriodConfig": {
                          "type": "object",
                          "properties": {
                            "days": {
                              "type": "number",
                              "example": 30
                            },
                            "hours": {
                              "type": "number",
                              "example": 0
                            },
                            "minutes": {
                              "type": "number",
                              "example": 0
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      },
      "post": {
        "tags": [
          "Customer-User"
        ],
        "summary": "Request User Account Deletion",
        "description": "Soft deletes the user account with a configurable grace period (default 30 days). If the user logs in before expiry, deletion is cancelled.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": false,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "properties": {
                  "confirmation": {
                    "type": "string",
                    "description": "Confirmation text. Must equal 'DELETE' to confirm kitchen deletion.",
                    "example": "DELETE"
                  },
                  "password": {
                    "type": "string",
                    "description": "Optional password verification"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Account deletion scheduled successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Account deletion requested. Your account is scheduled for permanent deletion in 30 days."
                    },
                    "data": {
                      "type": "object",
                      "properties": {
                        "deletedAt": {
                          "type": "string",
                          "format": "date-time"
                        },
                        "scheduledDeletionDate": {
                          "type": "string",
                          "format": "date-time"
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      },
      "delete": {
        "tags": [
          "Customer-User"
        ],
        "summary": "Delete User Account",
        "description": "Alias for POST /api/user/delete-account.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "Account deletion scheduled successfully"
          }
        }
      }
    },
    "/api/seller/delete-account": {
      "get": {
        "tags": [
          "Seller-Profile"
        ],
        "summary": "Get Seller Account Deletion Status",
        "description": "Retrieves the seller's account deletion status, store online status, and scheduled permanent deletion date.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "Seller account deletion status",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "data": {
                      "type": "object",
                      "properties": {
                        "isSoftDeleted": {
                          "type": "boolean",
                          "example": false
                        },
                        "isPermanentlyDeleted": {
                          "type": "boolean",
                          "example": false
                        },
                        "isOnline": {
                          "type": "boolean",
                          "example": false
                        },
                        "deletedAt": {
                          "type": "string",
                          "format": "date-time",
                          "nullable": true
                        },
                        "scheduledPermanentDeletionDate": {
                          "type": "string",
                          "format": "date-time",
                          "nullable": true
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      },
      "post": {
        "tags": [
          "Seller-Profile"
        ],
        "summary": "Request Seller Account Deletion",
        "description": "Soft deletes the seller account and takes the kitchen offline. Enters a configurable grace period (default 30 days) and cancels if seller logs back in.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": false,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "properties": {
                  "password": {
                    "type": "string",
                    "description": "Optional password verification"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Seller account deletion scheduled successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Seller account deletion requested. Kitchen has been taken offline."
                    }
                  }
                }
              }
            }
          }
        }
      },
      "delete": {
        "tags": [
          "Seller-Profile"
        ],
        "summary": "Delete Seller Account",
        "description": "Alias for POST /api/seller/delete-account.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "Seller account deletion scheduled successfully"
          }
        }
      }
    },
    "/api/cron/account-deletion": {
      "get": {
        "tags": [
          "Admin-Superadmin"
        ],
        "summary": "Execute Account Deletion Cron Job",
        "description": "Scans soft-deleted accounts and anonymizes personal details for any accounts whose grace period has expired without removing relational order history.",
        "parameters": [
          {
            "name": "secret",
            "in": "query",
            "required": false,
            "schema": {
              "type": "string"
            },
            "description": "Optional cron secret key if CRON_SECRET is configured in environment."
          }
        ],
        "responses": {
          "200": {
            "description": "Processed expired account deletions",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Processed 0 expired account deletions."
                    },
                    "data": {
                      "type": "object",
                      "properties": {
                        "scanned": {
                          "type": "number",
                          "example": 2
                        },
                        "processedCount": {
                          "type": "number",
                          "example": 1
                        },
                        "processedUserIds": {
                          "type": "array",
                          "items": {
                            "type": "string"
                          }
                        },
                        "timestamp": {
                          "type": "string",
                          "format": "date-time"
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      },
      "post": {
        "tags": [
          "Admin-Superadmin"
        ],
        "summary": "Trigger Account Deletion Cron Job",
        "description": "Alias for GET /api/cron/account-deletion for automated webhooks.",
        "responses": {
          "200": {
            "description": "Processed expired account deletions"
          }
        }
      }
    },
    "/api/public/coupons/validate": {
      "post": {
        "tags": [
          "Coupons-Discounts"
        ],
        "summary": "Validate Coupon For Cart",
        "description": "Validates a coupon code against current cart items, total amount, and seller requirements, returning calculated discount.",
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "code",
                  "cartTotal"
                ],
                "properties": {
                  "code": {
                    "type": "string",
                    "example": "FLAT200"
                  },
                  "cartTotal": {
                    "type": "number",
                    "example": 350
                  },
                  "sellerId": {
                    "type": "string",
                    "nullable": true
                  },
                  "items": {
                    "type": "array",
                    "items": {
                      "type": "object"
                    }
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Validation result and discount details",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "data": {
                      "type": "object",
                      "properties": {
                        "valid": {
                          "type": "boolean",
                          "example": true
                        },
                        "discountAmount": {
                          "type": "number",
                          "example": 200
                        },
                        "finalTotal": {
                          "type": "number",
                          "example": 150
                        },
                        "coupon": {
                          "type": "object"
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    },
    "/api/public/reels": {
      "get": {
        "tags": [
          "Public-Discovery"
        ],
        "summary": "Get Curated Public Reels",
        "description": "Returns active curated video reels with linked dishes and kitchens for the mobile/web explore feed.",
        "responses": {
          "200": {
            "description": "List of curated reels",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "data": {
                      "type": "object",
                      "properties": {
                        "reels": {
                          "type": "array",
                          "items": {
                            "type": "object",
                            "properties": {
                              "id": {
                                "type": "string"
                              },
                              "mediaUrl": {
                                "type": "string"
                              },
                              "caption": {
                                "type": "string"
                              },
                              "permalink": {
                                "type": "string"
                              },
                              "seller": {
                                "type": "object"
                              },
                              "foodItem": {
                                "type": "object"
                              }
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    },
    "/api/public/settings": {
      "get": {
        "tags": [
          "Public-Discovery"
        ],
        "summary": "Get Public System Settings (Room Module & Chatbot Status)",
        "description": "Retrieves public platform configurations, including whether the Room Rental Module is enabled (`isRoomEnabled`) and whether the Customer AI Chatbot is active (`isChatbotEnabled`).",
        "responses": {
          "200": {
            "description": "Public system settings",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "data": {
                      "type": "object",
                      "properties": {
                        "isRoomEnabled": {
                          "type": "boolean",
                          "description": "Flag indicating whether Room Rental & Booking functionality is enabled platform-wide",
                          "example": true
                        },
                        "ENABLE_ROOM_MODULE": {
                          "type": "string",
                          "description": "String representation of room module status (\"true\" | \"false\")",
                          "example": "true"
                        },
                        "isChatbotEnabled": {
                          "type": "boolean",
                          "description": "Flag indicating whether the customer support chatbot widget is enabled",
                          "example": true
                        },
                        "ENABLE_CHATBOT": {
                          "type": "string",
                          "description": "String representation of chatbot status (\"true\" | \"false\")",
                          "example": "true"
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    },
    "/api/public/maps/config": {
      "get": {
        "tags": [
          "Google-Maps-Location"
        ],
        "summary": "Get Google Maps Configuration Status",
        "description": "Checks if the server environment has a configured Google Maps API key, provides key status, and fallback map providers.",
        "responses": {
          "200": {
            "description": "Google Maps configuration status",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "data": {
                      "type": "object",
                      "properties": {
                        "isConfigured": {
                          "type": "boolean",
                          "example": true
                        },
                        "apiKey": {
                          "type": "string",
                          "nullable": true
                        },
                        "provider": {
                          "type": "string",
                          "example": "google_maps"
                        },
                        "defaultCenter": {
                          "type": "object"
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    },
    "/api/public/maps/autocomplete": {
      "get": {
        "tags": [
          "Google-Maps-Location"
        ],
        "summary": "Google Places Autocomplete Suggestions",
        "description": "Searches addresses, societies, buildings, and landmarks in real-time with India/Pune location bias. Falls back to OpenStreetMap Nominatim and Pune PIN directory if key is unconfigured.",
        "parameters": [
          {
            "name": "input",
            "in": "query",
            "required": true,
            "schema": {
              "type": "string"
            },
            "description": "Search query or address prefix"
          },
          {
            "name": "sessionToken",
            "in": "query",
            "required": false,
            "schema": {
              "type": "string"
            },
            "description": "Optional session token for Places billing grouping"
          },
          {
            "name": "lat",
            "in": "query",
            "required": false,
            "schema": {
              "type": "number"
            },
            "description": "Center latitude for location bias (default: 18.5204 Pune)"
          },
          {
            "name": "lng",
            "in": "query",
            "required": false,
            "schema": {
              "type": "number"
            },
            "description": "Center longitude for location bias (default: 73.8567 Pune)"
          }
        ],
        "responses": {
          "200": {
            "description": "Places suggestions list",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "data": {
                      "type": "object",
                      "properties": {
                        "suggestions": {
                          "type": "array"
                        },
                        "provider": {
                          "type": "string",
                          "example": "google_places"
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    },
    "/api/public/maps/place-details": {
      "get": {
        "tags": [
          "Google-Maps-Location"
        ],
        "summary": "Google Place Details",
        "description": "Retrieves exact coordinates, formatted address, and parsed address components (pincode, street, locality, city) for a given place_id.",
        "parameters": [
          {
            "name": "placeId",
            "in": "query",
            "required": true,
            "schema": {
              "type": "string"
            },
            "description": "Google Place ID returned by autocomplete"
          }
        ],
        "responses": {
          "200": {
            "description": "Detailed address and coordinate info",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "data": {
                      "type": "object"
                    }
                  }
                }
              }
            }
          }
        }
      }
    },
    "/api/public/maps/reverse-geocode": {
      "get": {
        "tags": [
          "Google-Maps-Location"
        ],
        "summary": "Google Maps Reverse Geocoding",
        "description": "Converts latitude and longitude GPS coordinates into normalized street, locality, landmark, house number, city, and 6-digit postal code.",
        "parameters": [
          {
            "name": "lat",
            "in": "query",
            "required": true,
            "schema": {
              "type": "number"
            },
            "description": "Latitude"
          },
          {
            "name": "lng",
            "in": "query",
            "required": true,
            "schema": {
              "type": "number"
            },
            "description": "Longitude"
          }
        ],
        "responses": {
          "200": {
            "description": "Resolved address details",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "data": {
                      "type": "object"
                    }
                  }
                }
              }
            }
          }
        }
      }
    },
    "/api/public/maps/geocode": {
      "get": {
        "tags": [
          "Google-Maps-Location"
        ],
        "summary": "Google Maps Forward Geocoding",
        "description": "Converts a human-readable address query into latitude, longitude, and structured components.",
        "parameters": [
          {
            "name": "address",
            "in": "query",
            "required": true,
            "schema": {
              "type": "string"
            },
            "description": "Address or area text"
          }
        ],
        "responses": {
          "200": {
            "description": "Resolved coordinates and components",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "data": {
                      "type": "object"
                    }
                  }
                }
              }
            }
          }
        }
      }
    },
    "/api/seller/export-data": {
      "get": {
        "tags": [
          "Seller-Profile"
        ],
        "summary": "Export Seller Business Data",
        "description": "Exports complete kitchen business profile, dish inventory, and historical orders in JSON/CSV format for archival.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "Exported business data",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "data": {
                      "type": "object"
                    },
                    "message": {
                      "type": "string",
                      "example": "Seller business data exported successfully"
                    }
                  }
                }
              }
            }
          }
        }
      }
    },
    "/api/admin/reels": {
      "get": {
        "tags": [
          "Admin-Superadmin"
        ],
        "summary": "List Administrative Reels",
        "description": "Retrieves all Instagram reels for administrative curation and kitchen tagging.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "page",
            "in": "query",
            "required": false,
            "schema": {
              "type": "number",
              "example": 1
            }
          },
          {
            "name": "limit",
            "in": "query",
            "required": false,
            "schema": {
              "type": "number",
              "example": 20
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Administrative reels list",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "data": {
                      "type": "object"
                    }
                  }
                }
              }
            }
          }
        }
      }
    },
    "/api/admin/reels/{id}": {
      "patch": {
        "tags": [
          "Admin-Superadmin"
        ],
        "summary": "Update Admin Reel Curation",
        "description": "Updates linked seller, food item, active visibility status, or display order for a reel.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "properties": {
                  "sellerId": {
                    "type": "string",
                    "nullable": true
                  },
                  "foodItemId": {
                    "type": "string",
                    "nullable": true
                  },
                  "isActive": {
                    "type": "boolean",
                    "example": true
                  },
                  "displayOrder": {
                    "type": "number",
                    "example": 1
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Reel updated successfully"
          }
        }
      },
      "delete": {
        "tags": [
          "Admin-Superadmin"
        ],
        "summary": "Delete Admin Reel",
        "description": "Removes a reel from the platform.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "schema": {
              "type": "string"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Reel deleted successfully"
          }
        }
      }
    },
    "/api/admin/reels/sellers-and-dishes": {
      "get": {
        "tags": [
          "Admin-Superadmin"
        ],
        "summary": "Get Sellers and Dishes for Reel Tagging",
        "description": "Retrieves the roster of active verified kitchens and dishes for tagging in reels.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "Sellers and dishes list",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "data": {
                      "type": "object"
                    }
                  }
                }
              }
            }
          }
        }
      }
    },
    "/api/admin/reels/sync": {
      "post": {
        "tags": [
          "Admin-Superadmin"
        ],
        "summary": "Sync Instagram Reels",
        "description": "Triggers Instagram Graph API sync to pull new reels from the brand's connected Instagram account.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "Sync completed successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Instagram reels synced successfully."
                    },
                    "data": {
                      "type": "object"
                    }
                  }
                }
              }
            }
          }
        }
      }
    },
    "/api/user/notifications": {
      "get": {
        "tags": [
          "Customer-Notifications"
        ],
        "summary": "Get Customer Notifications",
        "description": "Fetch real-time notifications for the authenticated customer including live order status updates, meal subscription deliveries, room bookings, coupons, and support messages.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "category",
            "in": "query",
            "description": "Filter notifications by category (all, orders, subscriptions, bookings, offers, support, system, unread)",
            "schema": {
              "type": "string",
              "enum": [
                "all",
                "orders",
                "subscriptions",
                "bookings",
                "offers",
                "support",
                "system",
                "unread"
              ],
              "default": "all"
            }
          },
          {
            "name": "severity",
            "in": "query",
            "description": "Filter by severity level",
            "schema": {
              "type": "string",
              "enum": [
                "all",
                "info",
                "success",
                "warning",
                "critical"
              ],
              "default": "all"
            }
          },
          {
            "name": "unreadOnly",
            "in": "query",
            "description": "When true, returns only unread notifications",
            "schema": {
              "type": "boolean",
              "default": false
            }
          },
          {
            "name": "limit",
            "in": "query",
            "description": "Maximum number of notifications to return",
            "schema": {
              "type": "integer",
              "default": 50
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Customer notifications list with unread counter and category metrics",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Customer notifications fetched successfully"
                    },
                    "data": {
                      "type": "object",
                      "properties": {
                        "unreadCount": {
                          "type": "integer",
                          "example": 3
                        },
                        "totalCount": {
                          "type": "integer",
                          "example": 12
                        },
                        "filteredCount": {
                          "type": "integer",
                          "example": 12
                        },
                        "countsByCategory": {
                          "type": "object",
                          "properties": {
                            "all": {
                              "type": "integer",
                              "example": 12
                            },
                            "orders": {
                              "type": "integer",
                              "example": 5
                            },
                            "subscriptions": {
                              "type": "integer",
                              "example": 4
                            },
                            "bookings": {
                              "type": "integer",
                              "example": 1
                            },
                            "offers": {
                              "type": "integer",
                              "example": 2
                            },
                            "support": {
                              "type": "integer",
                              "example": 0
                            },
                            "system": {
                              "type": "integer",
                              "example": 0
                            }
                          }
                        },
                        "notifications": {
                          "type": "array",
                          "items": {
                            "type": "object",
                            "properties": {
                              "id": {
                                "type": "string",
                                "example": "user-ord-cm8190-delivered"
                              },
                              "category": {
                                "type": "string",
                                "example": "orders"
                              },
                              "title": {
                                "type": "string",
                                "example": "Order Delivered! - #A1B2C3"
                              },
                              "message": {
                                "type": "string",
                                "example": "Your meal from Royal Kitchen was delivered successfully. Enjoy your food!"
                              },
                              "details": {
                                "type": "string",
                                "example": "Total: ₹380 • Payment: Online (PAID)"
                              },
                              "timestamp": {
                                "type": "string",
                                "example": "2026-10-15T10:30:00.000Z"
                              },
                              "timeAgo": {
                                "type": "string",
                                "example": "25m ago"
                              },
                              "isRead": {
                                "type": "boolean",
                                "example": false
                              },
                              "severity": {
                                "type": "string",
                                "enum": [
                                  "info",
                                  "success",
                                  "warning",
                                  "critical"
                                ],
                                "example": "success"
                              },
                              "actionLabel": {
                                "type": "string",
                                "example": "View Order"
                              },
                              "actionHref": {
                                "type": "string",
                                "example": "/orders"
                              }
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "401": {
            "$ref": "#/components/responses/UnauthorizedError"
          }
        }
      },
      "patch": {
        "tags": [
          "Customer-Notifications"
        ],
        "summary": "Mark All Customer Notifications as Read",
        "description": "Marks all current notifications as read for the authenticated customer.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "All notifications marked as read",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "All customer notifications marked as read"
                    },
                    "data": {
                      "type": "object",
                      "properties": {
                        "count": {
                          "type": "integer",
                          "example": 12
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "401": {
            "$ref": "#/components/responses/UnauthorizedError"
          }
        }
      },
      "delete": {
        "tags": [
          "Customer-Notifications"
        ],
        "summary": "Clear All Customer Notifications",
        "description": "Permanently clears all active notifications for the authenticated customer.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "All notifications cleared permanently",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "All customer notifications cleared permanently"
                    },
                    "data": {
                      "type": "object",
                      "properties": {
                        "cleared": {
                          "type": "boolean",
                          "example": true
                        },
                        "clearedAt": {
                          "type": "string",
                          "example": "2026-10-15T10:45:00.000Z"
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "401": {
            "$ref": "#/components/responses/UnauthorizedError"
          }
        }
      }
    },
    "/api/user/notifications/count": {
      "get": {
        "tags": [
          "Customer-Notifications"
        ],
        "summary": "Get Customer Unread Notification Count",
        "description": "Returns the unread notification badge counter and category breakdown for the customer header/navigation.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "Unread count summary",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Customer unread notification count fetched successfully"
                    },
                    "data": {
                      "type": "object",
                      "properties": {
                        "unreadCount": {
                          "type": "integer",
                          "example": 3
                        },
                        "totalCount": {
                          "type": "integer",
                          "example": 12
                        },
                        "countsByCategory": {
                          "type": "object",
                          "properties": {
                            "all": {
                              "type": "integer",
                              "example": 12
                            },
                            "orders": {
                              "type": "integer",
                              "example": 5
                            },
                            "subscriptions": {
                              "type": "integer",
                              "example": 4
                            },
                            "bookings": {
                              "type": "integer",
                              "example": 1
                            },
                            "offers": {
                              "type": "integer",
                              "example": 2
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "401": {
            "$ref": "#/components/responses/UnauthorizedError"
          }
        }
      }
    },
    "/api/user/notifications/{id}": {
      "patch": {
        "tags": [
          "Customer-Notifications"
        ],
        "summary": "Mark Single Customer Notification as Read / Unread",
        "description": "Marks a specific customer notification as read or unread.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "description": "Notification ID",
            "schema": {
              "type": "string"
            },
            "example": "user-ord-cm8190-delivered"
          }
        ],
        "requestBody": {
          "required": false,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "properties": {
                  "isRead": {
                    "type": "boolean",
                    "default": true
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Notification read state updated",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Notification marked as read"
                    },
                    "data": {
                      "type": "object",
                      "properties": {
                        "notificationId": {
                          "type": "string",
                          "example": "user-ord-cm8190-delivered"
                        },
                        "isRead": {
                          "type": "boolean",
                          "example": true
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "401": {
            "$ref": "#/components/responses/UnauthorizedError"
          }
        }
      },
      "delete": {
        "tags": [
          "Customer-Notifications"
        ],
        "summary": "Dismiss / Delete Single Customer Notification",
        "description": "Permanently removes a specific notification from the customer's view.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "description": "Notification ID",
            "schema": {
              "type": "string"
            },
            "example": "user-ord-cm8190-delivered"
          }
        ],
        "responses": {
          "200": {
            "description": "Notification dismissed",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Notification dismissed successfully"
                    },
                    "data": {
                      "type": "object",
                      "properties": {
                        "notificationId": {
                          "type": "string",
                          "example": "user-ord-cm8190-delivered"
                        },
                        "dismissed": {
                          "type": "boolean",
                          "example": true
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "401": {
            "$ref": "#/components/responses/UnauthorizedError"
          }
        }
      }
    },
    "/api/user/notifications/preferences": {
      "get": {
        "tags": [
          "Customer-Notifications"
        ],
        "summary": "Get Customer Notification Preferences",
        "description": "Fetches user notification channel and alert preferences.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "Customer notification preferences",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Customer notification preferences fetched successfully"
                    },
                    "data": {
                      "type": "object",
                      "properties": {
                        "orderUpdates": {
                          "type": "boolean",
                          "example": true
                        },
                        "promoOffers": {
                          "type": "boolean",
                          "example": true
                        },
                        "newMenu": {
                          "type": "boolean",
                          "example": true
                        },
                        "deliveryAlerts": {
                          "type": "boolean",
                          "example": true
                        },
                        "pushEnabled": {
                          "type": "boolean",
                          "example": true
                        },
                        "emailEnabled": {
                          "type": "boolean",
                          "example": true
                        },
                        "smsEnabled": {
                          "type": "boolean",
                          "example": true
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "401": {
            "$ref": "#/components/responses/UnauthorizedError"
          }
        }
      },
      "put": {
        "tags": [
          "Customer-Notifications"
        ],
        "summary": "Update Customer Notification Preferences",
        "description": "Updates user notification channels (push, email, SMS) and alert categories.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "properties": {
                  "orderUpdates": {
                    "type": "boolean",
                    "example": true
                  },
                  "promoOffers": {
                    "type": "boolean",
                    "example": true
                  },
                  "newMenu": {
                    "type": "boolean",
                    "example": true
                  },
                  "deliveryAlerts": {
                    "type": "boolean",
                    "example": true
                  },
                  "pushEnabled": {
                    "type": "boolean",
                    "example": true
                  },
                  "emailEnabled": {
                    "type": "boolean",
                    "example": true
                  },
                  "smsEnabled": {
                    "type": "boolean",
                    "example": true
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Preferences updated successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Customer notification preferences updated successfully"
                    },
                    "data": {
                      "type": "object",
                      "properties": {
                        "preferences": {
                          "type": "object",
                          "properties": {
                            "orderUpdates": {
                              "type": "boolean"
                            },
                            "promoOffers": {
                              "type": "boolean"
                            },
                            "newMenu": {
                              "type": "boolean"
                            },
                            "deliveryAlerts": {
                              "type": "boolean"
                            },
                            "pushEnabled": {
                              "type": "boolean"
                            },
                            "emailEnabled": {
                              "type": "boolean"
                            },
                            "smsEnabled": {
                              "type": "boolean"
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "401": {
            "$ref": "#/components/responses/UnauthorizedError"
          }
        }
      }
    },
    "/api/public/meal-plans/slots": {
      "get": {
        "tags": [
          "Public-Discovery",
          "Seller-Meal-Plans"
        ],
        "summary": "Get Predefined Platform Meal Slots",
        "description": "Returns the 6 standardized platform meal slots (Breakfast, Morning Meal, Lunch, Evening Snack, Dinner, Late-Night Snack) and centrally configured delivery timing windows.",
        "responses": {
          "200": {
            "description": "List of standardized meal slots",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Predefined meal slots fetched successfully"
                    },
                    "data": {
                      "type": "object",
                      "properties": {
                        "slots": {
                          "type": "array",
                          "items": {
                            "type": "object",
                            "properties": {
                              "id": {
                                "type": "string",
                                "example": "breakfast"
                              },
                              "name": {
                                "type": "string",
                                "example": "Breakfast"
                              },
                              "subtitle": {
                                "type": "string",
                                "example": "Morning breakfast / Nasta"
                              },
                              "defaultTimeRange": {
                                "type": "string",
                                "example": "07:30 AM – 09:30 AM"
                              },
                              "order": {
                                "type": "integer",
                                "example": 1
                              },
                              "isActive": {
                                "type": "boolean",
                                "example": true
                              }
                            }
                          }
                        },
                        "total": {
                          "type": "integer",
                          "example": 6
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    },
    "/api/seller/meal-plans/deliveries": {
      "get": {
        "tags": [
          "Seller-Meal-Plans"
        ],
        "summary": "Get Seller Meal Subscription Deliveries",
        "description": "Fetches scheduled meal deliveries for the seller for a specific date, with optional slot filtering (breakfast, morning_meal, lunch, evening_snack, dinner, late_night_snack) and slot delivery counters.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "parameters": [
          {
            "name": "date",
            "in": "query",
            "description": "Scheduled date in YYYY-MM-DD format (defaults to today)",
            "schema": {
              "type": "string",
              "example": "2026-10-15"
            }
          },
          {
            "name": "slotId",
            "in": "query",
            "description": "Meal slot filter ID (breakfast, morning_meal, lunch, evening_snack, dinner, late_night_snack) or 'all'",
            "schema": {
              "type": "string",
              "default": "all",
              "example": "lunch"
            }
          },
          {
            "name": "status",
            "in": "query",
            "description": "Delivery status filter (PENDING, DELIVERED, NOT_DELIVERED, SKIPPED_PAUSED)",
            "schema": {
              "type": "string"
            }
          },
          {
            "name": "search",
            "in": "query",
            "description": "Search keyword matching customer name, phone, address, or subscription ID",
            "schema": {
              "type": "string"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Deliveries list with slot breakdown counts",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Meal subscription deliveries fetched successfully"
                    },
                    "data": {
                      "type": "object",
                      "properties": {
                        "date": {
                          "type": "string",
                          "example": "2026-10-15"
                        },
                        "slotId": {
                          "type": "string",
                          "example": "all"
                        },
                        "totalDeliveries": {
                          "type": "integer",
                          "example": 14
                        },
                        "slotCounts": {
                          "type": "object",
                          "properties": {
                            "all": {
                              "type": "integer",
                              "example": 14
                            },
                            "breakfast": {
                              "type": "integer",
                              "example": 5
                            },
                            "morning_meal": {
                              "type": "integer",
                              "example": 2
                            },
                            "lunch": {
                              "type": "integer",
                              "example": 4
                            },
                            "evening_snack": {
                              "type": "integer",
                              "example": 1
                            },
                            "dinner": {
                              "type": "integer",
                              "example": 2
                            },
                            "late_night_snack": {
                              "type": "integer",
                              "example": 0
                            }
                          }
                        },
                        "deliveries": {
                          "type": "array",
                          "items": {
                            "type": "object",
                            "properties": {
                              "id": {
                                "type": "string",
                                "example": "del_123"
                              },
                              "subscriptionId": {
                                "type": "string"
                              },
                              "slotId": {
                                "type": "string",
                                "example": "lunch"
                              },
                              "slotName": {
                                "type": "string",
                                "example": "Lunch"
                              },
                              "scheduledTime": {
                                "type": "string",
                                "example": "12:30 PM – 02:00 PM"
                              },
                              "status": {
                                "type": "string",
                                "example": "PENDING"
                              },
                              "scheduledDate": {
                                "type": "string",
                                "example": "2026-10-15"
                              },
                              "subscription": {
                                "type": "object",
                                "properties": {
                                  "id": {
                                    "type": "string"
                                  },
                                  "tier": {
                                    "type": "string",
                                    "example": "Bronze"
                                  },
                                  "deliveryAddress": {
                                    "type": "string"
                                  },
                                  "contactPhone": {
                                    "type": "string"
                                  },
                                  "user": {
                                    "type": "object",
                                    "properties": {
                                      "id": {
                                        "type": "string"
                                      },
                                      "name": {
                                        "type": "string",
                                        "example": "Rahul Sharma"
                                      },
                                      "phone": {
                                        "type": "string",
                                        "example": "9876543210"
                                      }
                                    }
                                  }
                                }
                              }
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "401": {
            "$ref": "#/components/responses/UnauthorizedError"
          }
        }
      }
    },
    "/api/seller/meal-plans/delivery-status": {
      "post": {
        "tags": [
          "Seller-Meal-Plans"
        ],
        "summary": "Update Meal Slot Delivery Status",
        "description": "Marks a scheduled meal subscription delivery occurrence as DELIVERED, NOT_DELIVERED, PENDING, or SKIPPED_PAUSED.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "subscriptionId",
                  "date",
                  "status"
                ],
                "properties": {
                  "subscriptionId": {
                    "type": "string",
                    "example": "sub_12345"
                  },
                  "date": {
                    "type": "string",
                    "example": "2026-10-15"
                  },
                  "slotId": {
                    "type": "string",
                    "example": "lunch"
                  },
                  "status": {
                    "type": "string",
                    "enum": [
                      "PENDING",
                      "DELIVERED",
                      "NOT_DELIVERED",
                      "SKIPPED_PAUSED"
                    ],
                    "example": "DELIVERED"
                  },
                  "note": {
                    "type": "string",
                    "example": "Handed over to recipient"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Delivery status updated successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Meal delivery status updated successfully"
                    },
                    "data": {
                      "type": "object",
                      "properties": {
                        "success": {
                          "type": "boolean",
                          "example": true
                        },
                        "delivery": {
                          "type": "object"
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "400": {
            "$ref": "#/components/responses/ValidationError"
          },
          "401": {
            "$ref": "#/components/responses/UnauthorizedError"
          }
        }
      },
      "patch": {
        "tags": [
          "Seller-Meal-Plans"
        ],
        "summary": "Update Meal Slot Delivery Status (PATCH)",
        "description": "Alias to POST /api/seller/meal-plans/delivery-status",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "subscriptionId",
                  "date",
                  "status"
                ],
                "properties": {
                  "subscriptionId": {
                    "type": "string"
                  },
                  "date": {
                    "type": "string"
                  },
                  "slotId": {
                    "type": "string"
                  },
                  "status": {
                    "type": "string"
                  },
                  "note": {
                    "type": "string"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Delivery status updated successfully"
          }
        }
      },
      "put": {
        "tags": [
          "Seller-Meal-Plans"
        ],
        "summary": "Update Meal Slot Delivery Status (PUT)",
        "description": "Alias to POST /api/seller/meal-plans/delivery-status",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "subscriptionId",
                  "date",
                  "status"
                ],
                "properties": {
                  "subscriptionId": {
                    "type": "string"
                  },
                  "date": {
                    "type": "string"
                  },
                  "slotId": {
                    "type": "string"
                  },
                  "status": {
                    "type": "string"
                  },
                  "note": {
                    "type": "string"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Delivery status updated successfully"
          }
        }
      }
    },
    "/api/seller/meal-plans/timings": {
      "get": {
        "tags": [
          "Seller-Meal-Plans"
        ],
        "summary": "Get Meal Subscription Delivery Timings",
        "description": "Fetches current configured delivery windows for all standardized meal slots.",
        "responses": {
          "200": {
            "description": "Timings configuration",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Meal subscription timings fetched successfully"
                    },
                    "data": {
                      "type": "object",
                      "properties": {
                        "slots": {
                          "type": "array",
                          "items": {
                            "type": "object"
                          }
                        },
                        "total": {
                          "type": "integer",
                          "example": 6
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      },
      "put": {
        "tags": [
          "Seller-Meal-Plans"
        ],
        "summary": "Update Central Meal Slot Delivery Timings",
        "description": "Updates delivery time windows for meal slots. Accepts single slot timing ({ slotId, defaultTimeRange }) or dictionary ({ timings: { [slotId]: timeRange } }).",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "properties": {
                  "slotId": {
                    "type": "string",
                    "example": "breakfast"
                  },
                  "defaultTimeRange": {
                    "type": "string",
                    "example": "07:30 AM – 09:30 AM"
                  },
                  "timings": {
                    "type": "object",
                    "additionalProperties": {
                      "type": "string"
                    },
                    "example": {
                      "breakfast": "07:30 AM – 09:30 AM",
                      "lunch": "12:30 PM – 02:00 PM"
                    }
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Timings updated successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Meal subscription timings updated successfully."
                    },
                    "data": {
                      "type": "object",
                      "properties": {
                        "success": {
                          "type": "boolean",
                          "example": true
                        },
                        "timings": {
                          "type": "object"
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "400": {
            "$ref": "#/components/responses/ValidationError"
          },
          "401": {
            "$ref": "#/components/responses/UnauthorizedError"
          }
        }
      },
      "patch": {
        "tags": [
          "Seller-Meal-Plans"
        ],
        "summary": "Update Central Meal Slot Delivery Timings (PATCH)",
        "description": "Alias to PUT /api/seller/meal-plans/timings",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "properties": {
                  "slotId": {
                    "type": "string"
                  },
                  "defaultTimeRange": {
                    "type": "string"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Timings updated successfully"
          }
        }
      },
      "post": {
        "tags": [
          "Seller-Meal-Plans"
        ],
        "summary": "Update Central Meal Slot Delivery Timings (POST)",
        "description": "Alias to PUT /api/seller/meal-plans/timings",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "properties": {
                  "slotId": {
                    "type": "string"
                  },
                  "defaultTimeRange": {
                    "type": "string"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Timings updated successfully"
          }
        }
      }
    },
    "/api/public/live/stream": {
      "get": {
        "tags": [
          "Public-Discovery"
        ],
        "summary": "Public Real-Time Live Shop Event Stream (SSE)",
        "description": "Server-Sent Events (SSE) stream for public live kitchen statuses, order broadcasts, and item availability.",
        "parameters": [
          {
            "name": "sellerId",
            "in": "query",
            "description": "Optional seller ID filter",
            "schema": {
              "type": "string"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Event stream connection established",
            "content": {
              "text/event-stream": {
                "schema": {
                  "type": "string",
                  "example": "event: connected\ndata: {\"connected\":true}"
                }
              }
            }
          }
        }
      }
    },
    "/api/categories": {
      "get": {
        "tags": [
          "Public-Discovery"
        ],
        "summary": "Public Categories Discovery (Root Alias)",
        "description": "Fetches food categories, subcategories, and active category trees for customer discovery.",
        "responses": {
          "200": {
            "description": "Categories list",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Categories fetched successfully"
                    },
                    "data": {
                      "type": "array",
                      "items": {
                        "type": "object",
                        "properties": {
                          "id": {
                            "type": "string"
                          },
                          "name": {
                            "type": "string",
                            "example": "Indian Thali"
                          },
                          "slug": {
                            "type": "string",
                            "example": "indian-thali"
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    },
    "/api/explore": {
      "get": {
        "tags": [
          "Public-Discovery"
        ],
        "summary": "Public Explore Page Discovery (Root Alias)",
        "description": "Aggregates featured cloud kitchens, top dishes, active banners, and room listings for mobile and web explore screens.",
        "responses": {
          "200": {
            "description": "Explore composite data",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Explore data fetched successfully"
                    },
                    "data": {
                      "type": "object",
                      "properties": {
                        "sellers": {
                          "type": "array",
                          "items": {
                            "type": "object"
                          }
                        },
                        "dishes": {
                          "type": "array",
                          "items": {
                            "type": "object"
                          }
                        },
                        "rooms": {
                          "type": "array",
                          "items": {
                            "type": "object"
                          }
                        },
                        "banners": {
                          "type": "array",
                          "items": {
                            "type": "object"
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    },
    "/api/meal-plans": {
      "get": {
        "tags": [
          "Public-Discovery",
          "Customer-Meal-Subscriptions"
        ],
        "summary": "Public Active Meal Plans (Root Alias)",
        "description": "Fetches active recurring seller meal subscription plans available for customer subscription.",
        "responses": {
          "200": {
            "description": "Public meal plans list",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Meal plans fetched successfully"
                    },
                    "data": {
                      "type": "array",
                      "items": {
                        "type": "object",
                        "properties": {
                          "id": {
                            "type": "string"
                          },
                          "name": {
                            "type": "string",
                            "example": "Student Saver Plan"
                          },
                          "tier": {
                            "type": "string",
                            "example": "Bronze"
                          },
                          "weeklyPrice": {
                            "type": "string",
                            "example": "₹899"
                          },
                          "monthlyPrice": {
                            "type": "string",
                            "example": "₹3499"
                          },
                          "duration": {
                            "type": "string",
                            "example": "1 Month"
                          },
                          "features": {
                            "type": "array",
                            "items": {
                              "type": "string"
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    },
    "/api/promo-banners": {
      "get": {
        "tags": [
          "Public-Discovery"
        ],
        "summary": "Public Home Promo Banners (Root Alias)",
        "description": "Returns currently active promotional and advertising banners displayed on mobile and desktop home feeds.",
        "responses": {
          "200": {
            "description": "Active promo banners list",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Promo banners fetched successfully"
                    },
                    "data": {
                      "type": "array",
                      "items": {
                        "type": "object",
                        "properties": {
                          "id": {
                            "type": "string"
                          },
                          "title": {
                            "type": "string",
                            "example": "Flat 20% Off Weekend Feast"
                          },
                          "imageUrl": {
                            "type": "string"
                          },
                          "linkUrl": {
                            "type": "string"
                          },
                          "isActive": {
                            "type": "boolean",
                            "example": true
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    },
    "/api/search": {
      "get": {
        "tags": [
          "Public-Discovery"
        ],
        "summary": "Public Global Search (Root Alias)",
        "description": "Performs instant fuzzy search across food dishes, cloud kitchen restaurants, and room rental listings.",
        "parameters": [
          {
            "name": "q",
            "in": "query",
            "description": "Keyword or dish name to search",
            "schema": {
              "type": "string",
              "example": "paneer"
            }
          },
          {
            "name": "category",
            "in": "query",
            "description": "Category ID filter",
            "schema": {
              "type": "string"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Search results",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "data": {
                      "type": "object",
                      "properties": {
                        "dishes": {
                          "type": "array",
                          "items": {
                            "type": "object"
                          }
                        },
                        "sellers": {
                          "type": "array",
                          "items": {
                            "type": "object"
                          }
                        },
                        "rooms": {
                          "type": "array",
                          "items": {
                            "type": "object"
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    },
    "/api/docs": {
      "get": {
        "tags": [
          "Documentation"
        ],
        "summary": "Get OpenAPI 3.0.3 Specification JSON",
        "description": "Returns the complete, live OpenAPI 3.0.3 specification JSON used by Swagger UI.",
        "responses": {
          "200": {
            "description": "OpenAPI specification JSON object",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object"
                }
              }
            }
          }
        }
      }
    },
    "/api/superadmin/room-toggle": {
      "get": {
        "tags": [
          "Admin-Superadmin",
          "Seller-Rooms"
        ],
        "summary": "Get Room Module Functionality Status",
        "description": "Returns whether the platform-wide Room Rental and Booking module is currently enabled (ENABLE_ROOM_MODULE: \"true\") or disabled (\"false\").",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "Current room module status",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "data": {
                      "type": "object",
                      "properties": {
                        "isRoomEnabled": {
                          "type": "boolean",
                          "example": true
                        },
                        "key": {
                          "type": "string",
                          "example": "ENABLE_ROOM_MODULE"
                        },
                        "value": {
                          "type": "string",
                          "example": "true"
                        }
                      }
                    },
                    "message": {
                      "type": "string",
                      "example": "Room module status retrieved successfully"
                    }
                  }
                }
              }
            }
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "403": {
            "$ref": "#/components/responses/Forbidden"
          }
        }
      },
      "patch": {
        "tags": [
          "Admin-Superadmin",
          "Seller-Rooms"
        ],
        "summary": "Toggle Room Module Functionality ON/OFF (PATCH)",
        "description": "Toggles or explicitly sets the platform-wide Room Rental & Booking functionality ON or OFF. If `isRoomEnabled` or `enabled` boolean is supplied, updates setting to that value. If empty body `{}` is supplied, automatically inverts the current state.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": false,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "properties": {
                  "isRoomEnabled": {
                    "type": "boolean",
                    "description": "Explicitly set room module ON (true) or OFF (false)",
                    "example": true
                  },
                  "enabled": {
                    "type": "boolean",
                    "description": "Alternative boolean alias for isRoomEnabled",
                    "example": true
                  },
                  "value": {
                    "type": "string",
                    "description": "String value: \"true\" or \"false\"",
                    "example": "true"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Room module status updated successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "data": {
                      "type": "object",
                      "properties": {
                        "isRoomEnabled": {
                          "type": "boolean",
                          "example": true
                        },
                        "key": {
                          "type": "string",
                          "example": "ENABLE_ROOM_MODULE"
                        },
                        "value": {
                          "type": "string",
                          "example": "true"
                        }
                      }
                    },
                    "message": {
                      "type": "string",
                      "example": "Room functionality enabled successfully"
                    }
                  }
                }
              }
            }
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "403": {
            "$ref": "#/components/responses/Forbidden"
          }
        }
      },
      "put": {
        "tags": [
          "Admin-Superadmin",
          "Seller-Rooms"
        ],
        "summary": "Toggle Room Module Functionality ON/OFF (PUT)",
        "description": "Alias for PATCH /api/superadmin/room-toggle.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": false,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "properties": {
                  "isRoomEnabled": {
                    "type": "boolean",
                    "example": true
                  },
                  "enabled": {
                    "type": "boolean",
                    "example": true
                  },
                  "value": {
                    "type": "string",
                    "example": "true"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Room module status updated successfully",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "403": {
            "$ref": "#/components/responses/Forbidden"
          }
        }
      },
      "post": {
        "tags": [
          "Admin-Superadmin",
          "Seller-Rooms"
        ],
        "summary": "Toggle Room Module Functionality ON/OFF (POST)",
        "description": "Alias for PATCH /api/superadmin/room-toggle.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": false,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "properties": {
                  "isRoomEnabled": {
                    "type": "boolean",
                    "example": true
                  },
                  "enabled": {
                    "type": "boolean",
                    "example": true
                  },
                  "value": {
                    "type": "string",
                    "example": "true"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Room module status updated successfully",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "403": {
            "$ref": "#/components/responses/Forbidden"
          }
        }
      }
    },
    "/api/auth/send-email-otp": {
      "post": {
        "tags": [
          "Authentication"
        ],
        "summary": "Send Email OTP Verification Code",
        "description": "Dispatches a 6-digit OTP code to the provided email address via SMTP for onboarding or verification. If `ALLOW_MASTER_OTP=true`, returns bypass code `123456` immediately without sending real email.",
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "email"
                ],
                "properties": {
                  "email": {
                    "type": "string",
                    "format": "email",
                    "example": "merchant@example.com"
                  },
                  "purpose": {
                    "type": "string",
                    "enum": [
                      "seller_onboarding",
                      "signup",
                      "register",
                      "forgot_password"
                    ],
                    "default": "seller_onboarding",
                    "example": "seller_onboarding"
                  },
                  "name": {
                    "type": "string",
                    "example": "Atharv"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "OTP sent successfully or master OTP ready",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Verification code has been sent to merchant@example.com. Valid for 10 minutes."
                    },
                    "email": {
                      "type": "string",
                      "example": "merchant@example.com"
                    },
                    "deliveryStatus": {
                      "type": "string",
                      "example": "DELIVERED"
                    },
                    "masterOtpActive": {
                      "type": "boolean",
                      "example": false
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Invalid email address",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                }
              }
            }
          },
          "409": {
            "description": "Account with email already exists",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                }
              }
            }
          },
          "500": {
            "description": "Failed to send verification email",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/auth/send-otp": {
      "post": {
        "tags": [
          "Authentication"
        ],
        "summary": "Send Mobile SMS OTP Verification Code",
        "description": "Sends a 6-digit SMS verification OTP to a 10-digit Indian mobile number via Way2Smart SMS gateway. Validates account existence for login or uniqueness for registration/onboarding. If `ALLOW_MASTER_OTP=true`, returns bypass code `123456` immediately without sending real SMS.",
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "phone"
                ],
                "properties": {
                  "phone": {
                    "type": "string",
                    "description": "10-digit Indian mobile number",
                    "example": "9876543210"
                  },
                  "purpose": {
                    "type": "string",
                    "enum": [
                      "login",
                      "seller_onboarding",
                      "signup",
                      "register"
                    ],
                    "default": "login",
                    "example": "login"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "SMS OTP sent successfully or master OTP ready",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Verification code sent successfully to +91 9876543210."
                    },
                    "phone": {
                      "type": "string",
                      "example": "9876543210"
                    },
                    "deliveryStatus": {
                      "type": "string",
                      "example": "DELIVERED"
                    },
                    "masterOtpActive": {
                      "type": "boolean",
                      "example": false
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Invalid mobile number format",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                }
              }
            }
          },
          "403": {
            "description": "Account deleted or inactive",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                }
              }
            }
          },
          "404": {
            "description": "No registered customer found with this number",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                }
              }
            }
          },
          "409": {
            "description": "Account already exists with this mobile number",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                }
              }
            }
          },
          "500": {
            "description": "SMS delivery failure",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/auth/verify-otp": {
      "post": {
        "tags": [
          "Authentication"
        ],
        "summary": "Verify 6-Digit OTP Code",
        "description": "Verifies the 6-digit OTP code submitted for an email address or mobile phone number. If master OTP mode is active, accepts `123456`. Consumes the OTP on success.",
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "otp"
                ],
                "properties": {
                  "otp": {
                    "type": "string",
                    "description": "6-digit OTP code",
                    "example": "123456"
                  },
                  "phone": {
                    "type": "string",
                    "description": "10-digit mobile number (if verifying phone)",
                    "example": "9876543210"
                  },
                  "email": {
                    "type": "string",
                    "format": "email",
                    "description": "Email address (if verifying email)",
                    "example": "merchant@example.com"
                  },
                  "purpose": {
                    "type": "string",
                    "example": "seller_onboarding"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "OTP verified successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "verified": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Mobile number verified successfully."
                    }
                  }
                }
              }
            }
          },
          "400": {
            "description": "Invalid or expired OTP code",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                }
              }
            }
          },
          "500": {
            "description": "Internal verification error",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                }
              }
            }
          }
        }
      }
    },
    "/api/cron/notifications": {
      "get": {
        "tags": [
          "Customer-Meal-Subscriptions",
          "Customer-Notifications"
        ],
        "summary": "Execute Subscription Notifications Cron (GET)",
        "description": "Scans upcoming meal subscriptions, renewal deadlines, delivery reminders, and expiring plans to trigger in-app notifications and alerts. Protected by CRON_SECRET authorization header or `?secret=` query parameter.",
        "parameters": [
          {
            "name": "secret",
            "in": "query",
            "required": false,
            "description": "CRON_SECRET authorization key",
            "schema": {
              "type": "string"
            }
          }
        ],
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "Notification checks executed successfully",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Notification checks completed successfully."
                    },
                    "data": {
                      "type": "object"
                    }
                  }
                }
              }
            }
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "500": {
            "$ref": "#/components/responses/InternalServerError"
          }
        }
      },
      "post": {
        "tags": [
          "Customer-Meal-Subscriptions",
          "Customer-Notifications"
        ],
        "summary": "Trigger Subscription Notifications Cron (POST)",
        "description": "POST alias for executing automated subscription notification checks.",
        "parameters": [
          {
            "name": "secret",
            "in": "query",
            "required": false,
            "description": "CRON_SECRET authorization key",
            "schema": {
              "type": "string"
            }
          }
        ],
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "Notification checks executed successfully",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          },
          "500": {
            "$ref": "#/components/responses/InternalServerError"
          }
        }
      }
    },
    "/api/public/legal": {
      "get": {
        "tags": [
          "Portal-Routes-And-Legal",
          "Public-Discovery"
        ],
        "summary": "Get Legal Policies Directory & Canonical URLs",
        "description": "Returns all official revised legal policies for Customer, Seller, and Rider apps along with canonical Production (`neocloudbites.com`, `seller.neocloudbites.com`, `rider.neocloudbites.com`), Development (`dev.neocloudbites.com`, `dev.seller.neocloudbites.com`, `dev.rider.neocloudbites.com`), and Localhost URLs.",
        "parameters": [
          {
            "name": "role",
            "in": "query",
            "required": false,
            "description": "Filter legal policies by portal role",
            "schema": {
              "type": "string",
              "enum": [
                "customer",
                "seller",
                "rider"
              ]
            }
          },
          {
            "name": "slug",
            "in": "query",
            "required": false,
            "description": "Filter by canonical slug or alias (e.g. termsandcondition, privacypolicy, cod-policy)",
            "schema": {
              "type": "string",
              "example": "termsandcondition"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Legal policy directory with canonical portal URLs",
            "content": {
              "application/json": {
                "schema": {
                  "type": "object",
                  "properties": {
                    "success": {
                      "type": "boolean",
                      "example": true
                    },
                    "message": {
                      "type": "string",
                      "example": "Legal policy directory fetched successfully."
                    },
                    "data": {
                      "type": "object",
                      "properties": {
                        "company": {
                          "type": "object"
                        },
                        "totalCount": {
                          "type": "integer",
                          "example": 30
                        },
                        "policies": {
                          "type": "array",
                          "items": {
                            "type": "object",
                            "properties": {
                              "role": {
                                "type": "string",
                                "example": "seller"
                              },
                              "slug": {
                                "type": "string",
                                "example": "termsandcondition"
                              },
                              "title": {
                                "type": "string",
                                "example": "Seller Agreement"
                              },
                              "path": {
                                "type": "string",
                                "example": "/termsandcondition"
                              },
                              "urls": {
                                "type": "object",
                                "properties": {
                                  "production": {
                                    "type": "string",
                                    "example": "https://seller.neocloudbites.com/termsandcondition"
                                  },
                                  "development": {
                                    "type": "string",
                                    "example": "https://dev.seller.neocloudbites.com/termsandcondition"
                                  },
                                  "local": {
                                    "type": "string",
                                    "example": "http://seller.localhost:3000/termsandcondition"
                                  }
                                }
                              }
                            }
                          }
                        }
                      }
                    }
                  }
                }
              }
            }
          },
          "400": {
            "$ref": "#/components/responses/ValidationError"
          },
          "404": {
            "$ref": "#/components/responses/NotFound"
          }
        }
      }
    },
    "/api/public/portal-routes": {
      "get": {
        "tags": [
          "Portal-Routes-And-Legal",
          "Public-Discovery"
        ],
        "summary": "Get Customer, Seller & Rider Subdomain Origins and Routes",
        "description": "Returns the canonical subdomain URLs (`seller.neocloudbites.com`, `rider.neocloudbites.com`, `dev.seller.neocloudbites.com`, `dev.rider.neocloudbites.com`) and page route mappings for Customer, Seller, and Rider portals.",
        "parameters": [
          {
            "name": "env",
            "in": "query",
            "required": false,
            "description": "Filter by deployment environment",
            "schema": {
              "type": "string",
              "enum": [
                "production",
                "development",
                "local"
              ]
            }
          },
          {
            "name": "portal",
            "in": "query",
            "required": false,
            "description": "Filter by portal entity",
            "schema": {
              "type": "string",
              "enum": [
                "customer",
                "seller",
                "rider"
              ]
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Subdomain origins, route maps, and legal URLs",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          },
          "400": {
            "$ref": "#/components/responses/ValidationError"
          }
        }
      }
    },
    "/api/public/orders/{id}": {
      "get": {
        "tags": [
          "Public-Discovery",
          "Customer-User"
        ],
        "summary": "Track Public Order Details by ID or Tracking Code",
        "description": "Retrieves public order tracking details (status, kitchen info, items, delivery ETA) without requiring authentication.",
        "parameters": [
          {
            "name": "id",
            "in": "path",
            "required": true,
            "description": "Order ID or short order reference",
            "schema": {
              "type": "string"
            }
          }
        ],
        "responses": {
          "200": {
            "description": "Public order tracking details",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          },
          "404": {
            "$ref": "#/components/responses/NotFound"
          }
        }
      }
    },
    "/api/seller/readiness": {
      "get": {
        "tags": [
          "Seller-Profile"
        ],
        "summary": "Get Seller Kitchen Readiness Checklist",
        "description": "Returns the 7-step onboarding readiness checklist (card photo, cover image, delivery radius, operating hours, UPI ID, delivery agent, menu items).",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "responses": {
          "200": {
            "description": "Readiness checklist state",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          }
        }
      },
      "post": {
        "tags": [
          "Seller-Profile"
        ],
        "summary": "Update Seller Kitchen Readiness Step",
        "description": "Marks readiness checklist steps (delivery radius, operating hours, UPI payment ID, or completion state) as reviewed/completed.",
        "security": [
          {
            "BearerAuth": []
          }
        ],
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "properties": {
                  "step": {
                    "type": "string",
                    "enum": [
                      "delivery_radius",
                      "operating_hours",
                      "upi_payment"
                    ]
                  },
                  "deliveryRadiusKm": {
                    "type": "number",
                    "example": 5
                  },
                  "operatingHours": {
                    "type": "string",
                    "example": "[]"
                  },
                  "upiId": {
                    "type": "string",
                    "example": "kitchen@okhdfcbank"
                  },
                  "isReadinessCompleted": {
                    "type": "boolean"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Readiness checklist updated",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          },
          "400": {
            "$ref": "#/components/responses/ValidationError"
          },
          "401": {
            "$ref": "#/components/responses/Unauthorized"
          }
        }
      }
    },
    "/api/seller/subscription/onboarding/create-order": {
      "post": {
        "tags": [
          "Seller-Subscriptions",
          "Authentication"
        ],
        "summary": "Create Pre-Registration Subscription Order (Onboarding Step 1)",
        "description": "Creates a Razorpay subscription order (or returns a signed free token for 100% coupons) BEFORE seller account submission during Onboarding Step 1.",
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "planId"
                ],
                "properties": {
                  "planId": {
                    "type": "string",
                    "example": "plan_uuid_here"
                  },
                  "couponCode": {
                    "type": "string",
                    "example": "LAUNCH50"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Razorpay order or signed pre-registration payment token returned",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          },
          "400": {
            "$ref": "#/components/responses/ValidationError"
          },
          "404": {
            "$ref": "#/components/responses/NotFound"
          }
        }
      }
    },
    "/api/seller/subscription/onboarding/verify": {
      "post": {
        "tags": [
          "Seller-Subscriptions",
          "Authentication"
        ],
        "summary": "Verify Pre-Registration Subscription Payment (Onboarding Step 1)",
        "description": "Verifies Razorpay signature for an onboarding subscription payment and returns a signed preRegPaymentToken to submit with POST /api/auth/register at final step.",
        "requestBody": {
          "required": true,
          "content": {
            "application/json": {
              "schema": {
                "type": "object",
                "required": [
                  "razorpay_order_id",
                  "razorpay_payment_id",
                  "razorpay_signature"
                ],
                "properties": {
                  "razorpay_order_id": {
                    "type": "string"
                  },
                  "razorpay_payment_id": {
                    "type": "string"
                  },
                  "razorpay_signature": {
                    "type": "string"
                  }
                }
              }
            }
          }
        },
        "responses": {
          "200": {
            "description": "Verified payment and signed preRegPaymentToken",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/StandardResponse"
                }
              }
            }
          },
          "400": {
            "$ref": "#/components/responses/ValidationError"
          },
          "409": {
            "description": "Payment already claimed by another registration",
            "content": {
              "application/json": {
                "schema": {
                  "$ref": "#/components/schemas/ErrorResponse"
                }
              }
            }
          }
        }
      }
    }
  }
};


