const HealthRecord = require('../models/HealthRecord');
const cloudinary = require('../config/cloudinary');
const paginate = require('../utils/paginate');


exports.createHealthRecord = async (req, res) => {
  try {
    const { title, type, date, description, doctorName, facility, tags } =
      req.body;

    let files = [];

    // handle file uploads if present
    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        // upload to cloudinary
        const result = await cloudinary.uploader.upload(file.path, {
          folder: 'healthtrack/records',
          resource_type: 'auto',
        });

        files.push({
          fileName: file.originalname,
          fileUrl: result.secure_url,
          fileType: file.mimetype,
          fileSize: file.size,
        });
      }
    }

    const healthRecord = await HealthRecord.create({
      profile: req.profile._id,
      user: req.user._id,
      title,
      type,
      date,
      description,
      doctorName,
      facility,
      tags: tags ? tags.split(',').map((tag) => tag.trim()) : [],
      files,
    });

    res.status(201).json({
      success: true,
      data: healthRecord,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


exports.getHealthRecords = async (req, res) => {
  try {
    const { type, startDate, endDate, search, page, limit } = req.query;

    let query = { profile: req.profile._id };

    if (type) {
      query.type = type;
    }

    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { doctorName: { $regex: search, $options: 'i' } },
      ];
    }

    const { items, pagination } = await paginate(HealthRecord, query, {
      page,
      limit,
      sort: { date: -1 },
    });

    res.json({
      success: true,
      count: items.length,
      pagination,
      data: items,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


exports.getHealthRecord = async (req, res) => {
  try {
    const healthRecord = await HealthRecord.findOne({
      _id: req.params.id,
      profile: req.profile._id,
    });

    if (!healthRecord) {
      return res.status(404).json({
        success: false,
        message: 'Health record not found',
      });
    }

    res.json({
      success: true,
      data: healthRecord,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


exports.updateHealthRecord = async (req, res) => {
  try {
    let healthRecord = await HealthRecord.findOne({
      _id: req.params.id,
      profile: req.profile._id,
    });

    if (!healthRecord) {
      return res.status(404).json({
        success: false,
        message: 'Health record not found',
      });
    }

    // Handle new file uploads
    if (req.files && req.files.length > 0) {
      const newFiles = [];

      for (const file of req.files) {
        const result = await cloudinary.uploader.upload(file.path, {
          folder: 'healthtrack/records',
          resource_type: 'auto',
        });

        newFiles.push({
          fileName: file.originalname,
          fileUrl: result.secure_url,
          fileType: file.mimetype,
          fileSize: file.size,
        });
      }

      req.body.files = [...healthRecord.files, ...newFiles];
    }

    if (req.body.tags && typeof req.body.tags === 'string') {
      req.body.tags = req.body.tags.split(',').map((tag) => tag.trim());
    }

    healthRecord = await HealthRecord.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    res.json({
      success: true,
      data: healthRecord,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


exports.deleteHealthRecord = async (req, res) => {
  try {
    const healthRecord = await HealthRecord.findOne({
      _id: req.params.id,
      profile: req.profile._id,
    });

    if (!healthRecord) {
      return res.status(404).json({
        success: false,
        message: 'Health record not found',
      });
    }

    // Delete files from cloudinary
    if (healthRecord.files && healthRecord.files.length > 0) {
      for (const file of healthRecord.files) {
        try {
          // Extract public_id from cloudinary URL
          const urlParts = file.fileUrl.split('/');
          const publicIdWithExtension = urlParts[urlParts.length - 1];
          const publicId = `healthtrack/records/${
            publicIdWithExtension.split('.')[0]
          }`;
          await cloudinary.uploader.destroy(publicId);
        } catch (error) {
          console.error('Error deleting file from cloudinary:', error);
        }
      }
    }

    await healthRecord.deleteOne();

    res.json({
      success: true,
      message: 'Health record deleted successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


exports.deleteFile = async (req, res) => {
  try {
    const healthRecord = await HealthRecord.findOne({
      _id: req.params.id,
      profile: req.profile._id,
    });

    if (!healthRecord) {
      return res.status(404).json({
        success: false,
        message: 'Health record not found',
      });
    }

    const fileIndex = parseInt(req.params.fileIndex);

    if (fileIndex < 0 || fileIndex >= healthRecord.files.length) {
      return res.status(400).json({
        success: false,
        message: 'Invalid file index',
      });
    }

    const file = healthRecord.files[fileIndex];

    // Delete from cloudinary
    try {
      const urlParts = file.fileUrl.split('/');
      const publicIdWithExtension = urlParts[urlParts.length - 1];
      const publicId = `healthtrack/records/${
        publicIdWithExtension.split('.')[0]
      }`;
      await cloudinary.uploader.destroy(publicId);
    } catch (error) {
      console.error('Error deleting file from cloudinary:', error);
    }

    // Remove file from array
    healthRecord.files.splice(fileIndex, 1);
    await healthRecord.save();

    res.json({
      success: true,
      data: healthRecord,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


exports.getHealthRecordsByType = async (req, res) => {
  try {
    const { page, limit } = req.query;

    const { items, pagination } = await paginate(
      HealthRecord,
      { profile: req.profile._id, type: req.params.type },
      { page, limit, sort: { date: -1 } }
    );

    res.json({
      success: true,
      count: items.length,
      pagination,
      data: items,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};