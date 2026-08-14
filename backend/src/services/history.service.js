import History from "../models/History.model.js";

export const createHistoryEntry = async (data) => {
  const entry = await History.create(data);
  return entry;
};

export const getUserHistory = async (userId, page = 1, limit = 10) => {
  const skip = (page - 1) * limit;
  const [entries, totalEntries] = await Promise.all([
    History.find({ userId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    History.countDocuments({ userId }),
  ]);
  const totalPages = Math.ceil(totalEntries / limit);
  return { entries, totalEntries, totalPages, page, limit };
};

export const getHistoryEntry = async (userId, id) => {
  const entry = await History.findOne({ _id: id, userId }).lean();
  if (!entry) {
    const error = new Error("History entry not found.");
    error.statusCode = 404;
    throw error;
  }
  return entry;
};

export const deleteHistoryEntry = async (userId, id) => {
  const entry = await History.findOneAndDelete({ _id: id, userId });
  if (!entry) {
    const error = new Error("History entry not found.");
    error.statusCode = 404;
    throw error;
  }
  return entry;
};

export const clearUserHistory = async (userId) => {
  const result = await History.deleteMany({ userId });
  return result;
};
