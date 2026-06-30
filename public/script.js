// API Configuration
const API_URL = 'http://localhost:5002/api';
let authToken = localStorage.getItem('token');
let currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');
let currentUserId = localStorage.getItem('userId');
let currentProjectId = null;

// DOM Elements
const authModal = document.getElementById('authModal');
const loginBtn = document.getElementById('loginBtn');
const logoutBtn = document.getElementById('logoutBtn');
const dashboardBtn = document.getElementById('dashboardBtn');
const projectsBtn = document.getElementById('projectsBtn');
const tasksBtn = document.getElementById('tasksBtn');

// Pages
const dashboardPage = document.getElementById('dashboardPage');
const projectsPage = document.getElementById('projectsPage');
const tasksPage = document.getElementById('tasksPage');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  updateAuthUI();
  setupEventListeners();
  if (authToken) {
    loadDashboard();
  }
});

// ============ EVENT LISTENERS ============
function setupEventListeners() {
  const closeButtons = document.querySelectorAll('.close');
  closeButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.target.closest('.modal').classList.remove('active');
    });
  });

  // Tab switching
  const tabBtns = document.querySelectorAll('.tab-btn');
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const tabName = btn.dataset.tab;
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.auth-form').forEach(f => f.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById(`${tabName}Form`).classList.add('active');
    });
  });

  // Auth Forms
  document.getElementById('loginForm').addEventListener('submit', handleLogin);
  document.getElementById('registerForm').addEventListener('submit', handleRegister);

  // Navigation
  loginBtn.addEventListener('click', () => {
    authModal.classList.add('active');
    document.querySelector('.tab-btn').click();
  });

  logoutBtn.addEventListener('click', handleLogout);
  dashboardBtn.addEventListener('click', () => showPage('dashboard'));
  projectsBtn.addEventListener('click', () => {
    showPage('projects');
    loadProjects();
  });
  tasksBtn.addEventListener('click', () => {
    showPage('tasks');
    loadMyTasks();
  });

  // Project and Task Creation
  document.getElementById('createProjectBtn')?.addEventListener('click', () => {
    document.getElementById('createProjectModal').classList.add('active');
  });

  document.getElementById('createProjectForm').addEventListener('submit', handleCreateProject);
  document.getElementById('createTaskForm').addEventListener('submit', handleCreateTask);

  // Filter buttons
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      e.target.classList.add('active');
      loadMyTasks(e.target.dataset.status);
    });
  });
}

// ============ AUTHENTICATION ============
async function handleLogin(e) {
  e.preventDefault();
  const email = document.getElementById('loginEmail').value;
  const password = document.getElementById('loginPassword').value;

  try {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.message);

    authToken = data.token;
    currentUser = data.user;
    currentUserId = data.user.id;

    localStorage.setItem('token', authToken);
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    localStorage.setItem('userId', currentUserId);

    updateAuthUI();
    authModal.classList.remove('active');
    document.getElementById('loginForm').reset();
    showPage('dashboard');
    loadDashboard();
    showMessage('Logged in successfully!');
  } catch (error) {
    document.getElementById('loginError').textContent = error.message;
  }
}

async function handleRegister(e) {
  e.preventDefault();
  const username = document.getElementById('registerUsername').value;
  const email = document.getElementById('registerEmail').value;
  const password = document.getElementById('registerPassword').value;

  try {
    const response = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, email, password })
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.message);

    authToken = data.token;
    currentUser = data.user;
    currentUserId = data.user.id;

    localStorage.setItem('token', authToken);
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    localStorage.setItem('userId', currentUserId);

    updateAuthUI();
    authModal.classList.remove('active');
    document.getElementById('registerForm').reset();
    showPage('dashboard');
    loadDashboard();
    showMessage('Account created successfully!');
  } catch (error) {
    document.getElementById('registerError').textContent = error.message;
  }
}

function handleLogout() {
  authToken = null;
  currentUser = null;
  currentUserId = null;
  localStorage.removeItem('token');
  localStorage.removeItem('currentUser');
  localStorage.removeItem('userId');
  updateAuthUI();
  showPage('dashboard');
}

function updateAuthUI() {
  const createProjectBtn = document.getElementById('createProjectBtn');
  
  if (authToken) {
    loginBtn.style.display = 'none';
    logoutBtn.style.display = 'block';
    if (createProjectBtn) createProjectBtn.style.display = 'inline-block';
  } else {
    loginBtn.style.display = 'block';
    logoutBtn.style.display = 'none';
    if (createProjectBtn) createProjectBtn.style.display = 'none';
  }
}

// ============ PAGE NAVIGATION ============
function showPage(pageName) {
  document.querySelectorAll('.page').forEach(page => page.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));

  switch(pageName) {
    case 'dashboard':
      dashboardPage.classList.add('active');
      dashboardBtn.classList.add('active');
      loadDashboard();
      break;
    case 'projects':
      projectsPage.classList.add('active');
      projectsBtn.classList.add('active');
      loadProjects();
      break;
    case 'tasks':
      tasksPage.classList.add('active');
      tasksBtn.classList.add('active');
      loadMyTasks();
      break;
  }
}

// ============ DASHBOARD ============
async function loadDashboard() {
  if (!authToken) return;

  try {
    const response = await fetch(`${API_URL}/dashboard`, {
      headers: { 'Authorization': `Bearer ${authToken}` }
    });

    const dashboard = await response.json();

    document.getElementById('totalProjects').textContent = dashboard.totalProjects;
    document.getElementById('totalTasks').textContent = dashboard.totalTasks;
    document.getElementById('todoCount').textContent = dashboard.tasksByStatus.todo;
    document.getElementById('inProgressCount').textContent = dashboard.tasksByStatus.inProgress;

    // Recent Projects
    const recentProjects = document.getElementById('recentProjects');
    if (dashboard.recentProjects.length === 0) {
      recentProjects.innerHTML = '<p class="empty-message">No projects yet</p>';
    } else {
      recentProjects.innerHTML = dashboard.recentProjects.map(p => `
        <div class="project-card" onclick="viewProjectDetail(${p.id})">
          <div class="project-header">
            <div class="project-name">${p.name}</div>
            <div class="project-status">${p.status}</div>
          </div>
          <p style="color: #6b7280; font-size: 0.9rem;">${p.description || 'No description'}</p>
          <div class="project-meta">
            <span>${p.members.length} members</span>
            <span>${p.tasks.length} tasks</span>
          </div>
        </div>
      `).join('');
    }

    // Recent Tasks
    const recentTasks = document.getElementById('recentTasks');
    if (dashboard.recentTasks.length === 0) {
      recentTasks.innerHTML = '<p class="empty-message">No tasks assigned</p>';
    } else {
      recentTasks.innerHTML = dashboard.recentTasks.map(t => `
        <div class="task-card" onclick="viewTaskDetail(${t.id})">
          <div class="task-header">
            <div class="task-title">${t.title}</div>
            <div class="task-priority ${t.priority}">${t.priority}</div>
          </div>
          <div class="task-status">${t.status.replace('_', ' ').toUpperCase()}</div>
          <div class="task-meta">
            <span>${t.createdByName}</span>
            <span>${t.dueDate ? new Date(t.dueDate).toLocaleDateString() : 'No due date'}</span>
          </div>
        </div>
      `).join('');
    }
  } catch (error) {
    console.error('Error loading dashboard:', error);
  }
}

// ============ PROJECTS ============
async function handleCreateProject(e) {
  e.preventDefault();
  const name = document.getElementById('projectName').value;
  const description = document.getElementById('projectDescription').value;
  const dueDate = document.getElementById('projectDueDate').value;

  try {
    const response = await fetch(`${API_URL}/projects`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`
      },
      body: JSON.stringify({ name, description, dueDate })
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.message);

    document.getElementById('createProjectModal').classList.remove('active');
    document.getElementById('createProjectForm').reset();
    loadProjects();
    showMessage('Project created!');
  } catch (error) {
    alert('Error: ' + error.message);
  }
}

async function loadProjects() {
  if (!authToken) return;

  try {
    const response = await fetch(`${API_URL}/projects`, {
      headers: { 'Authorization': `Bearer ${authToken}` }
    });

    const projects = await response.json();
    const projectsList = document.getElementById('projectsList');

    if (projects.length === 0) {
      projectsList.innerHTML = '<p class="empty-message">No projects yet. Create your first one!</p>';
      return;
    }

    projectsList.innerHTML = projects.map(p => `
      <div class="project-card" onclick="viewProjectDetail(${p.id})">
        <div class="project-header">
          <div class="project-name">${p.name}</div>
          <div class="project-status">${p.status}</div>
        </div>
        <p class="project-description">${p.description || 'No description'}</p>
        <div class="project-meta">
          <span>👥 ${p.members.length} members</span>
          <span>📋 ${p.tasks.length} tasks</span>
          <span>📅 ${p.dueDate ? new Date(p.dueDate).toLocaleDateString() : 'No due date'}</span>
        </div>
      </div>
    `).join('');
  } catch (error) {
    console.error('Error loading projects:', error);
  }
}

async function viewProjectDetail(projectId) {
  try {
    currentProjectId = projectId;
    const response = await fetch(`${API_URL}/projects/${projectId}`, {
      headers: { 'Authorization': `Bearer ${authToken}` }
    });

    const project = await response.json();

    // Get tasks
    const tasksResponse = await fetch(`${API_URL}/projects/${projectId}/tasks`, {
      headers: { 'Authorization': `Bearer ${authToken}` }
    });
    const projectTasks = await tasksResponse.json();

    const modal = document.getElementById('projectModal');
    const content = document.getElementById('projectDetail');

    content.innerHTML = `
      <div class="project-detail-header">
        <h2>${project.name}</h2>
        <p>${project.description}</p>
      </div>

      <div class="project-detail-meta">
        <div class="meta-item">
          <div class="meta-label">Owner</div>
          <div class="meta-value">${project.owner}</div>
        </div>
        <div class="meta-item">
          <div class="meta-label">Members</div>
          <div class="meta-value">${project.members.length}</div>
        </div>
        <div class="meta-item">
          <div class="meta-label">Tasks</div>
          <div class="meta-value">${projectTasks.length}</div>
        </div>
      </div>

      <div class="project-tasks">
        <h3>Tasks</h3>
        <button class="btn-primary" onclick="showCreateTaskModal(${projectId})" style="margin-bottom: 1rem;">+ New Task</button>
        ${projectTasks.length === 0 ? '<p class="empty-message">No tasks yet</p>' : 
          projectTasks.map(t => `
            <div class="task-card" onclick="viewTaskDetail(${t.id})">
              <div class="task-header">
                <div class="task-title">${t.title}</div>
                <div class="task-priority ${t.priority}">${t.priority}</div>
              </div>
              <div class="task-status">${t.status.replace('_', ' ').toUpperCase()}</div>
            </div>
          `).join('')
        }
      </div>
    `;

    modal.classList.add('active');
  } catch (error) {
    alert('Error: ' + error.message);
  }
}

// ============ TASKS ============
function showCreateTaskModal(projectId) {
  currentProjectId = projectId;
  document.getElementById('createTaskModal').classList.add('active');
}

async function handleCreateTask(e) {
  e.preventDefault();
  const title = document.getElementById('taskTitle').value;
  const description = document.getElementById('taskDescription').value;
  const priority = document.getElementById('taskPriority').value;
  const dueDate = document.getElementById('taskDueDate').value;

  try {
    const response = await fetch(`${API_URL}/projects/${currentProjectId}/tasks`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`
      },
      body: JSON.stringify({ title, description, priority, dueDate })
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.message);

    document.getElementById('createTaskModal').classList.remove('active');
    document.getElementById('createTaskForm').reset();
    viewProjectDetail(currentProjectId);
    showMessage('Task created!');
  } catch (error) {
    alert('Error: ' + error.message);
  }
}

async function loadMyTasks(statusFilter = 'all') {
  if (!authToken) return;

  try {
    const response = await fetch(`${API_URL}/projects`, {
      headers: { 'Authorization': `Bearer ${authToken}` }
    });

    const projects = await response.json();
    let allTasks = [];

    for (const project of projects) {
      const tasksResponse = await fetch(`${API_URL}/projects/${project.id}/tasks`, {
        headers: { 'Authorization': `Bearer ${authToken}` }
      });
      const projectTasks = await tasksResponse.json();
      allTasks = allTasks.concat(projectTasks);
    }

    // Filter assigned tasks
    let myTasks = allTasks.filter(t => t.assignedTo.includes(currentUserId));

    if (statusFilter !== 'all') {
      myTasks = myTasks.filter(t => t.status === statusFilter);
    }

    const tasksList = document.getElementById('myTasksList');

    if (myTasks.length === 0) {
      tasksList.innerHTML = '<p class="empty-message">No tasks assigned</p>';
      return;
    }

    tasksList.innerHTML = myTasks.map(t => `
      <div class="task-card" onclick="viewTaskDetail(${t.id})">
        <div class="task-header">
          <div class="task-title">${t.title}</div>
          <div class="task-priority ${t.priority}">${t.priority}</div>
        </div>
        <div class="task-status">${t.status.replace('_', ' ').toUpperCase()}</div>
        <div class="task-meta">
          <span>${t.createdByName}</span>
          <span>${t.dueDate ? new Date(t.dueDate).toLocaleDateString() : 'No due date'}</span>
        </div>
      </div>
    `).join('');
  } catch (error) {
    console.error('Error loading tasks:', error);
  }
}

async function viewTaskDetail(taskId) {
  try {
    // Get all projects to find the task
    const projectsResponse = await fetch(`${API_URL}/projects`, {
      headers: { 'Authorization': `Bearer ${authToken}` }
    });
    const projects = await projectsResponse.json();

    let task = null;
    for (const project of projects) {
      const tasksResponse = await fetch(`${API_URL}/projects/${project.id}/tasks`, {
        headers: { 'Authorization': `Bearer ${authToken}` }
      });
      const tasks = await tasksResponse.json();
      task = tasks.find(t => t.id === taskId);
      if (task) break;
    }

    if (!task) {
      alert('Task not found');
      return;
    }

    // Get comments
    const commentsResponse = await fetch(`${API_URL}/tasks/${taskId}/comments`);
    const taskComments = await commentsResponse.json();

    const modal = document.getElementById('taskModal');
    const content = document.getElementById('taskDetail');

    const statusOptions = ['todo', 'in_progress', 'completed'];
    const priorityOptions = ['low', 'medium', 'high'];

    content.innerHTML = `
      <div class="task-detail-header">
        <h2>${task.title}</h2>
        <p>${task.description}</p>
      </div>

      <div class="task-detail-info">
        <div class="info-field">
          <div class="info-label">Status</div>
          <div class="info-value">${task.status.replace('_', ' ').toUpperCase()}</div>
        </div>
        <div class="info-field">
          <div class="info-label">Priority</div>
          <div class="info-value" style="text-transform: uppercase;">${task.priority}</div>
        </div>
        <div class="info-field">
          <div class="info-label">Due Date</div>
          <div class="info-value">${task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No due date'}</div>
        </div>
        <div class="info-field">
          <div class="info-label">Created By</div>
          <div class="info-value">${task.createdByName}</div>
        </div>
      </div>

      <div class="comments-section">
        <h3>Comments (${taskComments.length})</h3>
        <div class="comment-form">
          <input type="text" id="commentInput" placeholder="Add a comment..." />
          <button onclick="addComment(${taskId})">Post</button>
        </div>
        <div class="comments-list">
          ${taskComments.length === 0 ? '<p class="empty-message">No comments yet</p>' :
            taskComments.map(c => `
              <div class="comment-item">
                <div class="comment-author">${c.username}</div>
                <div class="comment-content">${c.content}</div>
                <div class="comment-time">${new Date(c.createdAt).toLocaleDateString()}</div>
              </div>
            `).join('')
          }
        </div>
      </div>
    `;

    modal.classList.add('active');
  } catch (error) {
    alert('Error: ' + error.message);
  }
}

async function addComment(taskId) {
  const content = document.getElementById('commentInput').value.trim();

  if (!content) {
    alert('Please enter a comment');
    return;
  }

  try {
    const response = await fetch(`${API_URL}/tasks/${taskId}/comments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`
      },
      body: JSON.stringify({ content })
    });

    if (!response.ok) throw new Error('Failed to add comment');

    document.getElementById('commentInput').value = '';
    viewTaskDetail(taskId);
    showMessage('Comment added!');
  } catch (error) {
    alert('Error: ' + error.message);
  }
}

// ============ UTILITIES ============
function showMessage(message) {
  const msg = document.createElement('div');
  msg.textContent = message;
  msg.style.cssText = `
    position: fixed;
    top: 80px;
    right: 20px;
    background-color: #10b981;
    color: white;
    padding: 1rem 1.5rem;
    border-radius: 8px;
    z-index: 999;
    animation: slideIn 0.3s ease;
  `;
  document.body.appendChild(msg);
  setTimeout(() => msg.remove(), 3000);
}

const style = document.createElement('style');
style.textContent = `
  @keyframes slideIn {
    from {
      transform: translateX(400px);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }
`;
document.head.appendChild(style);
