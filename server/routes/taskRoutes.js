const express = require('express');
const router = express.Router({ mergeParams: true }); // Merge params to get projectId from nested routes
const {
  getTasks,
  createTask,
  getTask,
  updateTask,
  updateTaskStatus,
  deleteTask,
} = require('../controllers/taskController');
const { protect, isProjectMember, isProjectAdmin } = require('../middleware/authMiddleware');
const { body } = require('express-validator');
const { validateRequest } = require('../middleware/validateRequest');

// Nested route from projects: /api/projects/:id/tasks
router.route('/')
  .get(protect, isProjectMember, getTasks)
  .post(
    protect,
    isProjectAdmin,
    [
      body('title', 'Title is required').not().isEmpty(),
      body('title', 'Title cannot exceed 100 characters').isLength({ max: 100 }),
    ],
    validateRequest,
    createTask
  );

// Base route: /api/tasks
router.route('/:taskId')
  .get(protect, getTask)
  .patch(protect, updateTask)
  .delete(protect, deleteTask);

router.route('/:taskId/status')
  .patch(protect, updateTaskStatus);

module.exports = router;
