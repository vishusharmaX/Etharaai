const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Project = require('../models/Project');

const protect = async (req, res, next) => {
  let token;
  if (req.cookies && req.cookies.jwt) {
    token = req.cookies.jwt;
  } else if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no token' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.userId).select('-password');
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Not authorized, token failed' });
  }
};

const restrictTo = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Not authorized for this role' });
    }
    next();
  };
};

const isGlobalAdmin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(403).json({ message: 'Not authorized as admin' });
  }
};

const isProjectMember = async (req, res, next) => {
  const projectId = req.params.id || req.params.projectId;
  try {
    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ message: 'Project not found' });

    if (req.user.role === 'admin') {
      req.project = project;
      return next();
    }

    const isMember = project.members.some(
      (m) => m.user.toString() === req.user._id.toString()
    );
    const isOwner = project.owner.toString() === req.user._id.toString();

    if (isMember || isOwner) {
      req.project = project;
      next();
    } else {
      res.status(403).json({ message: 'Not a project member' });
    }
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const isProjectAdmin = async (req, res, next) => {
  const projectId = req.params.id || req.params.projectId;
  try {
    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ message: 'Project not found' });

    if (req.user.role === 'admin') {
      req.project = project;
      return next();
    }

    const isOwner = project.owner.toString() === req.user._id.toString();
    const member = project.members.find(
      (m) => m.user.toString() === req.user._id.toString()
    );

    if (isOwner || (member && member.role === 'admin')) {
      req.project = project;
      next();
    } else {
      res.status(403).json({ message: 'Not a project admin' });
    }
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { protect, restrictTo, isGlobalAdmin, isProjectMember, isProjectAdmin };
