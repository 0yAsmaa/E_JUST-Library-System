# E-JUST Library System

**Course:** CNC 111 – Network and Web Programming

## 1. Project Overview

The E-JUST Library System is a web-based application designed to support the daily activities of the E-JUST library.

The system provides interfaces for students and librarians and includes functionality related to user authentication, book management, borrowing operations, and library administration.

## 2. Team Members

- Hana
- Nouran
- Asmaa

## 3. Technologies Used

### Frontend
- HTML5
- CSS3
- JavaScript
- CSS Flexbox and Grid
- Responsive Web Design

### Backend
- Node.js
- Express.js
- JavaScript
- REST API architecture
- Authentication and authorization middleware

### Database
- Database configuration and connection are implemented in the backend.
- Required database dependencies are specified in `backend/package.json`.

## 4. Main Features and Modules

- User Login and Registration
- Student and Librarian Interfaces
- User Profile Management
- Book Management
- Book Borrowing Management
- Authentication and Role-Based Authorization
- Backend API modules for Posts and Reports

## 5. Project Structure

```text
E_JUST-Library-System/
│
├── frontend/
│   ├── index.html
│   ├── bg.jpg
│   │
│   ├── css/
│   │   └── style.css
│   │
│   ├── js/
│   │   ├── api.js
│   │   ├── auth.js
│   │   ├── books.js
│   │   ├── borrowing.js
│   │   ├── librarian-borrowing.js
│   │   ├── login.js
│   │   ├── posts.js
│   │   ├── profile.js
│   │   ├── register.js
│   │   └── session.js
│   │
│   └── pages/
│       ├── books.html
│       ├── borrowing.html
│       ├── dashboard.html
│       ├── librarian-borrowing.html
│       ├── login.html
│       ├── profile.html
│       └── register.html
│
├── backend/
│   ├── package.json
│   ├── package-lock.json
│   ├── .gitignore
│   │
│   └── src/
│       ├── config/
│       │   └── database.js
│       │
│       ├── controllers/
│       │   ├── authController.js
│       │   ├── bookController.js
│       │   ├── borrowController.js
│       │   ├── postController.js
│       │   └── reportController.js
│       │
│       ├── middleware/
│       │   ├── authMiddleware.js
│       │   └── roleMiddleware.js
│       │
│       ├── models/
│       │   ├── bookModel.js
│       │   ├── borrowModel.js
│       │   ├── postModel.js
│       │   ├── reportModel.js
│       │   └── userModel.js
│       │
│       ├── routes/
│       │   ├── authRoutes.js
│       │   ├── bookRoutes.js
│       │   ├── borrowRoutes.js
│       │   ├── postRoutes.js
│       │   └── reportRoutes.js
│       │
│       └── index.js
│
└── README.md
```

## 6. Backend Setup

Make sure Node.js and npm are installed.

1. Open a terminal in the project directory.
2. Navigate to the backend folder:

```bash
cd backend
```

3. Install the required dependencies:

```bash
npm install
```

4. Configure the required environment variables in a local `.env` file according to the backend configuration.

5. Start the backend using the appropriate script defined in `backend/package.json`.

## 7. Frontend

The frontend source code is located in the `frontend/` directory.

The main entry point is:

```text
frontend/index.html
```

The frontend contains separate HTML pages, CSS styling, and JavaScript modules for the application's features.

## 8. GitHub Repository

The complete project source code is available at:

[ E-JUST Library System – GitHub Repository ](https://github.com/0yAsmaa/E_JUST-Library-System)

The repository contains both the frontend implementation and backend source code.

---

**E-JUST Library System – CNC 111 Project**
