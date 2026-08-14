import * as historyService from "../services/history.service.js";

export const getHistory = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const result = await historyService.getUserHistory(req.user._id, page, limit);
    return res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

export const getHistoryItem = async (req, res, next) => {
  try {
    const entry = await historyService.getHistoryEntry(req.user._id, req.params.id);
    return res.json({ success: true, data: entry });
  } catch (error) {
    next(error);
  }
};

export const deleteHistoryItem = async (req, res, next) => {
  try {
    const entry = await historyService.deleteHistoryEntry(req.user._id, req.params.id);
    return res.json({
      success: true,
      data: { message: "History entry deleted", id: entry._id },
    });
  } catch (error) {
    next(error);
  }
};

export const clearHistory = async (req, res, next) => {
  try {
    const result = await historyService.clearUserHistory(req.user._id);
    return res.json({
      success: true,
      data: { message: "History cleared", deleted: result.deletedCount },
    });
  } catch (error) {
    next(error);
  }
};
