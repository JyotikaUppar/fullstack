import express from 'express';
import Submission from '../models/Submission.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Helper to generate simulated NLP Summary
const generateSummaryText = (name, category, message) => {
  const lowerMsg = message.toLowerCase();
  
  // 1. Detect key intent
  let keyRequest = 'General Inquiry';
  if (lowerMsg.includes('volunteer') || lowerMsg.includes('help') || lowerMsg.includes('contribute')) {
    keyRequest = 'Interested in volunteering';
  } else if (lowerMsg.includes('mentor') || lowerMsg.includes('guid') || lowerMsg.includes('advise') || lowerMsg.includes('learn')) {
    keyRequest = 'Seeking mentorship / educational guidance';
  } else if (lowerMsg.includes('intern') || lowerMsg.includes('job') || lowerMsg.includes('work') || lowerMsg.includes('career')) {
    keyRequest = 'Inquiring about internships / career opportunities';
  } else if (lowerMsg.includes('partner') || lowerMsg.includes('sponsor') || lowerMsg.includes('collaborate') || lowerMsg.includes('donation')) {
    keyRequest = 'Interested in organization partnership / support';
  }

  // 2. Detect experience/skills mention
  let background = 'Not explicitly mentioned';
  const skills = [];
  if (lowerMsg.includes('student') || lowerMsg.includes('college') || lowerMsg.includes('university') || lowerMsg.includes('school')) {
    skills.push('academic/student status');
  }
  if (lowerMsg.includes('develop') || lowerMsg.includes('programm') || lowerMsg.includes('software') || lowerMsg.includes('tech') || lowerMsg.includes('code') || lowerMsg.includes('web')) {
    skills.push('software development interest');
  }
  if (lowerMsg.includes('design') || lowerMsg.includes('ui') || lowerMsg.includes('ux') || lowerMsg.includes('art') || lowerMsg.includes('graphic')) {
    skills.push('design/creative interest');
  }
  if (lowerMsg.includes('manage') || lowerMsg.includes('lead') || lowerMsg.includes('organiz') || lowerMsg.includes('project')) {
    skills.push('leadership/management interest');
  }
  if (skills.length > 0) {
    background = `Indicates ${skills.join(' and ')}.`;
  }

  // 3. Sentiment indicator
  let sentiment = 'Neutral';
  if (lowerMsg.includes('excited') || lowerMsg.includes('love') || lowerMsg.includes('passionate') || lowerMsg.includes('great') || lowerMsg.includes('happy') || lowerMsg.includes('glad') || lowerMsg.includes('wonderful')) {
    sentiment = 'Highly positive & enthusiastic';
  } else if (lowerMsg.includes('problem') || lowerMsg.includes('struggle') || lowerMsg.includes('difficult') || lowerMsg.includes('sad') || lowerMsg.includes('help me') || lowerMsg.includes('hard')) {
    sentiment = 'Seeking support / support needed';
  }

  // Build the summary
  return `• **Core Intent**: ${keyRequest} (Category: ${category})
• **Background / Skills**: ${background}
• **Tone & Sentiment**: ${sentiment}
• **Action Suggested**: Route submission to the ${category} team and reply within 48 hours.`;
};

// @desc    Submit contact form
// @route   POST /api/submissions
// @access  Public
router.post('/', async (req, res) => {
  try {
    const { name, email, category, message } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({ success: false, message: 'Please include Name, Email, and Message' });
    }

    const submission = await Submission.create({
      name,
      email,
      category: category || 'General Inquiry',
      message,
    });

    res.status(201).json({
      success: true,
      data: submission,
      message: '🎉 Form Submitted Successfully! We will get back to you shortly.',
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// @desc    Get all submissions (with search, filter, pagination)
// @route   GET /api/submissions
// @access  Private (Admin Only)
router.get('/', protect, async (req, res) => {
  try {
    const { search, category, status, limit = 50, page = 1 } = req.query;

    const query = {};

    // Apply category filter
    if (category && category !== 'All') {
      query.category = category;
    }

    // Apply status filter
    if (status && status !== 'All') {
      query.status = status;
    }

    // Apply search filter
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { message: { $regex: search, $options: 'i' } },
      ];
    }

    // Pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Submission.countDocuments(query);
    
    const submissions = await Submission.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    // Calculate quick counts for dashboard metrics
    const totalCount = await Submission.countDocuments();
    const pendingCount = await Submission.countDocuments({ status: 'Pending' });
    const reviewedCount = await Submission.countDocuments({ status: 'Reviewed' });
    const resolvedCount = await Submission.countDocuments({ status: 'Resolved' });

    res.json({
      success: true,
      count: submissions.length,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)),
      },
      metrics: {
        total: totalCount,
        pending: pendingCount,
        reviewed: reviewedCount,
        resolved: resolvedCount,
      },
      data: submissions,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @desc    Update submission status
// @route   PATCH /api/submissions/:id/status
// @access  Private (Admin Only)
router.patch('/:id/status', protect, async (req, res) => {
  try {
    const { status } = req.body;

    if (!['Pending', 'Reviewed', 'Resolved'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status value' });
    }

    const submission = await Submission.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!submission) {
      return res.status(404).json({ success: false, message: 'Submission not found' });
    }

    res.json({ success: true, data: submission });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// @desc    Delete submission
// @route   DELETE /api/submissions/:id
// @access  Private (Admin Only)
router.delete('/:id', protect, async (req, res) => {
  try {
    const submission = await Submission.findByIdAndDelete(req.params.id);

    if (!submission) {
      return res.status(404).json({ success: false, message: 'Submission not found' });
    }

    res.json({ success: true, message: 'Submission deleted successfully' });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// @desc    Generate AI NLP Summary of submission message
// @route   POST /api/submissions/:id/summarize
// @access  Private (Admin Only)
router.post('/:id/summarize', protect, async (req, res) => {
  try {
    const submission = await Submission.findById(req.params.id);

    if (!submission) {
      return res.status(404).json({ success: false, message: 'Submission not found' });
    }

    // Simulate standard response delay (500ms) for high-end feel in UI
    await new Promise(resolve => setTimeout(resolve, 500));

    const summary = generateSummaryText(submission.name, submission.category, submission.message);

    res.json({
      success: true,
      summary,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
