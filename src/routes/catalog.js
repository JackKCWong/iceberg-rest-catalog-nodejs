const express = require('express');
const router = express.Router();
const Namespace = require('../models/namespace');
const Table = require('../models/table');
const View = require('../models/view');
const Plan = require('../models/plan');

// GET /v1/config - List catalog configuration
router.get('/config', async (req, res) => {
  try {
    const config = {
      defaults: {
        'warehouse.location': process.env.CATALOG_WAREHOUSE_LOCATION || 's3://my-bucket/warehouse/',
        'io-impl': process.env.CATALOG_IO_IMPL || 'org.apache.iceberg.hadoop.HadoopFileIO'
      },
      overrides: {}
    };

    res.json(config);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /v1/namespaces - List namespaces
router.get('/namespaces', async (req, res) => {
  try {
    const { parent } = req.query;
    const namespaces = await Namespace.list(parent);
    res.json({ namespaces });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /v1/namespaces/{namespace} - Load namespace metadata
router.get('/namespaces/:namespace', async (req, res) => {
  try {
    const namespace = [req.params.namespace];
    const metadata = await Namespace.loadMetadata(namespace);
    res.json(metadata);
  } catch (error) {
    if (error.message.includes('not found')) {
      res.status(404).json({ error: error.message });
    } else {
      res.status(500).json({ error: error.message });
    }
  }
});

// GET /v1/namespaces/{namespace}/tables - List tables
router.get('/namespaces/:namespace/tables', async (req, res) => {
  try {
    const namespace = [req.params.namespace];
    const tables = await Table.list(namespace);
    res.json({ identifiers: tables });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /v1/namespaces/{namespace}/tables/{table} - Load table
router.get('/namespaces/:namespace/tables/:table', async (req, res) => {
  try {
    const namespace = [req.params.namespace];
    const tableName = req.params.table;
    const table = await Table.load(namespace, tableName);
    res.json(table);
  } catch (error) {
    if (error.message.includes('not found')) {
      res.status(404).json({ error: error.message });
    } else {
      res.status(500).json({ error: error.message });
    }
  }
});

// GET /v1/namespaces/{namespace}/tables/{table}/credentials - Load table credentials
router.get('/namespaces/:namespace/tables/:table/credentials', async (req, res) => {
  try {
    const namespace = [req.params.namespace];
    const tableName = req.params.table;
    const credentials = await Table.loadCredentials(namespace, tableName);
    res.json(credentials);
  } catch (error) {
    if (error.message.includes('not found')) {
      res.status(404).json({ error: error.message });
    } else {
      res.status(500).json({ error: error.message });
    }
  }
});

// GET /v1/namespaces/{namespace}/views - List views
router.get('/namespaces/:namespace/views', async (req, res) => {
  try {
    const namespace = [req.params.namespace];
    const views = await View.list(namespace);
    res.json({ identifiers: views });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET /v1/namespaces/{namespace}/views/{view} - Load view
router.get('/namespaces/:namespace/views/:view', async (req, res) => {
  try {
    const namespace = [req.params.namespace];
    const viewName = req.params.view;
    const view = await View.load(namespace, viewName);
    res.json(view);
  } catch (error) {
    if (error.message.includes('not found')) {
      res.status(404).json({ error: error.message });
    } else {
      res.status(500).json({ error: error.message });
    }
  }
});

// GET /v1/queries/plan/{planId} - Fetch planning result
router.get('/queries/plan/:planId', async (req, res) => {
  try {
    const planId = req.params.planId;
    const result = await Plan.fetchResult(planId);
    res.json(result);
  } catch (error) {
    if (error.message.includes('not found')) {
      res.status(404).json({ error: error.message });
    } else {
      res.status(500).json({ error: error.message });
    }
  }
});

// Namespace exists check
router.head('/namespaces/:namespace', async (req, res) => {
  try {
    const namespace = [req.params.namespace];
    const exists = await Namespace.exists(namespace);
    res.status(exists ? 200 : 404).end();
  } catch (error) {
    res.status(500).end();
  }
});

// Table exists check
router.head('/namespaces/:namespace/tables/:table', async (req, res) => {
  try {
    const namespace = [req.params.namespace];
    const tableName = req.params.table;
    const exists = await Table.exists(namespace, tableName);
    res.status(exists ? 200 : 404).end();
  } catch (error) {
    res.status(500).end();
  }
});

// View exists check
router.head('/namespaces/:namespace/views/:view', async (req, res) => {
  try {
    const namespace = [req.params.namespace];
    const viewName = req.params.view;
    const exists = await View.exists(namespace, viewName);
    res.status(exists ? 200 : 404).end();
  } catch (error) {
    res.status(500).end();
  }
});

module.exports = router;