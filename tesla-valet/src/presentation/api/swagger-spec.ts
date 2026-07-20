const swaggerSpec = {
  openapi: "3.0.3",
  info: {
    title: "Tesla Valet API",
    version: "1.0.0",
    description: "Simple API for valet car and event workflows",
  },
  paths: {
    "/health": {
      get: {
        summary: "Health check",
        responses: {
          "200": {
            description: "Service is healthy",
          },
        },
      },
    },
    "/cars": {
      get: {
        summary: "List cars",
        responses: { "200": { description: "Successful response" } },
      },
      post: {
        summary: "Create a car",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  plateNumber: { type: "string" },
                  model: { type: "string" },
                  employeeId: { type: "string" },
                },
              },
            },
          },
        },
        responses: { "201": { description: "Car created" } },
      },
    },
    "/cars/{id}": {
      get: {
        summary: "Get car by id",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "string" },
          },
        ],
        responses: { "200": { description: "Car found" } },
      },
    },
    "/cars/{id}/assign": {
      post: {
        summary: "Assign car to employee",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "string" },
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  employeeId: { type: "string" },
                },
              },
            },
          },
        },
        responses: { "200": { description: "Car assigned" } },
      },
    },
    "/events": {
      get: {
        summary: "List events",
        responses: { "200": { description: "Successful response" } },
      },
      post: {
        summary: "Create an event",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  carId: { type: "string" },
                  employeeId: { type: "string" },
                  status: { type: "string" },
                },
              },
            },
          },
        },
        responses: { "201": { description: "Event created" } },
      },
    },
    "/events/{id}/status": {
      patch: {
        summary: "Update event status",
        parameters: [
          {
            name: "id",
            in: "path",
            required: true,
            schema: { type: "string" },
          },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  status: { type: "string" },
                },
              },
            },
          },
        },
        responses: { "200": { description: "Status updated" } },
      },
    },
  },
};

export default swaggerSpec;
