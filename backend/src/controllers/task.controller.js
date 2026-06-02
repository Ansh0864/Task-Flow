const TaskModel = require('../models/task.model');
const {
  sendSuccess, sendCreated,
  sendNotFound, sendForbidden,
} = require('../utils/response');


const createTask = async (req, res, next) => {
  try {
    const task = await TaskModel.create({ ...req.body, user_id: req.user.id });
    return sendCreated(res, task, 'Task created');
  } catch (err) { next(err); }
};


const getTasks = async (req, res, next) => {
  try {
    const { status, priority, limit = 20, offset = 0 } = req.query;
    
    const queryFilter = {};
    if (req.user.role !== 'admin') {
      queryFilter.user_id = req.user.id;
    }
    if (status) queryFilter.status = status;
    if (priority) queryFilter.priority = priority;

    const tasks = await TaskModel.find(queryFilter)
      .sort({ created_at: -1 })
      .skip(parseInt(offset))
      .limit(parseInt(limit))
      .populate('user_id', 'name email');

    const total = await TaskModel.countDocuments(queryFilter);

    const structuredTasks = tasks.map(t => ({
      id: t._id,
      title: t.title,
      description: t.description,
      status: t.status,
      priority: t.priority,
      due_date: t.due_date,
      user_id: t.user_id?._id,
      user_name: t.user_id?.name,
      user_email: t.user_id?.email
    }));

    return sendSuccess(res, structuredTasks, 'Tasks retrieved', 200, {
      total,
      limit: parseInt(limit),
      offset: parseInt(offset),
    });
  } catch (err) { next(err); }
};


const getTaskById = async (req, res, next) => {
  try {
    const task = await TaskModel.findById(req.params.id).populate('user_id', 'name');
    if (!task) return sendNotFound(res, 'Task not found');

    if (req.user.role !== 'admin' && task.user_id.toString() !== req.user.id) {
      return sendForbidden(res, 'Access denied');
    }

    return sendSuccess(res, {
      ...task.toObject(),
      id: task._id,
      user_name: task.user_id?.name
    });
  } catch (err) { next(err); }
};


const updateTask = async (req, res, next) => {
  try {
    const existing = await TaskModel.findById(req.params.id);
    if (!existing) return sendNotFound(res, 'Task not found');

    if (req.user.role !== 'admin' && existing.user_id.toString() !== req.user.id) {
      return sendForbidden(res, 'Access denied');
    }

    const updated = await TaskModel.findByIdAndUpdate(req.params.id, req.body, { new: true });
    return sendSuccess(res, { ...updated.toObject(), id: updated._id }, 'Task updated');
  } catch (err) { next(err); }
};


const deleteTask = async (req, res, next) => {
  try {
    const existing = await TaskModel.findById(req.params.id);
    if (!existing) return sendNotFound(res, 'Task not found');

    if (req.user.role !== 'admin' && existing.user_id.toString() !== req.user.id) {
      return sendForbidden(res, 'Access denied');
    }

    await TaskModel.findByIdAndDelete(req.params.id);
    return sendSuccess(res, null, 'Task deleted');
  } catch (err) { next(err); }
};

module.exports = { createTask, getTasks, getTaskById, updateTask, deleteTask };