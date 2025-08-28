# MVC Architecture Structure

This project now follows the **Model-View-Controller (MVC)** pattern for better separation of concerns and maintainability.

## 🏗️ **Architecture Overview**

```
backend/
├── models/          # Data models (MongoDB schemas)
├── views/           # API responses (JSON)
├── controllers/     # Request handlers
├── services/        # Business logic
├── routes/          # Route definitions
├── middleware/      # Custom middleware
└── config/          # Configuration files
```

## 📋 **MVC Components**

### **Models (M)**

- **Location**: `backend/models/`
- **Purpose**: Define data structure and database schemas
- **Examples**: `User.js`, `Apartment.js`, `Review.js`

### **Views (V)**

- **Location**: `backend/routes/` (API endpoints)
- **Purpose**: Handle HTTP requests and format responses
- **Examples**: JSON responses, status codes

### **Controllers (C)**

- **Location**: `backend/controllers/`
- **Purpose**: Handle HTTP requests, call services, send responses
- **Examples**: `authController.js`, `apartmentController.js`

## 🔧 **Additional Layers**

### **Services**

- **Location**: `backend/services/`
- **Purpose**: Contain business logic, data processing, external API calls
- **Examples**: `authService.js` handles authentication business rules

### **Routes**

- **Location**: `backend/routes/`
- **Purpose**: Define API endpoints and connect them to controllers
- **Examples**: `auth.js`, `apartments.js`

## 📝 **Usage Examples**

### **Creating a New Controller**

```javascript
// controllers/exampleController.js
const ExampleService = require("../services/exampleService");

class ExampleController {
  static async create(req, res) {
    try {
      const result = await ExampleService.createItem(req.body);
      res.status(201).json(result);
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  }
}

module.exports = ExampleController;
```

### **Creating a New Service**

```javascript
// services/exampleService.js
const ExampleModel = require("../models/Example");

class ExampleService {
  static async createItem(data) {
    try {
      // Business logic here
      const item = await ExampleModel.create(data);
      return item;
    } catch (error) {
      throw error;
    }
  }
}

module.exports = ExampleService;
```

### **Using in Routes**

```javascript
// routes/example.js
const express = require("express");
const ExampleController = require("../controllers/exampleController");
const router = express.Router();

router.post("/", ExampleController.create);
router.get("/", ExampleController.getAll);

module.exports = router;
```

## 🎯 **Benefits of This Structure**

1. **Separation of Concerns**: Each layer has a specific responsibility
2. **Maintainability**: Easy to modify business logic without touching routes
3. **Testability**: Services and controllers can be tested independently
4. **Reusability**: Services can be used by multiple controllers
5. **Scalability**: Easy to add new features following the same pattern

## 🚀 **Best Practices**

1. **Controllers**: Keep thin, only handle HTTP concerns
2. **Services**: Put business logic here
3. **Models**: Keep focused on data structure
4. **Routes**: Only define endpoints and middleware
5. **Error Handling**: Use try-catch in controllers, throw errors in services

## 📁 **File Naming Convention**

- **Controllers**: `*Controller.js` (e.g., `authController.js`)
- **Services**: `*Service.js` (e.g., `authService.js`)
- **Models**: PascalCase (e.g., `User.js`)
- **Routes**: lowercase (e.g., `auth.js`)

## 🔄 **Migration from Old Structure**

The old structure had business logic mixed in routes. Now:

- **Routes** → Only endpoint definitions
- **Controllers** → HTTP request/response handling
- **Services** → Business logic
- **Models** → Data structure (unchanged)
