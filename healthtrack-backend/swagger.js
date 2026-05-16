const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');
const path = require('path');

const swaggerSpec = swaggerJsdoc({
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'HealthTrack API',
      version: '1.0.0',
      description:
        'Personal health management API. Covers auth, multi-profile data, medicine + interactions, labs, diabetes tooling, advisor + health report, routine generator, doctor directory, teleconsult, and the precautions engine.',
    },
    servers: [
      { url: 'http://localhost:5000', description: 'Local development' },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      parameters: {
        ProfileHeader: {
          in: 'header',
          name: 'X-Profile-Id',
          description:
            'Optional. Overrides the active profile for this request. Falls back to the caller\'s primary profile when omitted.',
          schema: { type: 'string' },
        },
      },
      schemas: {
        ApiSuccess: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: true },
            data: {},
          },
        },
        ApiError: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            message: { type: 'string' },
          },
        },
        AuthResponse: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            data: {
              type: 'object',
              properties: {
                _id: { type: 'string' },
                name: { type: 'string' },
                email: { type: 'string', format: 'email' },
                token: { type: 'string' },
                primaryProfileId: { type: 'string' },
              },
            },
          },
        },
      },
    },
    security: [{ bearerAuth: [] }],
  },
  apis: [
    path.join(__dirname, 'routes', '*.js'),
    path.join(__dirname, 'docs', '*.yaml'),
  ],
});

module.exports = { swaggerSpec, swaggerUi };
