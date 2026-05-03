# Team Task Manager (MERN)

A full-stack team task management application built with **MongoDB, Express, React, Node.js**.
Multiple users can sign up, create projects, invite members, assign tasks with priorities and due dates, and track progress on a dashboard.

## Features

- JWT authentication (Signup / Login)
- Projects with Admin / Member roles
- Add / remove project members (Admin only)
- Member invite system — Admin sends invite link via email; member sets their own password and joins
- Tasks: title, description, due date, priority, status, assignee
- Manual assignee name input for external assignees
- Role-based access:
  - **Admin**: full task & member management
  - **Member**: view project, update status of own assigned tasks
- Dashboard: total tasks, by status, per user, overdue counts
- REST API with validation & error handling

## Tech Stack

- **Frontend**: React 18 + Vite + React Router + Axios
- **Backend**: Node.js + Express + Mongoose
- **Database**: MongoDB
- **Auth**: JWT + bcryptjs
- **Email**: Nodemailer (Gmail)

---

## Project Structure

```
ttm/
├── client/
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   │   ├── client.js
│   │   │   └── project.js
│   │   ├── components/
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── ProjectDetail.jsx
│   │   │   ├── Projects.jsx
│   │   │   ├── Signup.jsx
│   │   │   └── AcceptInvite.jsx
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── .env
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── server/
│   ├── controllers/
│   ├── middleware/
│   │   └── auth.js
│   ├── models/
│   │   ├── Project.js
│   │   ├── Task.js
│   │   ├── User.js
│   │   └── Invite.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── dashboard.js
│   │   ├── projects.js
│   │   ├── tasks.js
│   │   ├── users.js
│   │   └── invite.js
│   ├── utils/
│   │   └── sendEmail.js
│   ├── .env
│   ├── index.js
│   └── package.json
├── .gitignore
├── package.json
└── README.md
```

---

## Local Setup

### Prerequisites
- Node.js 18+
- MongoDB running locally or a free MongoDB Atlas cluster

### 1. Install dependencies
```bash
npm run install-all
```

### 2. Configure environment

Edit `server/.env`:
```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/team_task_manager
JWT_SECRET=any_long_random_string
CLIENT_URL=http://localhost:5173
EMAIL_USER=your_gmail@gmail.com
EMAIL_PASS=your_gmail_app_password
```

Edit `client/.env`:
```
VITE_API_URL=http://localhost:5000
```

> For `EMAIL_PASS`, use a Gmail App Password (not your regular password).
> Go to Google Account → Security → 2-Step Verification → App Passwords.

### 3. Run in development
```bash
npm run dev
```
- Backend: http://localhost:5000
- Frontend: http://localhost:5173

### 4. Build for production
```bash
npm run build
npm start
```
Single Express server serves the React build at http://localhost:5000.

---

## Deployment on Railway

### Steps

1. Push this repo to GitHub.
2. Go to [railway.app](https://railway.app) → **New Project → Deploy from GitHub**.
3. Add a **MongoDB plugin**: *New → Database → MongoDB*. Copy the `MONGO_URL` connection string from the plugin's Variables tab.
4. In your service → **Variables**, add:
   ```
   MONGO_URI=<paste mongodb connection string>
   JWT_SECRET=<long random string>
   CLIENT_URL=https://your-app-name.railway.app
   NODE_ENV=production
   EMAIL_USER=your_gmail@gmail.com
   EMAIL_PASS=your_gmail_app_password
   ```
   Railway auto-injects `PORT`.
5. Set **Build Command**: `npm run build`
6. Set **Start Command**: `npm start`
7. In **Settings → Networking**, click **Generate Domain**. Open the URL — done.

---

## Member Invite Flow

1. Admin opens a project → types member Name + Email → clicks **Send Invite**
2. Member receives an email with a unique invite link (valid 48 hours)
3. Member clicks the link → lands on `/accept-invite` page
4. Member sets their own password → clicks **Activate Account & Join**
5. Member is automatically logged in and redirected to the dashboard

---

## API Reference

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/signup` | – | Create account |
| POST | `/api/auth/login` | – | Login |
| GET | `/api/projects` | ✓ | List my projects |
| POST | `/api/projects` | ✓ | Create project |
| GET | `/api/projects/:id` | ✓ | Project detail |
| POST | `/api/projects/:id/members` | Admin | Add member by email |
| DELETE | `/api/projects/:id/members/:userId` | Admin | Remove member |
| DELETE | `/api/projects/:id` | Admin | Delete project |
| GET | `/api/tasks/project/:projectId` | ✓ | List tasks |
| POST | `/api/tasks` | Admin | Create task |
| PATCH | `/api/tasks/:id` | Admin / assignee | Update task |
| DELETE | `/api/tasks/:id` | Admin | Delete task |
| GET | `/api/dashboard` | ✓ | Dashboard stats |
| POST | `/api/invites` | Admin | Send invite email |
| GET | `/api/invites/validate/:token` | – | Validate invite token |
| POST | `/api/invites/accept/:token` | – | Accept invite & set password |
