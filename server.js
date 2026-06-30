const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// In-memory database
let users = [];
let projects = [];
let tasks = [];
let comments = [];
let teamMembers = [];
let notifications = [];

const bcryptjs = require('bcryptjs');
const jwt = require('jsonwebtoken');
const JWT_SECRET = 'your_jwt_secret_key_change_in_production';

// Utility function to generate unique ID
const generateId = () => Math.floor(Math.random() * 100000);

// ============ AUTHENTICATION ROUTES ============

app.post('/api/auth/register', async (req, res) => {
  const { username, email, password, avatar } = req.body;
  
  if (!email || !password || !username) {
    return res.status(400).json({ message: 'All fields are required' });
  }
  
  if (users.find(u => u.email === email || u.username === username)) {
    return res.status(400).json({ message: 'User already exists' });
  }
  
  const hashedPassword = await bcryptjs.hash(password, 10);
  const user = {
    id: generateId(),
    username,
    email,
    password: hashedPassword,
    avatar: avatar || '👤',
    createdAt: new Date()
  };
  
  users.push(user);
  
  const token = jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, { expiresIn: '24h' });
  res.status(201).json({
    message: 'User registered successfully',
    token,
    user: {
      id: user.id,
      username: user.username,
      email: user.email,
      avatar: user.avatar
    }
  });
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  
  const user = users.find(u => u.email === email);
  if (!user) {
    return res.status(400).json({ message: 'Invalid email or password' });
  }
  
  const validPassword = await bcryptjs.compare(password, user.password);
  if (!validPassword) {
    return res.status(400).json({ message: 'Invalid email or password' });
  }
  
  const token = jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, { expiresIn: '24h' });
  res.json({
    token,
    user: {
      id: user.id,
      username: user.username,
      email: user.email,
      avatar: user.avatar
    }
  });
});

// Verify Token Middleware
const verifyToken = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    return res.status(401).json({ message: 'No token provided' });
  }
  
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.userId = decoded.id;
    req.username = decoded.username;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Invalid token' });
  }
};

// ============ PROJECT ROUTES ============

app.post('/api/projects', verifyToken, (req, res) => {
  const { name, description, dueDate } = req.body;
  
  if (!name) {
    return res.status(400).json({ message: 'Project name is required' });
  }
  
  const project = {
    id: generateId(),
    name,
    description: description || '',
    dueDate: dueDate || null,
    ownerId: req.userId,
    owner: req.username,
    members: [req.userId],
    tasks: [],
    status: 'active',
    createdAt: new Date(),
    updatedAt: new Date()
  };
  
  projects.push(project);
  
  res.status(201).json({ message: 'Project created', project });
});

app.get('/api/projects', verifyToken, (req, res) => {
  // Get projects where user is owner or member
  const userProjects = projects.filter(p => 
    p.ownerId === req.userId || p.members.includes(req.userId)
  );
  
  res.json(userProjects);
});

app.get('/api/projects/:projectId', verifyToken, (req, res) => {
  const project = projects.find(p => p.id === parseInt(req.params.projectId));
  
  if (!project) {
    return res.status(404).json({ message: 'Project not found' });
  }
  
  // Check if user is member or owner
  if (project.ownerId !== req.userId && !project.members.includes(req.userId)) {
    return res.status(403).json({ message: 'Unauthorized' });
  }
  
  const projectTasks = tasks.filter(t => t.projectId === project.id);
  
  res.json({ ...project, taskCount: projectTasks.length });
});

app.put('/api/projects/:projectId', verifyToken, (req, res) => {
  const project = projects.find(p => p.id === parseInt(req.params.projectId));
  
  if (!project) {
    return res.status(404).json({ message: 'Project not found' });
  }
  
  if (project.ownerId !== req.userId) {
    return res.status(403).json({ message: 'Only owner can update project' });
  }
  
  const { name, description, dueDate, status } = req.body;
  if (name) project.name = name;
  if (description !== undefined) project.description = description;
  if (dueDate !== undefined) project.dueDate = dueDate;
  if (status) project.status = status;
  project.updatedAt = new Date();
  
  res.json({ message: 'Project updated', project });
});

app.delete('/api/projects/:projectId', verifyToken, (req, res) => {
  const project = projects.find(p => p.id === parseInt(req.params.projectId));
  
  if (!project) {
    return res.status(404).json({ message: 'Project not found' });
  }
  
  if (project.ownerId !== req.userId) {
    return res.status(403).json({ message: 'Only owner can delete project' });
  }
  
  projects = projects.filter(p => p.id !== project.id);
  tasks = tasks.filter(t => t.projectId !== project.id);
  
  res.json({ message: 'Project deleted' });
});

// ============ TEAM MEMBER ROUTES ============

app.post('/api/projects/:projectId/members', verifyToken, (req, res) => {
  const { userId } = req.body;
  const project = projects.find(p => p.id === parseInt(req.params.projectId));
  
  if (!project) {
    return res.status(404).json({ message: 'Project not found' });
  }
  
  if (project.ownerId !== req.userId) {
    return res.status(403).json({ message: 'Only owner can add members' });
  }
  
  if (project.members.includes(userId)) {
    return res.status(400).json({ message: 'User already in project' });
  }
  
  project.members.push(userId);
  
  // Create notification
  notifications.push({
    id: generateId(),
    userId: userId,
    type: 'added_to_project',
    from: req.username,
    message: `${req.username} added you to project "${project.name}"`,
    projectId: project.id,
    createdAt: new Date()
  });
  
  res.json({ message: 'Member added', members: project.members });
});

app.get('/api/projects/:projectId/members', verifyToken, (req, res) => {
  const project = projects.find(p => p.id === parseInt(req.params.projectId));
  
  if (!project) {
    return res.status(404).json({ message: 'Project not found' });
  }
  
  const memberDetails = project.members.map(memberId => {
    const user = users.find(u => u.id === memberId);
    return { id: user.id, username: user.username, avatar: user.avatar };
  });
  
  res.json(memberDetails);
});

// ============ TASK ROUTES ============

app.post('/api/projects/:projectId/tasks', verifyToken, (req, res) => {
  const { title, description, priority, dueDate, status } = req.body;
  const project = projects.find(p => p.id === parseInt(req.params.projectId));
  
  if (!project) {
    return res.status(404).json({ message: 'Project not found' });
  }
  
  if (!project.members.includes(req.userId) && project.ownerId !== req.userId) {
    return res.status(403).json({ message: 'Unauthorized' });
  }
  
  if (!title) {
    return res.status(400).json({ message: 'Task title is required' });
  }
  
  const task = {
    id: generateId(),
    projectId: project.id,
    title,
    description: description || '',
    priority: priority || 'medium',
    status: status || 'todo',
    dueDate: dueDate || null,
    createdBy: req.userId,
    createdByName: req.username,
    assignedTo: [],
    comments: [],
    createdAt: new Date(),
    updatedAt: new Date()
  };
  
  tasks.push(task);
  project.tasks.push(task.id);
  
  res.status(201).json({ message: 'Task created', task });
});

app.get('/api/projects/:projectId/tasks', verifyToken, (req, res) => {
  const project = projects.find(p => p.id === parseInt(req.params.projectId));
  
  if (!project) {
    return res.status(404).json({ message: 'Project not found' });
  }
  
  const projectTasks = tasks.filter(t => t.projectId === project.id);
  res.json(projectTasks);
});

app.put('/api/tasks/:taskId', verifyToken, (req, res) => {
  const task = tasks.find(t => t.id === parseInt(req.params.taskId));
  
  if (!task) {
    return res.status(404).json({ message: 'Task not found' });
  }
  
  const { title, description, priority, status, dueDate } = req.body;
  
  if (title) task.title = title;
  if (description !== undefined) task.description = description;
  if (priority) task.priority = priority;
  if (status) task.status = status;
  if (dueDate !== undefined) task.dueDate = dueDate;
  task.updatedAt = new Date();
  
  res.json({ message: 'Task updated', task });
});

app.delete('/api/tasks/:taskId', verifyToken, (req, res) => {
  const task = tasks.find(t => t.id === parseInt(req.params.taskId));
  
  if (!task) {
    return res.status(404).json({ message: 'Task not found' });
  }
  
  tasks = tasks.filter(t => t.id !== task.id);
  const project = projects.find(p => p.id === task.projectId);
  if (project) {
    project.tasks = project.tasks.filter(id => id !== task.id);
  }
  
  res.json({ message: 'Task deleted' });
});

// ============ TASK ASSIGNMENT ROUTES ============

app.post('/api/tasks/:taskId/assign', verifyToken, (req, res) => {
  const { userId } = req.body;
  const task = tasks.find(t => t.id === parseInt(req.params.taskId));
  
  if (!task) {
    return res.status(404).json({ message: 'Task not found' });
  }
  
  if (!task.assignedTo.includes(userId)) {
    task.assignedTo.push(userId);
    
    // Create notification
    const assignee = users.find(u => u.id === userId);
    notifications.push({
      id: generateId(),
      userId: userId,
      type: 'task_assigned',
      from: req.username,
      message: `${req.username} assigned you to "${task.title}"`,
      taskId: task.id,
      createdAt: new Date()
    });
  }
  
  res.json({ message: 'Task assigned', assignedTo: task.assignedTo });
});

app.post('/api/tasks/:taskId/unassign', verifyToken, (req, res) => {
  const { userId } = req.body;
  const task = tasks.find(t => t.id === parseInt(req.params.taskId));
  
  if (!task) {
    return res.status(404).json({ message: 'Task not found' });
  }
  
  task.assignedTo = task.assignedTo.filter(id => id !== userId);
  res.json({ message: 'Task unassigned', assignedTo: task.assignedTo });
});

// ============ COMMENT ROUTES ============

app.post('/api/tasks/:taskId/comments', verifyToken, (req, res) => {
  const { content } = req.body;
  const task = tasks.find(t => t.id === parseInt(req.params.taskId));
  
  if (!task) {
    return res.status(404).json({ message: 'Task not found' });
  }
  
  if (!content) {
    return res.status(400).json({ message: 'Comment content is required' });
  }
  
  const comment = {
    id: generateId(),
    taskId: task.id,
    userId: req.userId,
    username: req.username,
    avatar: users.find(u => u.id === req.userId).avatar,
    content,
    createdAt: new Date()
  };
  
  comments.push(comment);
  task.comments.push(comment.id);
  
  // Create notification for task creator
  if (task.createdBy !== req.userId) {
    notifications.push({
      id: generateId(),
      userId: task.createdBy,
      type: 'task_comment',
      from: req.username,
      message: `${req.username} commented on "${task.title}"`,
      taskId: task.id,
      createdAt: new Date()
    });
  }
  
  res.status(201).json({ message: 'Comment added', comment });
});

app.get('/api/tasks/:taskId/comments', (req, res) => {
  const taskComments = comments.filter(c => c.taskId === parseInt(req.params.taskId));
  res.json(taskComments);
});

app.delete('/api/comments/:commentId', verifyToken, (req, res) => {
  const comment = comments.find(c => c.id === parseInt(req.params.commentId));
  
  if (!comment) {
    return res.status(404).json({ message: 'Comment not found' });
  }
  
  if (comment.userId !== req.userId) {
    return res.status(403).json({ message: 'Unauthorized' });
  }
  
  comments = comments.filter(c => c.id !== comment.id);
  const task = tasks.find(t => t.id === comment.taskId);
  if (task) {
    task.comments = task.comments.filter(id => id !== comment.id);
  }
  
  res.json({ message: 'Comment deleted' });
});

// ============ NOTIFICATION ROUTES ============

app.get('/api/notifications', verifyToken, (req, res) => {
  const userNotifications = notifications.filter(n => n.userId === req.userId);
  res.json(userNotifications);
});

// ============ DASHBOARD ROUTES ============

app.get('/api/dashboard', verifyToken, (req, res) => {
  const userProjects = projects.filter(p => 
    p.ownerId === req.userId || p.members.includes(req.userId)
  );
  
  const userTasks = tasks.filter(t => 
    t.assignedTo.includes(req.userId)
  );
  
  const tasksByStatus = {
    todo: userTasks.filter(t => t.status === 'todo').length,
    inProgress: userTasks.filter(t => t.status === 'in_progress').length,
    completed: userTasks.filter(t => t.status === 'completed').length
  };
  
  res.json({
    totalProjects: userProjects.length,
    totalTasks: userTasks.length,
    tasksByStatus,
    recentProjects: userProjects.slice(-5),
    recentTasks: userTasks.slice(-5)
  });
});

// ============ START SERVER ============

const PORT = process.env.PORT || 5002;
app.listen(PORT, () => {
  console.log(`Project Management Tool Server running on port ${PORT}`);
});
