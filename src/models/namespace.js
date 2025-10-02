const db = require('../config/database');

class Namespace {
  static async list(parent = null) {
    let query = `
      SELECT DISTINCT d.NAME as namespace, d.DESC as description
      FROM DBS d
      WHERE d.CTLG_NAME = 'hive'
    `;

    if (parent) {
      query += ` AND d.NAME LIKE $1`;
      const result = await db.query(query, [`${parent}.%`]);
      return result.rows.map(row => ({
        namespace: [row.namespace],
        properties: row.description ? { description: row.description } : {}
      }));
    }

    const result = await db.query(query);
    return result.rows.map(row => ({
      namespace: [row.namespace],
      properties: row.description ? { description: row.description } : {}
    }));
  }

  static async loadMetadata(namespace) {
    const [namespaceName] = namespace;

    const query = `
      SELECT d.NAME, d.DESC, d.DB_LOCATION_URI, d.OWNER_NAME, d.OWNER_TYPE,
             dp.PARAM_KEY, dp.PARAM_VALUE
      FROM DBS d
      LEFT JOIN DATABASE_PARAMS dp ON d.DB_ID = dp.DB_ID
      WHERE d.NAME = $1 AND d.CTLG_NAME = 'hive'
    `;

    const result = await db.query(query, [namespaceName]);

    if (result.rows.length === 0) {
      throw new Error(`Namespace ${namespaceName} not found`);
    }

    const firstRow = result.rows[0];
    const properties = {
      location: firstRow.db_location_uri,
      owner: firstRow.owner_name,
      'owner-type': firstRow.owner_type
    };

    result.rows.forEach(row => {
      if (row.param_key && row.param_value) {
        properties[row.param_key] = row.param_value;
      }
    });

    return properties;
  }

  static async exists(namespace) {
    const [namespaceName] = namespace;
    const query = `SELECT 1 FROM DBS WHERE NAME = $1 AND CTLG_NAME = 'hive'`;
    const result = await db.query(query, [namespaceName]);
    return result.rows.length > 0;
  }
}

module.exports = Namespace;