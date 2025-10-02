const request = require('supertest');
const app = require('../src/server');

describe('Iceberg REST Catalog API', () => {
  describe('GET /v1/config', () => {
    it('should return catalog configuration', async () => {
      const response = await request(app)
        .get('/v1/config')
        .expect(200);

      expect(response.body).toHaveProperty('defaults');
      expect(response.body).toHaveProperty('overrides');
      expect(response.body.defaults).toHaveProperty('warehouse.location');
      expect(response.body.defaults).toHaveProperty('io-impl');
    });
  });

  describe('GET /v1/namespaces', () => {
    it('should return namespaces list', async () => {
      const response = await request(app)
        .get('/v1/namespaces')
        .expect(200);

      expect(response.body).toHaveProperty('namespaces');
      expect(Array.isArray(response.body.namespaces)).toBe(true);
    });
  });

  describe('GET /v1/namespaces/:namespace/tables', () => {
    it('should return tables list for namespace', async () => {
      const response = await request(app)
        .get('/v1/namespaces/default/tables')
        .expect(200);

      expect(response.body).toHaveProperty('identifiers');
      expect(Array.isArray(response.body.identifiers)).toBe(true);
    });
  });

  describe('GET /v1/namespaces/:namespace/views', () => {
    it('should return views list for namespace', async () => {
      const response = await request(app)
        .get('/v1/namespaces/default/views')
        .expect(200);

      expect(response.body).toHaveProperty('identifiers');
      expect(Array.isArray(response.body.identifiers)).toBe(true);
    });
  });

  describe('HEAD checks', () => {
    it('should handle HEAD request for namespace existence', async () => {
      await request(app)
        .head('/v1/namespaces/nonexistent')
        .expect(404);
    });

    it('should handle HEAD request for table existence', async () => {
      await request(app)
        .head('/v1/namespaces/default/tables/nonexistent')
        .expect(404);
    });

    it('should handle HEAD request for view existence', async () => {
      await request(app)
        .head('/v1/namespaces/default/views/nonexistent')
        .expect(404);
    });
  });

  describe('Error handling', () => {
    it('should return 404 for non-existent endpoint', async () => {
      const response = await request(app)
        .get('/v1/nonexistent')
        .expect(404);

      expect(response.body).toHaveProperty('error');
      expect(response.body.error).toBe('Not Found');
    });
  });
});