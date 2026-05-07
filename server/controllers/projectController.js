const Project = require('../models/Project');
const User = require('../models/User');

const getProjects = async (req, res, next) => {
  try {
    let projects;
    if (req.user.role === 'admin') {
      projects = await Project.find().populate('owner', 'name email avatar');
    } else {
      projects = await Project.find({
        $or: [
          { owner: req.user._id },
          { 'members.user': req.user._id },
        ],
      }).populate('owner', 'name email avatar');
    }
    res.json(projects);
  } catch (error) {
    next(error);
  }
};

const createProject = async (req, res, next) => {
  try {
    const { name, description } = req.body;
    
    const project = new Project({
      name,
      description,
      owner: req.user._id,
      members: [{ user: req.user._id, role: 'admin' }], // Owner is inherently an admin
    });

    const createdProject = await project.save();
    res.status(201).json(createdProject);
  } catch (error) {
    next(error);
  }
};

const getProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('owner', 'name email avatar')
      .populate('members.user', 'name email avatar');

    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    res.json(project);
  } catch (error) {
    next(error);
  }
};

const updateProject = async (req, res, next) => {
  try {
    const project = req.project; // populated by isProjectAdmin middleware
    
    project.name = req.body.name || project.name;
    project.description = req.body.description || project.description;
    project.status = req.body.status || project.status;

    const updatedProject = await project.save();
    res.json(updatedProject);
  } catch (error) {
    next(error);
  }
};

const deleteProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (project.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only the owner can delete the project' });
    }

    await project.deleteOne();
    res.json({ message: 'Project removed' });
  } catch (error) {
    next(error);
  }
};

const addMember = async (req, res, next) => {
  try {
    const project = req.project; // populated by isProjectAdmin middleware
    const { userId, role } = req.body;

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const alreadyMember = project.members.find(
      (m) => m.user.toString() === userId.toString()
    );

    if (alreadyMember) {
      return res.status(400).json({ message: 'User is already a member' });
    }

    project.members.push({
      user: userId,
      role: role || 'member',
    });

    await project.save();
    const updatedProject = await Project.findById(project._id).populate('members.user', 'name email avatar');
    res.json(updatedProject);
  } catch (error) {
    next(error);
  }
};

const removeMember = async (req, res, next) => {
  try {
    const project = req.project; // populated by isProjectAdmin middleware
    const userIdToRemove = req.params.userId;

    if (project.owner.toString() === userIdToRemove.toString()) {
      return res.status(400).json({ message: 'Cannot remove the owner from the project' });
    }

    project.members = project.members.filter(
      (m) => m.user.toString() !== userIdToRemove.toString()
    );

    await project.save();
    const updatedProject = await Project.findById(project._id).populate('members.user', 'name email avatar');
    res.json(updatedProject);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProjects,
  createProject,
  getProject,
  updateProject,
  deleteProject,
  addMember,
  removeMember,
};
