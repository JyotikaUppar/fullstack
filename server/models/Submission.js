import mongoose from 'mongoose';

const submissionSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add a name'],
    trim: true,
  },
  email: {
    type: String,
    required: [true, 'Please add an email address'],
    match: [
      /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
      'Please add a valid email address',
    ],
  },
  category: {
    type: String,
    required: [true, 'Please select a category'],
    enum: ['Volunteer', 'Mentorship', 'Internship', 'Community Support', 'General Inquiry'],
    default: 'General Inquiry',
  },
  message: {
    type: String,
    required: [true, 'Please add a message'],
    trim: true,
  },
  status: {
    type: String,
    required: true,
    enum: ['Pending', 'Reviewed', 'Resolved'],
    default: 'Pending',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const Submission = mongoose.model('Submission', submissionSchema);

export default Submission;
