# CourseDesk — Assignment & Review Dashboard

A responsive academic assignment management dashboard built with **React.js, Vite, and Tailwind CSS**. CourseDesk provides separate workflows for Students and Professors to manage courses, assignments, submissions, and group activities.

This project was developed as part of the **Joineazy Frontend Intern Assignment — Round 2**.

**Developer:** Krishna Raut

## 🔗 Project Links

## Live Demo

- **Live Application:** https://course-desk-chi.vercel.app/
- **GitHub Repository:** https://github.com/Krishna-007-ninja/CourseDesk
- **Demo Video:** https://drive.google.com/file/d/1enPxcVU7YNTfIsk9szXKkAFBvUqFvtDk/view?usp=sharing

##  Features

### 1. Authentication & Role Management

- Login and registration interfaces with input validation.
- Separate Student and Professor role selection.
- Client-side mock authentication with simulated JWT-style tokens.
- Session validation and protected routes.
- Automatic session expiration after 24 hours.
- Logout clears the active session.
- Professor and Student dashboards are separated by role.

### 2. Professor Dashboard

- View and manage courses.
- Create courses and manage course-related assignments.
- Create, edit, view, and delete assignments.
- Add assignment title, description, deadline date and time, and OneDrive link.
- Select Individual or Group submission type.
- Track submitted and pending assignments.
- View submission progress and assignment status.
- Open assignment-level submission details.
- Monitor student participation and submission activity.

### 3. Student Dashboard

- View enrolled courses.
- Open course-specific assignment pages.
- View assignment instructions, deadlines, submission type, and OneDrive links.
- Acknowledge individual assignment submissions through a two-step confirmation process.
- View submission status and acknowledgement timestamps.
- Track assignment progress and pending work.

### 4. Group Management & Group Submissions

- Create a group within a course.
- Join an existing group.
- Group creator automatically becomes the group leader.
- View group members and identify the group leader.
- Group submission acknowledgement is restricted to the group leader.
- Other group members can see who acknowledged the submission and when.
- Students without a group receive the following message:

  "You are not part of any group. Create or join one to submit this assignment."

### 5. Additional UI/UX Features

- Responsive layouts for desktop, tablet, and mobile screens.
- Assignment status indicators and progress bars.
- Overdue assignment highlighting.
- Search, filtering, and sorting functionality.
- Toast notifications and confirmation dialogs.
- Dark mode.
- Loading, empty, and error states.
- Keyboard-accessible modal interactions.
- Local storage synchronization and corrupted-data handling.

##  Technology Stack


| Technology | Purpose |
|---|---|
| React.js | Frontend UI development |
| Vite | Development server and build tool |
| Tailwind CSS | Styling and responsive layouts |
| React Router | Client-side routing |
| Lucide React | Icons |
| JavaScript | Application logic |
| Browser LocalStorage | Demo data and session persistence |
| Vercel | Deployment |

**Note:** CourseDesk is a frontend demonstration project. It uses seeded mock data and browser LocalStorage instead of a production backend or external database.

##  Demo Login Credentials

All seeded demo accounts use the same password:

**Password:** `password123`

### Professor Accounts

| Name | Email | Role |
|---|---|---|
| Dr. Sarah Wilson | sarah@coursedesk.demo | Professor |
| Prof. Michael Chen | michael@coursedesk.demo | Professor |

### Student Accounts

| Name | Email | Role |
|---|---|---|
| Alex Johnson | alex@coursedesk.demo | Student |
| Emma Davis | emma@coursedesk.demo | Student |
| Noah Williams | noah@coursedesk.demo | Student |
| Olivia Brown | olivia@coursedesk.demo | Student |
| Ethan Miller | ethan@coursedesk.demo | Student |

## ⚙️ Getting Started

### Prerequisites

- Node.js
- npm
- Git

### Installation

Clone the repository:

```bash
git clone https://github.com/Krishna-007-ninja/CourseDesk.git
```

Navigate to the frontend directory:

```bash
cd CourseDesk/frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the local URL shown in the terminal.

### Production Build

To generate the production build:

```bash
npm run build
```

To preview the production build locally:

```bash
npm run preview
```

## 📁 Project Structure

```text
CourseDesk/
│
├── frontend/
│   ├── public/
│   │
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/
│   │   │   ├── courses/
│   │   │   ├── groups/
│   │   │   └── ...
│   │   │
│   │   ├── context/
│   │   ├── data/
│   │   ├── pages/
│   │   │   ├── admin/
│   │   │   └── student/
│   │   │
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   │
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   ├── vite.config.js
│   └── vercel.json
│
├── .gitignore
└── README.md
```

##  Application Architecture

CourseDesk follows a component-based React architecture.

- **Components:** Reusable UI elements, course cards, forms, modals, and group panels.
- **Pages:** Separate dashboard and assignment pages for Students and Professors.
- **Context:** Shared application state and data management.
- **Data:** Seeded demo users, courses, groups, and assignments.
- **Utilities:** Authentication, validation, date handling, calculations, and local storage operations.

##  Data Management & Authentication

The application uses browser LocalStorage to maintain demo application data and session information.

The authentication flow includes:

- Password matching using a deterministic client-side hash.
- Simulated JWT-style token creation and validation.
- Role normalization for Professor and Student access.
- Token expiration and protected route checks.

**Security limitation:** This authentication implementation is intended only for frontend demonstration. It does not provide real server-side authentication, secure JWT signing, or production-grade password security.

##  Deployment

The application is deployed using Vercel.

The project uses the `frontend` directory as its deployment root directory. Vite generates the production build inside the `frontend/dist` directory.

## Screenshots

### Login Page
![Login Page](frontend/public/screenshots/login.png)

### Registration Page
![Login Page](frontend/public/screenshots/registration.png)

### Professor Dashboard
![Professor Dashboard](frontend/public/screenshots/professor-dashboard.png)

### Student Dashboard
![Student Dashboard](frontend/public/screenshots/student-dashboard.png)

### Assignment Management
![Assignment Management](frontend/public/screenshots/assignment-edit.png)

### My Assignment
![Group Submission](frontend/public/screenshots/my-assignment.png)

**Demo Video:** 
The project demonstration video covers both Student and Professor workflows, including assignment management, individual submission, group creation, and group submission.

Video Link: https://drive.google.com/file/d/1enPxcVU7YNTfIsk9szXKkAFBvUqFvtDk/view?usp=sharing

##  Project Objective

The objective of CourseDesk is to demonstrate how a role-based academic dashboard can simplify assignment distribution, submission tracking, and group collaboration through a responsive and interactive frontend interface.

---

**Developed by Krishna Raut**
GitHub: https://github.com/Krishna-007-ninja
