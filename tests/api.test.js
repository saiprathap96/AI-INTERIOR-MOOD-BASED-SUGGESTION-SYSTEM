const request = require('supertest')
const app = require('../server')

describe('API Routes', () => {
  // ── Health ────────────────────────────────────
  describe('GET /health', () => {
    it('returns 200 with status ok', async () => {
      const res = await request(app).get('/health')
      expect(res.statusCode).toBe(200)
      expect(res.body.status).toBe('ok')
    })
  })

  // ── Generate ──────────────────────────────────
  describe('POST /api/generate', () => {
    it('returns 400 with empty body', async () => {
      const res = await request(app).post('/api/generate').send({})
      expect(res.statusCode).toBe(400)
      expect(res.body.success).toBe(false)
      expect(res.body.errors).toBeDefined()
    })

    it('returns 400 for invalid budget', async () => {
      const res = await request(app).post('/api/generate').send({
        roomType: 'Living Room',
        colourPreference: 'Brown',
        budget: -100,
        primaryContext: 'Some context here for testing',
        requirements: 'Some requirements here for testing',
        constraints: 'No constraints',
      })
      expect(res.statusCode).toBe(400)
      expect(res.body.errors.budget).toBeDefined()
    })

    it('returns 400 for too-short inputs', async () => {
      const res = await request(app).post('/api/generate').send({
        roomType: 'Bedroom',
        colourPreference: 'White',
        budget: 50000,
        primaryContext: 'short', // too short
        requirements: 'short',   // too short
        constraints: 'ok',
      })
      expect(res.statusCode).toBe(400)
      expect(res.body.errors.primaryContext).toBeDefined()
    })

    it('returns 201 with valid inputs (mock AI)', async () => {
      const res = await request(app).post('/api/generate').send({
        roomType: 'Living Room',
        colourPreference: 'Brown and Cream',
        budget: 75000,
        primaryContext: 'A complete living room for a family of four in Visakhapatnam.',
        requirements: 'Need sofa set, center table, TV unit, and storage shelf.',
        constraints: 'Budget friendly, no bright colors, easy to clean.',
      })
      expect(res.statusCode).toBe(201)
      expect(res.body.success).toBe(true)
      expect(res.body.data.aiResponse).toBeTruthy()
      expect(res.body.data.id).toBeTruthy()
    })
  })

  // ── History ───────────────────────────────────
  describe('GET /api/history', () => {
    it('returns 200 with data array', async () => {
      const res = await request(app).get('/api/history')
      expect(res.statusCode).toBe(200)
      expect(res.body.success).toBe(true)
      expect(Array.isArray(res.body.data)).toBe(true)
    })
  })

  // ── Feedback ──────────────────────────────────
  describe('POST /api/feedback', () => {
    it('returns 400 without generationId', async () => {
      const res = await request(app).post('/api/feedback').send({ rating: 5 })
      expect(res.statusCode).toBe(400)
    })

    it('returns 400 with invalid thumbs value', async () => {
      const res = await request(app).post('/api/feedback').send({
        generationId: 'fake-id',
        thumbs: 'sideways',
      })
      expect(res.statusCode).toBe(400)
    })

    it('returns 400 with invalid rating', async () => {
      const res = await request(app).post('/api/feedback').send({
        generationId: 'fake-id',
        rating: 10,
      })
      expect(res.statusCode).toBe(400)
    })

    it('returns 404 for non-existent generation', async () => {
      const res = await request(app).post('/api/feedback').send({
        generationId: 'nonexistent-id-12345',
        thumbs: 'up',
        rating: 4,
      })
      expect(res.statusCode).toBe(404)
    })
  })

  // ── Analytics ─────────────────────────────────
  describe('GET /api/analytics/quality', () => {
    it('returns 200 with quality metrics', async () => {
      const res = await request(app).get('/api/analytics/quality')
      expect(res.statusCode).toBe(200)
      expect(res.body.success).toBe(true)
      expect(res.body.data.totalGenerations).toBeDefined()
    })
  })

  describe('GET /api/admin/analytics', () => {
    it('returns 200 with full analytics', async () => {
      const res = await request(app).get('/api/admin/analytics')
      expect(res.statusCode).toBe(200)
      expect(res.body.success).toBe(true)
      expect(res.body.data.topRoomTypes).toBeDefined()
      expect(res.body.data.dailyCounts).toBeDefined()
    })
  })

  // ── Templates ─────────────────────────────────
  describe('GET /api/templates', () => {
    it('returns 200 with templates array', async () => {
      const res = await request(app).get('/api/templates')
      expect(res.statusCode).toBe(200)
      expect(Array.isArray(res.body.data)).toBe(true)
    })
  })

  describe('POST /api/templates', () => {
    it('returns 400 without required fields', async () => {
      const res = await request(app).post('/api/templates').send({ description: 'test' })
      expect(res.statusCode).toBe(400)
    })

    it('creates a new template', async () => {
      const res = await request(app).post('/api/templates').send({
        name: `Test Template ${Date.now()}`,
        description: 'A test template',
        roomType: 'Guest Room',
        colourPreference: 'Beige',
        budget: 40000,
        primaryContext: 'Test context',
        requirements: 'Test requirements',
        constraints: 'Test constraints',
      })
      expect(res.statusCode).toBe(201)
      expect(res.body.success).toBe(true)
    })
  })

  // ── 404 ───────────────────────────────────────
  describe('Unknown Routes', () => {
    it('returns 404 for unknown route', async () => {
      const res = await request(app).get('/api/unknown-route-xyz')
      expect(res.statusCode).toBe(404)
    })
  })
})
