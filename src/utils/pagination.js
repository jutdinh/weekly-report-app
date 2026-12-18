function escapeRegex(value = "") {
  return String(value)
    .trim()
    .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function parsePagination(query = {}, options = {}) {
  const {
    defaultLimit = 10,
    maxLimit = 100,
    allowedSortFields = ["updatedAt", "createdAt"],
    defaultSortBy = "updatedAt",
    defaultSortOrder = "desc",
  } = options;

  const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
  const rawLimit = Number.parseInt(query.limit, 10) || defaultLimit;
  const limit = Math.min(maxLimit, Math.max(1, rawLimit));
  const skip = (page - 1) * limit;

  const sortBy = allowedSortFields.includes(query.sortBy)
    ? query.sortBy
    : defaultSortBy;
  const sortOrder =
    query.sortOrder === "asc"
      ? 1
      : query.sortOrder === "desc"
        ? -1
        : defaultSortOrder === "asc"
          ? 1
          : -1;

  return {
    page,
    limit,
    skip,
    sortBy,
    sortOrder: sortOrder === 1 ? "asc" : "desc",
    sort: { [sortBy]: sortOrder, _id: -1 },
  };
}

async function paginateModel(Model, filter, options = {}) {
  const {
    query = {},
    defaultLimit = 10,
    maxLimit = 100,
    allowedSortFields = ["updatedAt", "createdAt"],
    defaultSortBy = "updatedAt",
    defaultSortOrder = "desc",
    populate = null,
    select = null,
    baseSort = null,
  } = options;

  const parsed = parsePagination(query, {
    defaultLimit,
    maxLimit,
    allowedSortFields,
    defaultSortBy,
    defaultSortOrder,
  });

  const finalSort = baseSort ? { ...baseSort, ...parsed.sort } : parsed.sort;

  const total = await Model.countDocuments(filter);
  const totalPages = Math.max(1, Math.ceil(total / parsed.limit));
  const safePage = Math.min(parsed.page, totalPages);
  const safeSkip = (safePage - 1) * parsed.limit;

  let findQuery = Model.find(filter)
    .sort(finalSort)
    .skip(safeSkip)
    .limit(parsed.limit);

  if (select) findQuery = findQuery.select(select);
  if (populate) findQuery = findQuery.populate(populate);

  const items = await findQuery.lean();

  return {
    items,
    pagination: {
      page: safePage,
      limit: parsed.limit,
      total,
      totalPages,
      hasPrevPage: safePage > 1,
      hasNextPage: safePage < totalPages,
    },
  };
}

module.exports = {
  escapeRegex,
  parsePagination,
  paginateModel,
};
