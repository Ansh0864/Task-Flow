
const swaggerDefinition = {
  openapi: '3.0.0',
  info: {
    title: 'TaskFlow API Docs',
    version: '1.0.0',
    description: 'User management and secure task tracking API specifications',
  },
  servers: [
    {
      url: process.env.NODE_ENV === 'production' 
        ? 'https://taskflow-backend-r5tb.onrender.com' 
        : 'http://localhost:5000',
    },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
  },
  // Adding the documentation safely as a pure JS object paths configuration
  paths: {
    '/api/v1/users': {
      get: {
        summary: 'List all users (admin only)',
        tags: ['Users'],
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: 'Users list retrieved successfully' },
          403: { description: 'Forbidden - Access denied' }
        }
      }
    },
    '/api/v1/users/{id}': {
      get: {
        summary: 'Get user by ID (admin only)',
        tags: ['Users'],
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            in: 'path',
            name: 'id',
            required: true,
            schema: { type: 'string' },
            description: 'Database user identity string'
          }
        ],
        responses: {
          200: { description: 'User details retrieved successfully' },
          404: { description: 'User not found' }
        }
      }
    },
    '/api/v1/users/{id}/deactivate': {
      patch: {
        summary: 'Deactivate a user (admin only)',
        tags: ['Users'],
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            in: 'path',
            name: 'id',
            required: true,
            schema: { type: 'string' },
            description: 'Database user identity string'
          }
        ],
        responses: {
          200: { description: 'User deactivated successfully' },
          404: { description: 'User not found' }
        }
      }
    }
  }
};

