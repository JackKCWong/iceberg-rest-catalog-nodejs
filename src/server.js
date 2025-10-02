require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const catalogRoutes = require('./routes/catalog');
const errorHandler = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 8181;

app.use(helmet());
app.use(cors());
app.use(express.json());

app.use('/v1', catalogRoutes);

app.get('/', (req, res) => {
  res.json({
    name: 'Iceberg REST Catalog',
    version: '1.0.0',
    description: 'Iceberg REST Catalog Server with GET endpoints',
    endpoints: {
      'GET /v1/config': 'List catalog configuration',
      'GET /v1/namespaces': 'List namespaces',
      'GET /v1/namespaces/{namespace}': 'Load namespace metadata',
      'GET /v1/namespaces/{namespace}/tables': 'List tables',
      'GET /v1/namespaces/{namespace}/tables/{table}': 'Load table metadata',
      'GET /v1/namespaces/{namespace}/tables/{table}/credentials': 'Load table credentials',
      'GET /v1/namespaces/{namespace}/views': 'List views',
      'GET /v1/namespaces/{namespace}/views/{view}': 'Load view metadata',
      'GET /v1/queries/plan/{planId}': 'Fetch planning result'
    }
  });
});

app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Not Found',
    message: `Route ${req.method} ${req.originalUrl} not found`
  });
});

app.use(errorHandler);

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Iceberg REST Catalog server running on port ${PORT}`);
    console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
  });
}

module.exports = app;