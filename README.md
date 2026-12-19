# CourseDesk — Assignment & Review Dashboard

CourseDesk is a responsive, client-side academic assignment management dashboard built with **React.js**, **Vite**, and **Tailwind CSS**. It supports role-based workflows for both **Students** and **Administrators (Professors)** using structured JSON mock data and browser `localStorage` for persistence—requiring no backend or external database.

> Built for **Joineazy** — Frontend Intern Task 1  
> Developer: **Krishna Raut**

---

## Live Deployment

- **Deployment URL:** _Add your deployed Vercel or Netlify link here after publishing._
- Both [`vercel.json`](./vercel.json) and [`public/_redirects`](./public/_redirects) are included so direct navigation and browser refreshes on nested routes work out of the box.

---

## Key Features

### Authentication & Role Isolation
- Clean mock login screen with role tabs (**Administrators** and **Students**) and one-click seeded account selection.
- Session persists across page refreshes via `localStorage` (`coursedesk_session`).
- Role-protected routing ensures students cannot access admin routes and admins cannot access student routes.
- Administrator isolation ensures professors only see, manage, and aggregate statistics for assignments they created.

### Student Dashboard
- Dynamic summary cards: **Total Assignments**, **Submitted**, **Pending**, and **Overdue**.
- Live overall completion progress bar (`Submitted / Total × 100`).
- Priority assignment list highlighting overdue and soonest-due coursework.
- **My Assignments** view with:
  - Search by assignment title
  - Filter by status (`All`, `Pending`, `Submitted`, `Overdue`)
  - Sort by due date (`Soonest first` / `Latest first`)
  - Visual overdue highlighting
- Assignment details modal with full instructions, professor name, deadline, external Google Drive link (`target="_blank" rel="noopener noreferrer"`), and submission timestamp receipt.
- **Two-step submission confirmation**:
  1. Click **"Yes, I have submitted"**
  2. Confirm inside the modal (**"Confirm Submission"** / **"Cancel"**)
- Submitted assignments remain marked as **Submitted** even after their due date passes, and their submission button becomes disabled.

### Admin (Professor) Dashboard
- Dynamic statistics scoped strictly to the logged-in professor's assignments: **Assignments Created**, **Total Students**, **Total Submissions**, and **Pending Submissions**.
- Overall class completion progress bar plus clickable per-assignment completion cards.
- Full **CRUD** workflow:
  - **Create Assignment** with inline validation (required title/description/due date, no past due date for new assignments, valid `http://`/`https://` URL, at least one student assigned).
  - **Student Allocation** options: **All Students** or **Selected Students** via checkboxes.
  - **Edit Assignment**: Preserves submission statuses for students who remain assigned, initializes newly added students as `Pending`, and removes unassigned students.
  - **Delete Assignment**: Requires confirmation dialog clearly explaining that student dashboards are updated.
- **Submission Tracking** modal displaying class completion percentage and individual student status table (`Name`, `Email`, `Status`, `Submission Date`).
- **Students** directory scoped to the logged-in admin's assignments with search and per-student assignment breakdown modal.

### Additional Polish
- Light / **Dark mode** toggle persisted in `localStorage`.
- Cross-tab synchronization via the browser `storage` event (changes made in a Student tab update an Admin tab automatically).
- Graceful handling for missing/corrupted `localStorage` data with dismissible notices and a **Reset Demo Data** action on the Profile page.
- Responsive desktop sidebar + collapsible mobile navigation drawer and card-stacked mobile tables.
- Keyboard accessible modals (`Escape` to close) and clear empty states.

---

## Technology Stack

| Technology | Purpose |
| --- | --- |
| React 18 | Component-based frontend UI |
| Vite 6 | Development server and production build tooling |
| Tailwind CSS 4 | Utility-first styling, responsive layouts, and dark mode |
| React Router 6 | Client-side navigation and role-protected routes |
| Lucide React | Consistent interface iconography |
| LocalStorage + JSON | Persistent client-side storage and initial seeded data |

---

## Getting Started

### Prerequisites
- Node.js `18+` and npm

### Installation
```bash
cd coursedesk
npm install
```

### Development Commands
```bash
# Start local development server
npm run dev

# Build optimized production bundle
npm run build

# Preview the production build locally
npm run preview
```

---

## Mock Login Credentials

No password is required. Select any account from the login screen:

### Administrators
| Name | Email | Role |
| --- | --- | --- |
| Dr. Sarah Wilson | `sarah@coursedesk.demo` | Admin |
| Prof. Michael Chen | `michael@coursedesk.demo` | Admin |

### Students
| Name | Email | Role |
| --- | --- | --- |
| Alex Johnson | `alex@coursedesk.demo` | Student |
| Emma Davis | `emma@coursedesk.demo` | Student |
| Noah Williams | `noah@coursedesk.demo` | Student |
| Olivia Brown | `olivia@coursedesk.demo` | Student |
| Ethan Miller | `ethan@coursedesk.demo` | Student |

---

## Project Folder Structure

```text
coursedesk/
├── public/
│   └── _redirects                # Netlify SPA fallback
├── src/
│   ├── components/
│   │   ├── assignments/
│   │   │   ├── AssignmentCard.jsx
│   │   │   ├── AssignmentDetailsModal.jsx
│   │   │   ├── AssignmentForm.jsx
│   │   │   ├── AssignmentTable.jsx
│   │   │   └── SubmissionTracker.jsx
│   │   ├── common/
│   │   │   ├── Avatar.jsx
│   │   │   ├── Badge.jsx
│   │   │   ├── Button.jsx
│   │   │   ├── ConfirmDialog.jsx
│   │   │   ├── EmptyState.jsx
│   │   │   ├── Modal.jsx
│   │   │   ├── ProgressBar.jsx
│   │   │   ├── StatCard.jsx
│   │   │   └── Toast.jsx
│   │   └── layout/
│   │       ├── DashboardLayout.jsx
│   │       ├── Header.jsx
│   │       └── Sidebar.jsx
│   ├── context/
│   │   └── AppContext.jsx        # Centralized state + localStorage sync
│   ├── data/
│   │   └── seedData.js           # Initial users and assignments
│   ├── hooks/
│   │   └── useLocalStorage.js    # Reusable storage hook
│   ├── pages/
│   │   ├── admin/
│   │   │   ├── AdminDashboard.jsx
│   │   │   ├── ManageAssignments.jsx
│   │   │   └── Students.jsx
│   │   ├── student/
│   │   │   ├── MyAssignments.jsx
│   │   │   └── StudentDashboard.jsx
│   │   ├── Login.jsx
│   │   └── Profile.jsx
│   ├── utils/
│   │   ├── calculations.js       # Status & completion metric helpers
│   │   ├── dateUtils.js          # Local date parsing & formatting
│   │   ├── storage.js            # Safe JSON read/write & schema checks
│   │   └── validation.js         # Assignment form & URL validation
│   ├── App.jsx                   # Routes & role guards
│   ├── index.css                 # Tailwind v4 theme tokens & base styles
│   └── main.jsx
├── index.html
├── package.json
├── vercel.json                   # Vercel SPA fallback
└── vite.config.js
```

---

## Component Architecture

- **`AppContext.jsx`** acts as the single source of truth for `users`, `assignments`, `currentUser`, `theme`, and toast notifications. All mutations enforce role and ownership rules before updating state and persisting to `localStorage`.
- **Business logic** is decoupled into pure helper modules inside `src/utils/` (`calculations.js`, `dateUtils.js`, `validation.js`, `storage.js`), making calculations deterministic and easy to test or extend.
- **Reusable presentation components** (`Button`, `Badge`, `Modal`, `ConfirmDialog`, `ProgressBar`, `StatCard`, `EmptyState`) ensure visual consistency across both dashboards without duplicating markup.
- **Shared assignment modules** (`AssignmentForm`, `AssignmentTable`, `AssignmentCard`, `SubmissionTracker`, `AssignmentDetailsModal`) encapsulate feature-specific workflows.

---

## LocalStorage Implementation

CourseDesk uses clearly scoped keys:

| Key | Contents |
| --- | --- |
| `coursedesk_users` | Seeded admin and student user records |
| `coursedesk_assignments` | Assignments, allocation arrays, and per-student submission maps |
| `coursedesk_session` | Active logged-in user ID and role |
| `coursedesk_theme` | Selected UI theme (`light` or `dark`) |

### Safeguards
- Initial seed data is written **only on first launch** (or if stored JSON is corrupted/fails structural validation), so refreshes never overwrite user changes.
- `readStorage` and `writeStorage` wrap `JSON.parse` / `JSON.stringify` in `try/catch` blocks to handle corrupted data or unavailable storage gracefully.
- Dates are stored as `YYYY-MM-DD` strings and parsed at local midnight in `dateUtils.js` to avoid timezone off-by-one errors when evaluating overdue status.

---

## Design Decisions

- **Restrained Visual Hierarchy**: Inspired by tools like Linear, Notion, Stripe, and Vercel—using `#F8FAFC` canvas, `#FFFFFF` surfaces, subtle `#E5E7EB` borders, `#172033` primary ink, deep indigo (`#3730A3`) for primary actions, and semantic green/amber/red status tones.
- **No Fake Controls or Decorative Clutter**: Every visible button, filter, sort control, link, and dialog performs a real action backed by state and storage.
- **Tabular Numerals**: All metrics, dates, and percentages use `tabular-nums` so numbers align cleanly in tables and summary cards.
- **Responsive Table Strategy**: Desktop and tablet views use structured tables for scannability, while narrow mobile viewports switch seamlessly to stacked cards to prevent horizontal overflow.
