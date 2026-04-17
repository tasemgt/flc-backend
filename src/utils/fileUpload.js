const multer = require('multer');
const AWS = require('aws-sdk');
const AppError = require('./appError');

// ─── S3 Client ───────────────────────────────────────────────────────────────
const getS3 = () =>
  new AWS.S3({
    accessKeyId: process.env.AWS_ID,
    secretAccessKey: process.env.AWS_SECRET,
    region: process.env.AWS_REGION || 'us-east-2',
    signatureVersion: 'v4', // Use v4 for better compatibility
  });

// ─── Allowed MIME types ───────────────────────────────────────────────────────
const ALLOWED_MIMETYPES = [
  'application/pdf',
  'image/jpeg',
  'image/jpg',
  'image/png',
  'application/msword',                                                          // .doc
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',    // .docx
];

// ─── Extension helper ─────────────────────────────────────────────────────────
const MIME_TO_EXT = {
  'application/pdf': '.pdf',
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/png': '.png',
  'application/msword': '.doc',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx',
};

exports.getExtension = (mimetype) => MIME_TO_EXT[mimetype] || '.bin';

// ─── Multer (memory storage — files go straight to S3) ───────────────────────
const documentFilter = (req, file, cb) => {
  if (ALLOWED_MIMETYPES.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new AppError('Only PDF, Word documents (.doc/.docx), and image files (.jpg, .jpeg, .png) are allowed', 400), false);
  }
};

const imageFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new AppError('Only image files are allowed', 400), false);
  }
};

/**
 * Multer middleware for uploading multiple named document fields.
 * Accepts PDF, Word (.doc/.docx), and image (.jpg, .jpeg, .png) files.
 * @param {Array} fields - Array of { name, maxCount } objects
 */
exports.multerPdf = (fields) => {
  const upload = multer({
    storage: multer.memoryStorage(),
    fileFilter: documentFilter,
    limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB
  });
  return upload.fields(fields);
};

/**
 * Multer middleware for single image upload.
 * @param {string} fieldName
 */
exports.multerImage = (fieldName) => {
  const upload = multer({
    storage: multer.memoryStorage(),
    fileFilter: imageFilter,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
  });
  return upload.single(fieldName);
};

/**
 * Multer middleware for mixed file uploads (PDFs + Word docs + images).
 * Used for employment applications.
 * @param {Array} fields
 */
exports.multerMixed = (fields) => {
  const upload = multer({
    storage: multer.memoryStorage(),
    fileFilter: documentFilter,
    limits: { fileSize: 10 * 1024 * 1024 },
  });
  return upload.fields(fields);
};

// ─── S3 Helpers ──────────────────────────────────────────────────────────────

/**
 * Upload a single file buffer to S3.
 * @param {Buffer} buffer
 * @param {string} key      - S3 object key (path)
 * @param {string} mimetype
 * @returns {Promise<string>} - The S3 key on success
 */
exports.uploadToS3 = async (buffer, key, mimetype) => {
  const s3 = getS3();
  const params = {
    Bucket: process.env.AWS_BUCKET_NAME,
    Key: key,
    Body: buffer,
    ContentType: mimetype,
  };
  const result = await s3.upload(params).promise();
  return result.Key;
};

/**
 * Download a file from S3 and stream it to the response.
 */
exports.downloadFromS3 = async (req, res, next) => {
  const s3 = getS3();
  const { file } = req.query;

  if (!file) {
    return next(new AppError('No file key provided', 400));
  }

  try {
    const params = {
      Bucket: process.env.AWS_BUCKET_NAME,
      Key: file,
    };
    const { Body, ContentType } = await s3.getObject(params).promise();
    res.set('Content-Type', ContentType || 'application/octet-stream');
    res.status(200).end(Body);
  } catch (err) {
    return next(new AppError('File not found or could not be retrieved', 404));
  }
};

/**
 * Delete a file from S3.
 * @param {string} key
 */
exports.deleteFromS3 = async (key) => {
  const s3 = getS3();
  await s3
    .deleteObject({ Bucket: process.env.AWS_BUCKET_NAME, Key: key })
    .promise();
};

/**
 * Generate a pre-signed URL for temporary S3 file access (15 minutes).
 * @param {string} key - S3 object key
 * @returns {string} - Pre-signed URL
 */
exports.getSignedUrl = (key, expires = 900) => {
  const s3 = getS3()
  return s3.getSignedUrl('getObject', {
    Bucket: process.env.AWS_BUCKET_NAME,
    Key: key,
    Expires: expires,
  })
};
