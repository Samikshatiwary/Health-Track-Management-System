const mongoose = require('mongoose');

const healthRecordSchema = new mongoose.Schema(
  {
    profile: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Profile',
      required: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: [true, 'Please provide a title'],
      trim: true,
    },
    type: {
      type: String,
      required: true,
      enum: [
        'prescription',
        'lab-report',
        'medical-report',
        'x-ray',
        'scan',
        'other',
      ],
    },
    date: {
      type: Date,
      required: true,
      default: Date.now,
    },
    description: {
      type: String,
    },
    files: [
      {
        fileName: String,
        fileUrl: String,
        fileType: String,
        fileSize: Number,
        uploadedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    doctorName: {
      type: String,
    },
    facility: {
      type: String,
    },
    tags: [String],
  },
  {
    timestamps: true,
  }
);

healthRecordSchema.index({ profile: 1, date: -1 });

module.exports = mongoose.model('HealthRecord', healthRecordSchema);