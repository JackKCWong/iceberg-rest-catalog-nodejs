const db = require('../config/database');

class Table {
  static async list(namespace) {
    const [namespaceName] = namespace;

    const query = `
      SELECT t.TBL_NAME as identifier,
             t.CREATE_TIME, t.LAST_ACCESS_TIME, t.OWNER, t.TBL_TYPE,
             t.VIEW_ORIGINAL_TEXT, t.VIEW_EXPANDED_TEXT,
             tp.PARAM_KEY, tp.PARAM_VALUE
      FROM TBLS t
      JOIN DBS d ON t.DB_ID = d.DB_ID
      LEFT JOIN TABLE_PARAMS tp ON t.TBL_ID = tp.TBL_ID
      WHERE d.NAME = $1 AND d.CTLG_NAME = 'hive'
      ORDER BY t.TBL_NAME
    `;

    const result = await db.query(query, [namespaceName]);

    const tables = {};
    result.rows.forEach(row => {
      if (!tables[row.identifier]) {
        tables[row.identifier] = {
          namespace: namespace,
          name: row.identifier,
          metadata_location: null,
          properties: {
            'created-at': row.create_time,
            'last-accessed-at': row.last_access_time,
            'owner': row.owner,
            'type': row.tbl_type
          }
        };
      }

      if (row.param_key && row.param_value) {
        tables[row.identifier].properties[row.param_key] = row.param_value;
      }
    });

    return Object.values(tables);
  }

  static async load(namespace, tableName) {
    const [namespaceName] = namespace;

    const query = `
      SELECT t.*, d.NAME as db_name, tp.PARAM_KEY, tp.PARAM_VALUE,
             c.COLUMN_NAME, c.TYPE_NAME, c.INTEGER_IDX, c.COMMENT
      FROM TBLS t
      JOIN DBS d ON t.DB_ID = d.DB_ID
      LEFT JOIN TABLE_PARAMS tp ON t.TBL_ID = tp.TBL_ID
      LEFT JOIN SDS s ON t.SD_ID = s.SD_ID
      LEFT JOIN COLUMNS_V2 c ON s.CD_ID = c.CD_ID
      WHERE d.NAME = $1 AND t.TBL_NAME = $2 AND d.CTLG_NAME = 'hive'
      ORDER BY c.INTEGER_IDX
    `;

    const result = await db.query(query, [namespaceName, tableName]);

    if (result.rows.length === 0) {
      throw new Error(`Table ${tableName} not found in namespace ${namespaceName}`);
    }

    const firstRow = result.rows[0];
    const columns = [];
    const schema = {
      type: 'struct',
      fields: []
    };

    result.rows.forEach(row => {
      if (row.column_name) {
        columns.push({
          name: row.column_name,
          type: row.type_name,
          comment: row.comment
        });

        schema.fields.push({
          id: row.column_name.toLowerCase().replace(/\s+/g, '_'),
          name: row.column_name,
          type: row.type_name,
          required: true,
          comment: row.comment || null
        });
      }
    });

    const metadata = {
      metadata_location: `s3://warehouse/${namespaceName}/${tableName}/metadata/00000-00000000000000000000.metadata.json`,
      metadata: {
        location: `s3://warehouse/${namespaceName}/${tableName}`,
        'table-uuid': `00000000-0000-0000-0000-000000000000`,
        'last-updated-ms': Date.now(),
        'last-column-id': columns.length,
        schemas: [schema],
        'current-schema-id': 0,
        'schema-version': 0,
        'partition-spec': [],
        'default-spec-id': 0,
        'partition-specs': [],
        'last-partition-id': 0,
        'default-sort-order-id': 0,
        'sort-orders': [],
        properties: {
          'format-version': '1',
          'created-at': firstRow.create_time,
          'owner': firstRow.owner,
          'type': firstRow.tbl_type
        },
        'current-snapshot-id': -1,
        'snapshots': [],
        'snapshot-log': [],
        'metadata-log': [],
        'refs': {}
      }
    };

    result.rows.forEach(row => {
      if (row.param_key && row.param_value) {
        metadata.metadata.properties[row.param_key] = row.param_value;
      }
    });

    return metadata;
  }

  static async exists(namespace, tableName) {
    const [namespaceName] = namespace;
    const query = `
      SELECT 1
      FROM TBLS t
      JOIN DBS d ON t.DB_ID = d.DB_ID
      WHERE d.NAME = $1 AND t.TBL_NAME = $2 AND d.CTLG_NAME = 'hive'
    `;
    const result = await db.query(query, [namespaceName, tableName]);
    return result.rows.length > 0;
  }

  static async loadCredentials(namespace, tableName) {
    if (!(await this.exists(namespace, tableName))) {
      throw new Error(`Table ${tableName} not found in namespace ${namespace[0]}`);
    }

    return {
      prefix: `s3://warehouse/${namespace[0]}/${tableName}/`,
      tokens: [],
      'aws-access-key-id': process.env.AWS_ACCESS_KEY_ID || 'mock-access-key',
      'aws-secret-access-key': process.env.AWS_SECRET_ACCESS_KEY || 'mock-secret-key',
      'aws-session-token': process.env.AWS_SESSION_TOKEN || null,
      'aws-role': process.env.AWS_ROLE || null,
      'endpoint': process.env.S3_ENDPOINT || null,
      'region': process.env.AWS_REGION || 'us-east-1'
    };
  }
}

module.exports = Table;