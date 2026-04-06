const APIFeatures = require('./apiFeatures');
const AppError = require('./appError');
const catchAsync = require('./catchAsync');

/**
 * GET all documents with filtering, sorting, field limiting and pagination.
 * Optionally pre-filter by passing a filterFn(req) => object.
 */
exports.getAll = (Model, filterFn) =>
  catchAsync(async (req, res) => {
    const baseFilter = filterFn ? filterFn(req) : {};

    const features = new APIFeatures(Model.find(baseFilter), req.query)
      .filter()
      .sort()
      .limitFields()
      .paginate();

    const [documents, total] = await Promise.all([
      features.query,
      Model.countDocuments(baseFilter),
    ]);

    res.status(200).json({
      status: 'success',
      results: documents.length,
      total,
      page: features.page,
      limit: features.limit,
      data: documents,
    });
  });

/**
 * GET one document by :id
 * @param {Array} [populateOptions] - mongoose populate config
 */
exports.getOne = (Model, populateOptions) =>
  catchAsync(async (req, res, next) => {
    let query = Model.findById(req.params.id);
    if (populateOptions) query = query.populate(populateOptions);

    const document = await query;

    if (!document) {
      return next(new AppError('No document found with that ID', 404));
    }

    res.status(200).json({ status: 'success', data: document });
  });

/**
 * CREATE one document
 */
exports.createOne = (Model) =>
  catchAsync(async (req, res) => {
    const document = await Model.create(req.body);
    res.status(201).json({ status: 'success', data: document });
  });

/**
 * UPDATE one document by :id
 */
exports.updateOne = (Model) =>
  catchAsync(async (req, res, next) => {
    const document = await Model.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!document) {
      return next(new AppError('No document found with that ID', 404));
    }

    res.status(200).json({ status: 'success', data: document });
  });

/**
 * DELETE one document by :id
 */
exports.deleteOne = (Model) =>
  catchAsync(async (req, res, next) => {
    const document = await Model.findByIdAndDelete(req.params.id);

    if (!document) {
      return next(new AppError('No document found with that ID', 404));
    }

    res.status(204).json({ status: 'success', data: null });
  });
