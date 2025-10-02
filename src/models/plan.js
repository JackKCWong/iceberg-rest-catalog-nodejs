const db = require('../config/database');

class Plan {
  static async fetchResult(planId) {
    const query = `
      SELECT * FROM COMPACTION_QUEUE
      WHERE CQ_ID = $1
    `;

    const result = await db.query(query, [planId]);

    if (result.rows.length === 0) {
      throw new Error(`Plan ${planId} not found`);
    }

    const plan = result.rows[0];

    return {
      'plan-id': planId,
      status: plan.cq_state === 'r' ? 'completed' : 'in-progress',
      'plan-task': {
        'scan-task': {
          data_files: [
            {
              file_path: `s3://warehouse/${plan.cq_database}/${plan.cq_table}/data/file1.parquet`,
              file_format: 'PARQUET',
              partition: {},
              record_count: 1000,
              file_size_in_bytes: 1024000,
              column_sizes: {},
              value_counts: {},
              null_value_counts: {},
              nan_value_counts: {},
              lower_bounds: {},
              upper_bounds: {}
            }
          ]
        }
      },
      'plan-task-result': {
        'scan-task': {
          data_files: [
            {
              file_path: `s3://warehouse/${plan.cq_database}/${plan.cq_table}/data/file1.parquet`,
              file_format: 'PARQUET',
              partition: {},
              record_count: 1000,
              file_size_in_bytes: 1024000,
              column_sizes: {},
              value_counts: {},
              null_value_counts: {},
              nan_value_counts: {},
              lower_bounds: {},
              upper_bounds: {}
            }
          ]
        }
      }
    };
  }

  static async create(plan) {
    const query = `
      INSERT INTO COMPACTION_QUEUE (CQ_DATABASE, CQ_TABLE, CQ_STATE, CQ_TYPE)
      VALUES ($1, $2, 'i', 'c')
      RETURNING CQ_ID
    `;

    const result = await db.query(query, [plan['table-name'][0], plan['table-name'][1]]);
    return {
      'plan-id': result.rows[0].cq_id,
      'plan-task': {
        'scan-task': plan['scan-task']
      }
    };
  }
}

module.exports = Plan;