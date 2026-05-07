const express = require('express');
const router = express.Router();
const {
  getProjects,
  createProject,
  getProject,
  updateProject,
  deleteProject,
  addMember,
  removeMember,
} = require('../controllers/projectController');
const { protect, isProjectMember, isProjectAdmin } = require('../middleware/authMiddleware');
const { body } = require('express-validator');
const { validateRequest } = require('../middleware/validateRequest');

// Base route: /api/projects
router.route('/')
  .get(protect, getProjects)
  .post(
    protect,
    [
      body('name', 'Name is required').not().isEmpty(),
      body('name', 'Name cannot exceed 80 characters').isLength({ max: 80 }),
    ],
    validateRequest,
    createProject
  );

router.route('/:id')
  .get(protect, isProjectMember, getProject)
  .patch(protect, isProjectAdmin, updateProject)
  .delete(protect, deleteProject); // Logic inside controller to ensure owner or global admin

router.route('/:id/members')
  .post(protect, isProjectAdmin, addMember);

router.route('/:id/members/:userId')
  .delete(protect, isProjectAdmin, removeMember);

module.exports = router;
