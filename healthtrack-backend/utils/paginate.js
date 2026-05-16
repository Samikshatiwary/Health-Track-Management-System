const paginate = async (model, query = {}, options = {}) => {
  const page = Math.max(1, parseInt(options.page) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(options.limit) || 20));
  const sort = options.sort || { createdAt: -1 };
  const skip = (page - 1) * limit;

  const [items, totalCount] = await Promise.all([
    model.find(query).sort(sort).skip(skip).limit(limit),
    model.countDocuments(query),
  ]);

  const totalPages = Math.max(1, Math.ceil(totalCount / limit));

  return {
    items,
    pagination: {
      page,
      limit,
      totalPages,
      totalCount,
      hasNext: page < totalPages,
      hasPrev: page > 1,
    },
  };
};

module.exports = paginate;
