const Task = require('../models/Task');
const Project = require('../models/Project');

const getTasks = async (req, res, next) => {
  try {
    const projectId = req.params.id;
    // req.project is available if they are a member (checked in route middleware)
    
    const tasks = await Task.find({ project: projectId })
      .populate('assignedTo', 'name email avatar')
      .populate('createdBy', 'name email avatar');
      
    res.json(tasks);
  } catch (error) {
    next(error);
  }
};

const createTask = async (req, res, next) => {
  try {
    const projectId = req.params.id;
    // project admin check happens in route
    
    const { title, description, assignedTo, status, priority, dueDate } = req.body;

    const task = new Task({
      title,
      description,
      project: projectId,
      assignedTo: assignedTo || null,
      createdBy: req.user._id,
      status: status || 'todo',
      priority: priority || 'medium',
      dueDate,
    });

    const createdTask = await task.save();
    const populatedTask = await Task.findById(createdTask._id)
      .populate('assignedTo', 'name email avatar')
      .populate('createdBy', 'name email avatar');
      
    res.status(201).json(populatedTask);
  } catch (error) {
    next(error);
  }
};

const getTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.taskId)
      .populate('assignedTo', 'name email avatar')
      .populate('createdBy', 'name email avatar')
      .populate('project', 'name');

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    res.json(task);
  } catch (error) {
    next(error);
  }
};

const updateTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.taskId).populate('project');
    
    if (!task) return res.status(404).json({ message: 'Task not found' });

    // Admin or assignee can update
    const isAssignee = task.assignedTo && task.assignedTo.toString() === req.user._id.toString();
    const isGlobalAdmin = req.user.role === 'admin';
    const project = task.project;
    
    const isProjectOwner = project.owner && project.owner.toString() === req.user._id.toString();
    const projectMember = project.members && project.members.find(m => m.user.toString() === req.user._id.toString());
    const isProjectAdmin = isProjectOwner || (projectMember && projectMember.role === 'admin');

    if (!isAssignee && !isGlobalAdmin && !isProjectAdmin) {
      return res.status(403).json({ message: 'Not authorized to update this task' });
    }

    task.title = req.body.title || task.title;
    task.description = req.body.description !== undefined ? req.body.description : task.description;
    task.status = req.body.status || task.status;
    task.priority = req.body.priority || task.priority;
    task.dueDate = req.body.dueDate || task.dueDate;
    
    // Only admins can change assignee
    if (req.body.assignedTo !== undefined) {
       if (isGlobalAdmin || isProjectAdmin) {
           task.assignedTo = req.body.assignedTo ? req.body.assignedTo : null;
       } else if (req.body.assignedTo !== (task.assignedTo ? task.assignedTo.toString() : null)) {
           return res.status(403).json({ message: 'Only project admins can change assignee' });
       }
    }

    await task.save();
    
    const updatedTask = await Task.findById(task._id)
      .populate('assignedTo', 'name email avatar')
      .populate('createdBy', 'name email avatar');

    res.json(updatedTask);
  } catch (error) {
    next(error);
  }
};

const updateTaskStatus = async (req, res, next) => {
    try {
        const task = await Task.findById(req.params.taskId).populate('project');
        if (!task) return res.status(404).json({ message: 'Task not found' });
        
        const isAssignee = task.assignedTo && task.assignedTo.toString() === req.user._id.toString();
        const isGlobalAdmin = req.user.role === 'admin';
        const project = task.project;
        
        const isProjectOwner = project.owner && project.owner.toString() === req.user._id.toString();
        const projectMember = project.members && project.members.find(m => m.user.toString() === req.user._id.toString());
        const isProjectAdmin = isProjectOwner || (projectMember && projectMember.role === 'admin');
    
        if (!isAssignee && !isGlobalAdmin && !isProjectAdmin) {
          return res.status(403).json({ message: 'Not authorized to update this task status' });
        }
        
        task.status = req.body.status || task.status;
        await task.save();
        
        const updatedTask = await Task.findById(task._id)
          .populate('assignedTo', 'name email avatar')
          .populate('createdBy', 'name email avatar');
    
        res.json(updatedTask);
    } catch (error) {
        next(error);
    }
}

const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.taskId).populate('project');
    
    if (!task) return res.status(404).json({ message: 'Task not found' });

    // Only Admin can delete
    const isGlobalAdmin = req.user.role === 'admin';
    const project = task.project;
    
    const isProjectOwner = project.owner && project.owner.toString() === req.user._id.toString();
    const projectMember = project.members && project.members.find(m => m.user.toString() === req.user._id.toString());
    const isProjectAdmin = isProjectOwner || (projectMember && projectMember.role === 'admin');

    if (!isGlobalAdmin && !isProjectAdmin) {
      return res.status(403).json({ message: 'Only project admins can delete tasks' });
    }

    await task.deleteOne();
    res.json({ message: 'Task removed' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTasks,
  createTask,
  getTask,
  updateTask,
  updateTaskStatus,
  deleteTask,
};
