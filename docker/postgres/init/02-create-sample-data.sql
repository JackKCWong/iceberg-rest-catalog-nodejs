-- Sample data for testing the Iceberg REST catalog
-- These will be used to populate the Hive metastore with test data

-- Sample databases (namespaces)
INSERT INTO "DBS" ("DB_ID", "DESC", "DB_LOCATION_URI", "NAME", "OWNER_NAME", "OWNER_TYPE", "CTLG_NAME")
VALUES
(1, 'Default database', 's3a://warehouse/default.db', 'default', 'public', 'ROLE', 'hive'),
(2, 'Sample analytics database', 's3a://warehouse/analytics.db', 'analytics', 'admin', 'USER', 'hive'),
(3, 'Data lake database', 's3a://warehouse/datalake.db', 'datalake', 'admin', 'USER', 'hive')
ON CONFLICT DO NOTHING;

-- Sample tables
INSERT INTO "TBLS" ("TBL_ID", "CREATE_TIME", "DB_ID", "LAST_ACCESS_TIME", "OWNER", "OWNER_TYPE", "RETENTION", "SD_ID", "TBL_NAME", "TBL_TYPE", "VIEW_EXPANDED_TEXT", "VIEW_ORIGINAL_TEXT", "IS_REWRITE_ENABLED")
VALUES
(1, EXTRACT(EPOCH FROM NOW())::BIGINT, 1, EXTRACT(EPOCH FROM NOW())::BIGINT, 'hive', 'USER', 0, 1, 'users', 'MANAGED_TABLE', NULL, NULL, false),
(2, EXTRACT(EPOCH FROM NOW())::BIGINT, 1, EXTRACT(EPOCH FROM NOW())::BIGINT, 'hive', 'USER', 0, 2, 'orders', 'MANAGED_TABLE', NULL, NULL, false),
(3, EXTRACT(EPOCH FROM NOW())::BIGINT, 2, EXTRACT(EPOCH FROM NOW())::BIGINT, 'admin', 'USER', 0, 3, 'events', 'MANAGED_TABLE', NULL, NULL, false),
(4, EXTRACT(EPOCH FROM NOW())::BIGINT, 1, EXTRACT(EPOCH FROM NOW())::BIGINT, 'admin', 'USER', 0, 4, 'user_summary', 'VIRTUAL_VIEW', 'SELECT user_id, COUNT(*) FROM users GROUP BY user_id', 'SELECT user_id, COUNT(*) FROM users GROUP BY user_id', false)
ON CONFLICT DO NOTHING;

-- Sample storage descriptors
INSERT INTO "SDS" ("SD_ID", "INPUT_FORMAT", "IS_COMPRESSED", "LOCATION", "NUM_BUCKETS", "OUTPUT_FORMAT", "SERDE_ID", "CD_ID", "IS_STOREDASSUBDIRECTORIES")
VALUES
(1, 'org.apache.hadoop.mapred.TextInputFormat', false, 's3a://warehouse/default.db/users', 0, 'org.apache.hadoop.hive.ql.io.HiveIgnoreKeyTextOutputFormat', 1, 1, false),
(2, 'org.apache.hadoop.mapred.TextInputFormat', false, 's3a://warehouse/default.db/orders', 0, 'org.apache.hadoop.hive.ql.io.HiveIgnoreKeyTextOutputFormat', 2, 2, false),
(3, 'org.apache.hadoop.mapred.TextInputFormat', false, 's3a://warehouse/analytics.db/events', 0, 'org.apache.hadoop.hive.ql.io.HiveIgnoreKeyTextOutputFormat', 3, 3, false),
(4, 'org.apache.hadoop.mapred.TextInputFormat', false, 's3a://warehouse/default.db/user_summary', 0, 'org.apache.hadoop.hive.ql.io.HiveIgnoreKeyTextOutputFormat', 4, 4, false)
ON CONFLICT DO NOTHING;

-- Sample column descriptors
INSERT INTO "CDS" ("CD_ID")
VALUES (1), (2), (3), (4)
ON CONFLICT DO NOTHING;

-- Sample SerDe configurations
INSERT INTO "SERDES" ("SERDE_ID", "NAME", "SLIB", "DESCRIPTION", "SERIALIZER_CLASS", "DESERIALIZER_CLASS", "SERDE_TYPE")
VALUES
(1, 'users_serde', 'org.apache.hadoop.hive.serde2.lazy.LazySimpleSerDe', 'Users table serde', 'org.apache.hadoop.hive.serde2.lazy.LazySimpleSerDe', 'org.apache.hadoop.hive.serde2.lazy.LazySimpleSerDe', 1),
(2, 'orders_serde', 'org.apache.hadoop.hive.serde2.lazy.LazySimpleSerDe', 'Orders table serde', 'org.apache.hadoop.hive.serde2.lazy.LazySimpleSerDe', 'org.apache.hadoop.hive.serde2.lazy.LazySimpleSerDe', 1),
(3, 'events_serde', 'org.apache.hadoop.hive.serde2.lazy.LazySimpleSerDe', 'Events table serde', 'org.apache.hadoop.hive.serde2.lazy.LazySimpleSerDe', 'org.apache.hadoop.hive.serde2.lazy.LazySimpleSerDe', 1),
(4, 'view_serde', 'org.apache.hadoop.hive.serde2.lazy.LazySimpleSerDe', 'View serde', 'org.apache.hadoop.hive.serde2.lazy.LazySimpleSerDe', 'org.apache.hadoop.hive.serde2.lazy.LazySimpleSerDe', 1)
ON CONFLICT DO NOTHING;

-- Sample columns for users table
INSERT INTO "COLUMNS_V2" ("CD_ID", "COMMENT", "COLUMN_NAME", "TYPE_NAME", "INTEGER_IDX")
VALUES
(1, 'User identifier', 'user_id', 'bigint', 0),
(1, 'User name', 'username', 'string', 1),
(1, 'User email', 'email', 'string', 2),
(1, 'Registration date', 'created_at', 'timestamp', 3)
ON CONFLICT DO NOTHING;

-- Sample columns for orders table
INSERT INTO "COLUMNS_V2" ("CD_ID", "COMMENT", "COLUMN_NAME", "TYPE_NAME", "INTEGER_IDX")
VALUES
(2, 'Order identifier', 'order_id', 'bigint', 0),
(2, 'User identifier', 'user_id', 'bigint', 1),
(2, 'Order amount', 'amount', 'decimal(10,2)', 2),
(2, 'Order status', 'status', 'string', 3),
(2, 'Order date', 'order_date', 'timestamp', 4)
ON CONFLICT DO NOTHING;

-- Sample columns for events table
INSERT INTO "COLUMNS_V2" ("CD_ID", "COMMENT", "COLUMN_NAME", "TYPE_NAME", "INTEGER_IDX")
VALUES
(3, 'Event identifier', 'event_id', 'string', 0),
(3, 'Event type', 'event_type', 'string', 1),
(3, 'Event timestamp', 'event_timestamp', 'timestamp', 2),
(3, 'Event data', 'event_data', 'string', 3)
ON CONFLICT DO NOTHING;

-- Sample columns for view
INSERT INTO "COLUMNS_V2" ("CD_ID", "COMMENT", "COLUMN_NAME", "TYPE_NAME", "INTEGER_IDX")
VALUES
(4, 'User identifier', 'user_id', 'bigint', 0),
(4, 'Count of records', 'count', 'bigint', 1)
ON CONFLICT DO NOTHING;

-- Sample table parameters
INSERT INTO "TABLE_PARAMS" ("TBL_ID", "PARAM_KEY", "PARAM_VALUE")
VALUES
(1, 'transient_lastDdlTime', EXTRACT(EPOCH FROM NOW())::BIGINT::TEXT),
(1, 'totalSize', '1024'),
(1, 'numRows', '0'),
(1, 'rawDataSize', '0'),
(2, 'transient_lastDdlTime', EXTRACT(EPOCH FROM NOW())::BIGINT::TEXT),
(2, 'totalSize', '2048'),
(2, 'numRows', '0'),
(2, 'rawDataSize', '0'),
(3, 'transient_lastDdlTime', EXTRACT(EPOCH FROM NOW())::BIGINT::TEXT),
(3, 'totalSize', '4096'),
(3, 'numRows', '0'),
(3, 'rawDataSize', '0'),
(4, 'transient_lastDdlTime', EXTRACT(EPOCH FROM NOW())::BIGINT::TEXT)
ON CONFLICT DO NOTHING;

-- Sample database parameters
INSERT INTO "DATABASE_PARAMS" ("DB_ID", "PARAM_KEY", "PARAM_VALUE")
VALUES
(1, 'comment', 'Default Hive database'),
(2, 'comment', 'Analytics data warehouse'),
(3, 'comment', 'Data lake storage')
ON CONFLICT DO NOTHING;