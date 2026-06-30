# CodeAlpha Project Management Tool - Task 3

## 🎯 Project Overview

This is a complete, full-stack project management tool built for **CodeAlpha Internship Task 3**. It's a Trello-like collaborative platform for teams to manage projects, tasks, and communicate effectively.

## ✨ Features Implemented

### ✅ Project Management
- **Create Projects** - Start new projects with description and due dates
- **Update Projects** - Edit project details
- **Delete Projects** - Remove projects (owner only)
- **Project Status** - Track active/completed projects
- **Project Dashboard** - Overview of all projects

### ✅ Team Collaboration
- **Add Team Members** - Invite users to projects
- **View Members** - See all project members
- **Member List** - Display who's on each team
- **Ownership Control** - Owner-only admin features

### ✅ Task Management
- **Create Tasks** - Add tasks to projects
- **Update Tasks** - Edit task details
- **Delete Tasks** - Remove tasks
- **Task Status** - Todo, In Progress, Completed
- **Priority Levels** - Low, Medium, High priority
- **Due Dates** - Set deadlines for tasks
- **Task Assignment** - Assign tasks to team members

### ✅ Communication & Collaboration
- **Comments on Tasks** - Add discussion to tasks
- **Delete Comments** - Remove your own comments
- **Task Discussions** - Collaborate on task details
- **Comment Thread** - Keep track of conversations

### ✅ Dashboard
- **Statistics** - Total projects, tasks, status breakdown
- **Recent Activity** - See recent projects and tasks
- **Quick Stats** - Todo, In Progress, Completed counts
- **Task Overview** - See tasks at a glance

### ✅ Notifications
- **Project Added** - Get notified when added to project
- **Task Assignment** - Know when tasks are assigned
- **Comment Alerts** - See when people comment
- **Notification Feed** - View all notifications

### ✅ Frontend
- **Responsive Design** - Mobile, tablet, desktop
- **Dashboard Page** - Statistics and overview
- **Projects Page** - Grid view of all projects
- **Tasks Page** - List of assigned tasks with filtering
- **Project Detail** - View project info and tasks
- **Task Detail** - Full task view with comments
- **Modal System** - Clean modal-based UI
- **Filter System** - Filter tasks by status

### ✅ Backend
- **Express.js Server** - REST API with 20+ endpoints
- **JWT Authentication** - Secure token-based auth
- **In-Memory Database** - Fast data storage
- **RESTful Endpoints** - Clean API structure
- **CORS Support** - Cross-origin requests

## 🛠️ Tech Stack

### Frontend
- **HTML5** - Semantic markup
- **CSS3** - Responsive design, modern styling
- **Vanilla JavaScript** - No frameworks

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **JWT** - Authentication
- **Bcryptjs** - Password hashing
- **CORS** - Cross-origin support

## 📁 Project Structure

```
CodeAlpha_ProjectManagementTool/
├── server.js                 # Express backend
├── package.json              # Dependencies
├── .env                       # Environment variables
├── README.md                  # This file
└── public/
    ├── index.html             # Main HTML
    ├── style.css              # Styling
    └── script.js              # JavaScript
```

## 🚀 Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- npm

### Steps

1. **Navigate to project**
```bash
cd CodeAlpha_ProjectManagementTool
```

2. **Install dependencies**
```bash
npm install
```

3. **Start server**
```bash
npm start
```

Server runs on `http://localhost:5002`

4. **Open in browser**
```
http://localhost:5002
```

## 📖 Usage Guide

### 1. Create Account
- Click "Login/Register"
- Switch to "Register" tab
- Fill in username, email, password
- Click "Register"

### 2. View Dashboard
- See overview of your projects and tasks
- View statistics (projects, tasks, status)
- See recent activity

### 3. Create Project
- Click "Projects"
- Click "+ New Project"
- Enter project name, description, due date
- Click "Create Project"

### 4. Add Team Members
- Open a project
- Invite other users to the project
- They get notifications

### 5. Create Tasks
- Open a project
- Click "+ New Task"
- Enter task details (title, description, priority, due date)
- Click "Create Task"

### 6. Assign Tasks
- Open task details
- Assign to team members
- Notification sent to assignee

### 7. Add Comments
- Open task details
- Type in comment field
- Click "Post" to comment
- Collaborators get notified

### 8. Filter Tasks
- Go to "My Tasks"
- Click filter buttons (All, To Do, In Progress, Completed)
- See filtered tasks

## 📡 API Endpoints (20+)

### Authentication (2)
- `POST /api/auth/register` - Register user
- `POST /api/auth/login` - Login user

### Projects (5)
- `POST /api/projects` - Create project
- `GET /api/projects` - Get user's projects
- `GET /api/projects/:projectId` - Get project details
- `PUT /api/projects/:projectId` - Update project
- `DELETE /api/projects/:projectId` - Delete project

### Team Members (2)
- `POST /api/projects/:projectId/members` - Add member
- `GET /api/projects/:projectId/members` - Get members

### Tasks (4)
- `POST /api/projects/:projectId/tasks` - Create task
- `GET /api/projects/:projectId/tasks` - Get project tasks
- `PUT /api/tasks/:taskId` - Update task
- `DELETE /api/tasks/:taskId` - Delete task

### Task Assignment (2)
- `POST /api/tasks/:taskId/assign` - Assign task
- `POST /api/tasks/:taskId/unassign` - Unassign task

### Comments (3)
- `POST /api/tasks/:taskId/comments` - Add comment
- `GET /api/tasks/:taskId/comments` - Get comments
- `DELETE /api/comments/:commentId` - Delete comment

### Dashboard & Notifications (2)
- `GET /api/dashboard` - Get dashboard stats
- `GET /api/notifications` - Get notifications

---

## 🎨 Key Features in Detail

### Project Creation
- Name, description, optional due date
- Automatic member (creator)
- Status tracking
- Easy editing

### Task Management
- Priority levels: Low, Medium, High
- Status: Todo, In Progress, Completed
- Assign to team members
- Add due dates
- Full description

### Team Collaboration
- Add members to projects
- Assign tasks to team
- Comment on tasks
- Notifications for actions
- Real-time updates

### Dashboard Analytics
- Total projects count
- Assigned tasks count
- Task status breakdown
- Recent projects list
- Recent tasks list

## 🔐 Security

✅ **Password Hashing** - Bcryptjs with salt
✅ **JWT Tokens** - 24-hour expiry
✅ **Protected Routes** - Token verification
✅ **CORS Enabled** - Safe cross-origin
✅ **Input Validation** - Required fields
✅ **Authorization** - Owner-only operations

## 📊 Database Schema

### Users
```javascript
{
  id, username, email, password (hashed),
  avatar, createdAt
}
```

### Projects
```javascript
{
  id, name, description, dueDate,
  ownerId, owner, members: [userId],
  tasks: [taskId], status,
  createdAt, updatedAt
}
```

### Tasks
```javascript
{
  id, projectId, title, description,
  priority, status, dueDate,
  createdBy, createdByName,
  assignedTo: [userId],
  comments: [commentId],
  createdAt, updatedAt
}
```

### Comments
```javascript
{
  id, taskId, userId, username, avatar,
  content, createdAt
}
```

### Notifications
```javascript
{
  id, userId, type,
  from, message,
  projectId, taskId,
  createdAt
}
```

## 🧪 Testing

### Test Accounts
Create your own or use:
- Email: test@example.com
- Password: password123

### Test Flow
1. Register two accounts
2. Create project with Account 1
3. Add Account 2 as member
4. Create task and assign to Account 2
5. Account 2 adds comment
6. Check notifications

## 📱 Responsive Design

✅ **Desktop** - Full layout with all features
✅ **Tablet** - Optimized grid layout
✅ **Mobile** - Single column, touch-friendly

## 🚀 Deployment Ready

Application is ready for deployment:
- ✅ Environment configured
- ✅ Error handling
- ✅ Security best practices
- ✅ Responsive design
- ✅ Documentation complete

Can deploy on:
- Heroku
- Railway.app
- DigitalOcean
- AWS
- Google Cloud

## 📝 File Overview

### server.js (~500 lines)
- Express.js setup
- 20+ API routes
- Project management
- Task handling
- Comment system
- Notifications
- Dashboard stats

### public/index.html (~290 lines)
- Dashboard page
- Projects page
- Tasks page
- Modals for creating/viewing
- Filter system
- Team management UI

### public/style.css (~400 lines)
- Responsive grid
- Card designs
- Modal styling
- Form styling
- Dashboard layout
- Mobile optimization

### public/script.js (~650 lines)
- API communication
- Authentication
- Project management
- Task operations
- Comments handling
- Dashboard loading
- Notifications

## 🎓 Learning Outcomes

This project teaches:
- Full-stack project management development
- Team collaboration features
- Task tracking systems
- Real-time notifications
- Dashboard development
- CRUD operations
- REST API design
- Responsive UI design
- Database relationships

## 📈 Project Stats

| Metric | Value |
|--------|-------|
| Backend Code | ~500 lines |
| Frontend JS | ~650 lines |
| CSS Styling | ~400 lines |
| API Endpoints | 20+ |
| Features | 18+ |
| Database Collections | 5 |
| Notification Types | 3 |

## 🐛 Troubleshooting

### Server won't start
- Node.js installed? Check: `node --version`
- Port 5002 available?
- Run: `npm install`

### CORS errors
- Server running on port 5002?
- Check API_URL in script.js

### Can't create project
- Logged in?
- Check browser console for errors

## ✅ Requirements Met

From CodeAlpha PDF:
✅ Create group projects
✅ Assign tasks
✅ Comment within tasks
✅ Full stack with auth
✅ Project boards
✅ Task cards
✅ Frontend: HTML, CSS, JavaScript
✅ Backend: Express.js (Node.js)

## 📞 Support

- Website: www.codealpha.tech
- Email: services@codealpha.tech
- WhatsApp: +91 9336576683

---

**Built with ❤️ for CodeAlpha Internship - Task 3**
