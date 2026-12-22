# E-JUST Library System

**Course:** CNC 111 – Network and Web Programming

## 1. Project Overview

The E-JUST Library System is a web-based application designed to manage the daily activities of the E-JUST library. It provides functionalities for students and librarians, including user authentication, book management, borrowing operations, library registration, study room management, and administrative reports.

## 2. Team Members

- Hana
- Nouran
- Asmaa

## 3. Technologies Used

### Frontend
- HTML5
- CSS3
- JavaScript
- Flexbox and CSS Grid
- Responsive Web Design

### Backend
- Node.js
- Express.js
- JavaScript
- REST API architecture
- Authentication and authorization middleware

### Database
- Database configuration and connection are implemented in the backend.
- Database dependencies are listed in `backend/package.json`.

## 4. Main Project Features

- User Login and Registration
- Student and Librarian Home Pages
- Library Registration Management
- Book Management
- Book Borrowing Management
- Study Room Management
- Library Registration Analysis
- Books Analysis and Reports
- Authentication and Role-Based Authorization

## 5. Project Structure

```text
E_JUST-Library-System/
│
├── Home page.html
├── Login&Register.html
├── Profile Page.html
├── books.html
├── borrowing.html
├── books analysis.html
├── Style.css
├── auth.js
├── books.js
├── rooms.js
├── README.md
│
└── backend/
    ├── package.json
    ├── package-lock.json
    ├── .gitignore
    │
    └── src/
        ├── config/
        │   └── database.js
        │
        ├── controllers/
        │   ├── authController.js
        │   ├── bookController.js
        │   ├── borrowController.js
        │   ├── postController.js
        │   └── reportController.js
        │
        ├── middleware/
        │   ├── authMiddleware.js
        │   └── roleMiddleware.js
        │
        ├── models/
        │   ├── bookModel.js
        │   ├── borrowModel.js
        │   ├── postModel.js
        │   ├── reportModel.js
        │   └── userModel.js
        │
        ├── routes/
        │   ├── authRoutes.js
        │   ├── bookRoutes.js
        │   ├── borrowRoutes.js
        │   ├── postRoutes.js
        │   └── reportRoutes.js
        │
        └── index.js
```

## 6. Backend Setup

Make sure Node.js is installed.

Open a terminal inside the backend directory:

```bash
cd backend
```

Install the required dependencies:

```bash
npm install
```

Configure the environment variables in a local `.env` file according to the backend configuration.

Start the backend:

```bash
npm start
```

For development:

```bash
npm run dev
```

## 7. GitHub Repository

The complete project source code is available here:

**GitHub:** https://github.com/0yAsmaa/E_JUST-Library-System

The repository contains the frontend implementation and backend source code.

---

**E-JUST Library System – CNC 111 Web Programming Project**
