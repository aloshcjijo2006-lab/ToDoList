# Minimalist Full-Stack To-Do Application

A clean, modern, and minimalist daily task management application built with **Django REST Framework** on the backend and **React + Plain Vanilla CSS** on the frontend.

Designed with an aesthetic typography hierarchy, restrained slate/charcoal color palette, fluid micro-interactions, optimistic UI updates, and strict user-isolated task ownership.

---

## 🌟 Features

- **User Authentication**:
  - User Registration with password matching & minimum length validation.
  - Token-based Login & Logout.
  - Persistent user session in `localStorage` with automatic profile verification.
  - Unauthenticated access prevention and redirection.
- **Task Management**:
  - Add tasks via Enter key or `+` button.
  - Real-time categorization into **TODAY** (active tasks) and **COMPLETED** sections.
  - Smooth toggle transitions (active tasks move to completed with strike-through animation, and vice-versa).
  - Inline task title editing (double-click task title or click the edit icon, press Enter to save or Escape to cancel).
  - Delete tasks with hover action feedback.
  - Active task counters & remaining task badges.
  - Elegant empty states when all tasks are done.
- **Optimistic UI**:
  - Instant UI updates for toggling completion, creating, editing, and deleting tasks.
  - Automatic rollback and user-friendly toast alerts if any API operation fails.
- **Multi-Tenant Security & Isolation**:
  - Each task strictly belongs to the authenticated user (`owner`).
  - Users can never access, edit, or delete another user's tasks.
  - Backend enforces `request.user` as owner and ignores spoofed user IDs.
- **Responsive & Minimalist UI**:
  - Pure Vanilla CSS design tokens (no Tailwind or bloated CSS frameworks).
  - Centered clean layout on desktop (max-width 720px) and full fluid width on mobile and tablet.

---

## 🛠 Technology Stack

- **Backend**: Python 3.12, Django 5+, Django REST Framework, `django-cors-headers`
- **Frontend**: React 18, Vite 5, Vanilla CSS
- **Database**: SQLite3 (development)
- **Authentication**: Django Token Authentication (`rest_framework.authentication.TokenAuthentication`)

---

## 📁 Project Structure

```
To Do list/
├── Backend/
│   ├── venv/                       # Python Virtual Environment
│   ├── manage.py                   # Django CLI entrypoint
│   ├── requirements.txt            # Python dependencies
│   ├── db.sqlite3                  # SQLite Database
│   ├── config/                     # Django Project Configuration
│   │   ├── __init__.py
│   │   ├── settings.py             # Settings, CORS, DRF configuration
│   │   ├── urls.py                 # Root URL configuration
│   │   ├── wsgi.py
│   │   └── asgi.py
│   ├── authentication/             # Auth app
│   │   ├── serializers.py          # User & Auth serializers
│   │   ├── views.py                # Register, Login, Logout, User views
│   │   └── urls.py                 # /api/auth/ routes
│   └── tasks/                      # Tasks app
│       ├── models.py               # Task model with owner ForeignKey
│       ├── serializers.py          # Task serializer with title validation
│       ├── permissions.py          # IsOwner object permission
│       ├── views.py                # TaskViewSet with owner filter
│       ├── urls.py                 # /api/tasks/ routes
│       └── tests.py                # 13 comprehensive unit tests
│
├── FrontEnd/
│   ├── index.html                  # HTML template with Google Fonts
│   ├── package.json                # React & Vite dependencies and scripts
│   ├── vite.config.js              # Vite configuration
│   └── src/
│       ├── main.jsx                # React root entrypoint
│       ├── App.jsx                 # App layout & auth router
│       ├── context/
│       │   └── AuthContext.jsx     # Global authentication provider
│       ├── services/
│       │   └── api.js              # DRF API client & token interceptor
│       ├── components/
│       │   ├── Navbar.jsx          # Top brand bar, username & logout
│       │   ├── TaskInput.jsx       # Input field & add button
│       │   ├── TaskItem.jsx        # Task row with checkbox, inline edit, delete
│       │   ├── TaskList.jsx        # Today & Completed grouped lists
│       │   └── Toast.jsx           # Floating toast alerts
│       ├── pages/
│       │   ├── Login.jsx           # Minimalist login card
│       │   ├── Register.jsx        # User registration page
│       │   └── Dashboard.jsx       # Main task dashboard
│       └── styles/
│           ├── index.css           # Global design system tokens & resets
│           ├── auth.css            # Auth pages styling
│           ├── dashboard.css       # Header greeting & layout styles
│           ├── task.css            # Task input & task items styling
│           └── toast.css           # Toast alert styles
│
└── README.md
```

---

## 🚀 Getting Started

### 1. Backend Setup (Django)

Open a terminal and navigate to the `Backend` directory:

```bash
cd Backend
```

#### Activate the Virtual Environment:
- **Windows (PowerShell)**:
  ```powershell
  .\venv\Scripts\Activate.ps1
  ```
- **Windows (Command Prompt)**:
  ```cmd
  venv\Scripts\activate.bat
  ```
- **macOS / Linux**:
  ```bash
  source venv/bin/activate
  ```

#### Install Dependencies:
```bash
pip install -r requirements.txt
```

#### Run Database Migrations:
```bash
python manage.py makemigrations
python manage.py migrate
```

#### Create a Django Superuser (Optional):
```bash
python manage.py createsuperuser
```

#### Run Django Automated Tests:
```bash
python manage.py test
```

#### Start the Django Backend Server:
```bash
python manage.py runserver
```
*Backend will be running at `http://127.0.0.1:8000/`.*

---

### 2. Frontend Setup (React)

Open a second terminal and navigate to the `FrontEnd` directory:

```bash
cd FrontEnd
```

#### Install Dependencies:
```bash
npm install
```

#### Start the React Frontend Dev Server:
You can start the frontend using either command:
```bash
npm run runserver
```
or
```bash
npm run dev
```
*Frontend will be running at `http://localhost:5173/`.*

---

## 🔌 REST API Documentation

Base URL: `http://127.0.0.1:8000/api`

### Authentication Endpoints

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `POST` | `/auth/register/` | Register new user (`username`, `password`, `password_confirm`, `email`) | No |
| `POST` | `/auth/login/` | Sign in (`username`, `password`) | No |
| `POST` | `/auth/logout/` | Invalidate current user's token | Yes (`Token <key>`) |
| `GET` | `/auth/user/` | Get current user profile | Yes (`Token <key>`) |

### Task Endpoints

All task endpoints require `Authorization: Token <token_key>` header.

| Method | Endpoint | Description | Status Code |
| :--- | :--- | :--- | :--- |
| `GET` | `/tasks/` | List all tasks belonging to authenticated user | `200 OK` |
| `POST` | `/tasks/` | Create a new task (`title`). Owner is set automatically. | `201 Created` |
| `GET` | `/tasks/<id>/` | Retrieve specific task (only if owned by requester) | `200 OK` / `404` |
| `PATCH` | `/tasks/<id>/` | Update task (`is_completed`, `title`). | `200 OK` / `404` |
| `PUT` | `/tasks/<id>/` | Full update of task | `200 OK` / `404` |
| `DELETE` | `/tasks/<id>/` | Delete task | `204 No Content` / `404` |
