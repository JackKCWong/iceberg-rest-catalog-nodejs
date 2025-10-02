const db = require('../config/database');

class View {
  static async list(namespace) {
    const [namespaceName] = namespace;

    const query = `
      SELECT t.TBL_NAME as identifier,
             t.CREATE_TIME, t.LAST_ACCESS_TIME, t.OWNER,
             t.VIEW_ORIGINAL_TEXT, t.VIEW_EXPANDED_TEXT,
             tp.PARAM_KEY, tp.PARAM_VALUE
      FROM TBLS t
      JOIN DBS d ON t.DB_ID = d.DB_ID
      LEFT JOIN TABLE_PARAMS tp ON t.TBL_ID = tp.TBL_ID
      WHERE d.NAME = $1 AND d.CTLG_NAME = 'hive'
      AND t.VIEW_ORIGINAL_TEXT IS NOT NULL
      ORDER BY t.TBL_NAME
    `;

    const result = await db.query(query, [namespaceName]);

    const views = {};
    result.rows.forEach(row => {
      if (!views[row.identifier]) {
        views[row.identifier] = {
          namespace: namespace,
          name: row.identifier,
          metadata_location: null,
          properties: {
            'created-at': row.create_time,
            'last-accessed-at': row.last_access_time,
            'owner': row.owner,
            'type': 'VIEW'
          }
        };
      }

      if (row.param_key && row.param_value) {
        views[row.identifier].properties[row.param_key] = row.param_value;
      }
    });

    return Object.values(views);
  }

  static async load(namespace, viewName) {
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
      AND t.VIEW_ORIGINAL_TEXT IS NOT NULL
      ORDER BY c.INTEGER_IDX
    `;

    const result = await db.query(query, [namespaceName, viewName]);

    if (result.rows.length === 0) {
      throw new Error(`View ${viewName} not found in namespace ${namespaceName}`);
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
      metadata_location: `s3://warehouse/${namespaceName}/${viewName}/metadata/00000-00000000000000000000.metadata.json`,
      metadata: {
        location: `s3://warehouse/${namespaceName}/${viewName}`,
        'view-uuid': `00000000-0000-0000-0000-000000000000`,
        'format-version': 1,
        'last-updated-ms': Date.now(),
        schemas: [schema],
        'current-schema-id': 0,
        'schema-version': 0,
        'default-namespace': namespace,
        'default-catalog': 'hive',
        'summary': {
          'engine-name': 'Iceberg',
          'engine-version': '1.0.0'
        },
        properties: {
          'created-at': firstRow.create_time,
          'owner': firstRow.owner
        },
        'view-original-text': firstRow.view_original_text,
        'view-expanded-text': firstRow.view_expanded_text
      }
    };

    result.rows.forEach(row => {
      if (row.param_key && row.param_value) {
        metadata.metadata.properties[row.param_key] = row.param_value;
      }
    });

    return metadata;
  }

  static async exists(namespace, viewName) {
    const [namespaceName] = namespace;
    const query = `
      SELECT 1
      FROM TBLS t
      JOIN DBS d ON t.DB_ID = d.DB_ID
      WHERE d.NAME = $1 AND t.TBL_NAME = $2 AND d.CTLG_NAME = 'hive'
      AND t.VIEW_ORIGINAL_TEXT IS NOT NULL
    `;
    const result = await db.query(query, [namespaceName, viewName]);
    return result.rows.length > 0;
  }
}

module.exports = View;