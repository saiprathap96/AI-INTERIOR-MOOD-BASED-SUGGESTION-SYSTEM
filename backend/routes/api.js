const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const { generateMoodBoard } = require('../services/aiService');

const prisma = new PrismaClient();

// ─────────────────────────────────────────────
// POST /api/generate
// ─────────────────────────────────────────────
router.post('/generate', async (req, res) => {
  try {
    const { roomType, colourPreference, budget, primaryContext, requirements, constraints } = req.body;

    // Validate required fields
    const errors = {};
    if (!roomType || roomType.trim().length < 2) errors.roomType = 'Room type is required.';
    if (!colourPreference || colourPreference.trim().length < 2) errors.colourPreference = 'Colour preference is required.';
    if (!budget || isNaN(Number(budget)) || Number(budget) <= 0) errors.budget = 'A valid budget amount is required.';
    if (!primaryContext || primaryContext.trim().length < 10) errors.primaryContext = 'Please provide more context (at least 10 characters).';
    if (!requirements || requirements.trim().length < 10) errors.requirements = 'Please describe your requirements (at least 10 characters).';
    if (!constraints || constraints.trim().length < 5) errors.constraints = 'Please describe your constraints (at least 5 characters).';

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({ success: false, errors });
    }

    const inputs = {
      roomType: roomType.trim(),
      colourPreference: colourPreference.trim(),
      budget: Number(budget),
      primaryContext: primaryContext.trim(),
      requirements: requirements.trim(),
      constraints: constraints.trim(),
    };

    const startTime = Date.now();
    const { text: aiResponse, promptVersion } = await generateMoodBoard(inputs);
    const responseTimeMs = Date.now() - startTime;

    const generation = await prisma.generation.create({
      data: {
        ...inputs,
        aiResponse,
        promptVersion,
        responseTimeMs,
      },
    });

    return res.status(201).json({
      success: true,
      data: {
        id: generation.id,
        aiResponse: generation.aiResponse,
        promptVersion: generation.promptVersion,
        responseTimeMs: generation.responseTimeMs,
        createdAt: generation.createdAt,
      },
    });
  } catch (error) {
    console.error('Generate error:', error);
    if (error.status === 429 || (error.message && (error.message.includes('quota') || error.message === 'rate_limit_exceeded'))) {
      return res.status(429).json({ success: false, error: '⏳ Gemini AI rate limit reached. Please wait 30–60 seconds and try again. (Free tier: 15 requests/minute)' });
    }
    if (error.message && error.message.includes('API key')) {
      return res.status(401).json({ success: false, error: 'Invalid or missing AI API key. Please check the server configuration.' });
    }
    if (error.code === 'ECONNABORTED' || (error.message && error.message.includes('timeout'))) {
      return res.status(504).json({ success: false, error: 'AI service timed out. Please try again.' });
    }
    return res.status(500).json({ success: false, error: 'An internal server error occurred. Please try again.' });
  }
});

// ─────────────────────────────────────────────
// GET /api/history
// ─────────────────────────────────────────────
router.get('/history', async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const [generations, total] = await Promise.all([
      prisma.generation.findMany({
        orderBy: { createdAt: 'desc' },
        skip,
        take: Number(limit),
        select: {
          id: true,
          roomType: true,
          colourPreference: true,
          budget: true,
          primaryContext: true,
          promptVersion: true,
          responseTimeMs: true,
          createdAt: true,
          feedbacks: {
            select: { rating: true, thumbs: true },
          },
        },
      }),
      prisma.generation.count(),
    ]);

    // Add average rating per generation
    const enriched = generations.map((g) => {
      const ratings = g.feedbacks.filter((f) => f.rating != null).map((f) => f.rating);
      const avgRating = ratings.length > 0 ? (ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(1) : null;
      return { ...g, avgRating, feedbackCount: g.feedbacks.length };
    });

    return res.json({ success: true, data: enriched, total, page: Number(page), limit: Number(limit) });
  } catch (error) {
    console.error('History error:', error);
    return res.status(500).json({ success: false, error: 'Failed to retrieve history.' });
  }
});

// ─────────────────────────────────────────────
// GET /api/history/:id
// ─────────────────────────────────────────────
router.get('/history/:id', async (req, res) => {
  try {
    const generation = await prisma.generation.findUnique({
      where: { id: req.params.id },
      include: {
        feedbacks: {
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!generation) {
      return res.status(404).json({ success: false, error: 'Generation not found.' });
    }

    return res.json({ success: true, data: generation });
  } catch (error) {
    console.error('Get generation error:', error);
    return res.status(500).json({ success: false, error: 'Failed to retrieve generation.' });
  }
});

// ─────────────────────────────────────────────
// POST /api/feedback
// ─────────────────────────────────────────────
router.post('/feedback', async (req, res) => {
  try {
    const { generationId, thumbs, rating, comment } = req.body;

    if (!generationId) {
      return res.status(400).json({ success: false, error: 'generationId is required.' });
    }

    if (thumbs && !['up', 'down'].includes(thumbs)) {
      return res.status(400).json({ success: false, error: 'thumbs must be "up" or "down".' });
    }

    if (rating && (Number(rating) < 1 || Number(rating) > 5)) {
      return res.status(400).json({ success: false, error: 'rating must be between 1 and 5.' });
    }

    // Check if generation exists
    const generation = await prisma.generation.findUnique({ where: { id: generationId } });
    if (!generation) {
      return res.status(404).json({ success: false, error: 'Generation not found.' });
    }

    const feedback = await prisma.feedback.create({
      data: {
        generationId,
        thumbs: thumbs || null,
        rating: rating ? Number(rating) : null,
        comment: comment ? comment.trim() : null,
      },
    });

    return res.status(201).json({ success: true, data: feedback });
  } catch (error) {
    console.error('Feedback error:', error);
    return res.status(500).json({ success: false, error: 'Failed to save feedback.' });
  }
});

// ─────────────────────────────────────────────
// GET /api/analytics/quality
// ─────────────────────────────────────────────
router.get('/analytics/quality', async (req, res) => {
  try {
    const [totalGenerations, feedbacks] = await Promise.all([
      prisma.generation.count(),
      prisma.feedback.findMany({ select: { rating: true, createdAt: true, thumbs: true } }),
    ]);

    const ratings = feedbacks.filter((f) => f.rating != null).map((f) => f.rating);
    const avgRating = ratings.length > 0 ? (ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(2) : null;
    const thumbsUp = feedbacks.filter((f) => f.thumbs === 'up').length;
    const thumbsDown = feedbacks.filter((f) => f.thumbs === 'down').length;

    return res.json({
      success: true,
      data: {
        totalGenerations,
        totalFeedback: feedbacks.length,
        avgRating,
        thumbsUp,
        thumbsDown,
      },
    });
  } catch (error) {
    console.error('Quality analytics error:', error);
    return res.status(500).json({ success: false, error: 'Failed to retrieve quality analytics.' });
  }
});

// ─────────────────────────────────────────────
// GET /api/admin/analytics
// ─────────────────────────────────────────────
router.get('/admin/analytics', async (req, res) => {
  try {
    const [generations, feedbacks] = await Promise.all([
      prisma.generation.findMany({
        orderBy: { createdAt: 'desc' },
        include: { feedbacks: { select: { rating: true, thumbs: true, comment: true } } },
      }),
      prisma.feedback.findMany({ select: { rating: true, thumbs: true, createdAt: true } }),
    ]);

    // Daily counts (last 30 days)
    const dailyCounts = {};
    const now = new Date();
    for (let i = 29; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const key = d.toISOString().split('T')[0];
      dailyCounts[key] = 0;
    }
    generations.forEach((g) => {
      const key = new Date(g.createdAt).toISOString().split('T')[0];
      if (key in dailyCounts) dailyCounts[key]++;
    });

    // Top room types
    const roomTypeCounts = {};
    generations.forEach((g) => {
      roomTypeCounts[g.roomType] = (roomTypeCounts[g.roomType] || 0) + 1;
    });
    const topRoomTypes = Object.entries(roomTypeCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, count]) => ({ name, count }));

    // Top colour preferences
    const colourCounts = {};
    generations.forEach((g) => {
      colourCounts[g.colourPreference] = (colourCounts[g.colourPreference] || 0) + 1;
    });
    const topColours = Object.entries(colourCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, count]) => ({ name, count }));

    // Budget ranges
    const budgetRanges = { 'Under 25K': 0, '25K-75K': 0, '75K-150K': 0, '150K-300K': 0, 'Above 300K': 0 };
    generations.forEach((g) => {
      const b = g.budget;
      if (b < 25000) budgetRanges['Under 25K']++;
      else if (b < 75000) budgetRanges['25K-75K']++;
      else if (b < 150000) budgetRanges['75K-150K']++;
      else if (b < 300000) budgetRanges['150K-300K']++;
      else budgetRanges['Above 300K']++;
    });

    // Ratings per generation
    const generationsWithRatings = generations.map((g) => {
      const ratings = g.feedbacks.filter((f) => f.rating != null).map((f) => f.rating);
      const avg = ratings.length > 0 ? ratings.reduce((a, b) => a + b, 0) / ratings.length : null;
      return {
        id: g.id,
        roomType: g.roomType,
        colourPreference: g.colourPreference,
        budget: g.budget,
        createdAt: g.createdAt,
        avgRating: avg ? parseFloat(avg.toFixed(1)) : null,
        feedbackCount: g.feedbacks.length,
      };
    });

    const bestRated = generationsWithRatings
      .filter((g) => g.avgRating !== null)
      .sort((a, b) => b.avgRating - a.avgRating)
      .slice(0, 5);

    const lowRated = generationsWithRatings
      .filter((g) => g.avgRating !== null)
      .sort((a, b) => a.avgRating - b.avgRating)
      .slice(0, 5);

    // Overall ratings
    const allRatings = feedbacks.filter((f) => f.rating != null).map((f) => f.rating);
    const avgRating = allRatings.length > 0 ? (allRatings.reduce((a, b) => a + b, 0) / allRatings.length).toFixed(2) : null;

    // Quality trend (last 7 days)
    const qualityTrend = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const key = d.toISOString().split('T')[0];
      const dayFeedbacks = feedbacks.filter((f) => new Date(f.createdAt).toISOString().split('T')[0] === key);
      const dayRatings = dayFeedbacks.filter((f) => f.rating != null).map((f) => f.rating);
      qualityTrend.push({
        date: key,
        avgRating: dayRatings.length > 0 ? parseFloat((dayRatings.reduce((a, b) => a + b, 0) / dayRatings.length).toFixed(1)) : null,
        count: dailyCounts[key] || 0,
      });
    }

    return res.json({
      success: true,
      data: {
        totalGenerations: generations.length,
        totalFeedback: feedbacks.length,
        avgRating,
        thumbsUp: feedbacks.filter((f) => f.thumbs === 'up').length,
        thumbsDown: feedbacks.filter((f) => f.thumbs === 'down').length,
        dailyCounts: Object.entries(dailyCounts).map(([date, count]) => ({ date, count })),
        topRoomTypes,
        topColours,
        budgetRanges: Object.entries(budgetRanges).map(([range, count]) => ({ range, count })),
        bestRated,
        lowRated,
        qualityTrend,
      },
    });
  } catch (error) {
    console.error('Admin analytics error:', error);
    return res.status(500).json({ success: false, error: 'Failed to retrieve analytics.' });
  }
});

// ─────────────────────────────────────────────
// GET /api/templates
// ─────────────────────────────────────────────
router.get('/templates', async (req, res) => {
  try {
    const templates = await prisma.template.findMany({
      where: { isActive: true },
      orderBy: { createdAt: 'asc' },
    });
    return res.json({ success: true, data: templates });
  } catch (error) {
    console.error('Templates error:', error);
    return res.status(500).json({ success: false, error: 'Failed to retrieve templates.' });
  }
});

// ─────────────────────────────────────────────
// POST /api/templates
// ─────────────────────────────────────────────
router.post('/templates', async (req, res) => {
  try {
    const { name, description, roomType, colourPreference, budget, primaryContext, requirements, constraints } = req.body;

    if (!name || !roomType || !budget) {
      return res.status(400).json({ success: false, error: 'name, roomType, and budget are required.' });
    }

    const template = await prisma.template.create({
      data: {
        name: name.trim(),
        description: description?.trim() || '',
        roomType: roomType.trim(),
        colourPreference: colourPreference?.trim() || '',
        budget: Number(budget),
        primaryContext: primaryContext?.trim() || '',
        requirements: requirements?.trim() || '',
        constraints: constraints?.trim() || '',
      },
    });

    return res.status(201).json({ success: true, data: template });
  } catch (error) {
    console.error('Create template error:', error);
    return res.status(500).json({ success: false, error: 'Failed to create template.' });
  }
});

module.exports = router;
