# E-JUST Library System

**Course:** CNC 111 – Network and Web Programming

## 1. Project Overview

The E-JUST Library System is a web-based application designed to support the daily activities of the E-JUST library.

It provides interfaces and functionality for students and librarians, including user authentication, book management, borrowing operations, and library administration.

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
- JSON Web Tokens (JWT)

### Database
- MySQL
- mysql2 Node.js driver
- Database connection pooling

## 4. Main Features and Modules

- User Login and Registration
- Student and Librarian Interfaces
- User Profile Management
- Book Management
- Book Borrowing Management
- Authentication and Role-Based Authorization
- Backend modules for Posts and Reports

## 5. Project Structure

```text
E_JUST-Library-System/
│
├── frontend/
│   ├── index.html
│   ├── bg.jpg
│   ├── css/
│   │   └── style.css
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
│   └── src/
│       ├── config/
│       │   └── database.js
│       ├── controllers/
│       ├── middleware/
│       ├── models/
│       ├── routes/
│       └── index.js
│
└── README.md
```

## 6. Backend Setup

### Prerequisites
- Node.js
- npm
- MySQL Server

### Installation

Open a terminal in the project directory and navigate to the backend folder:

```bash
cd backend
```

Install the dependencies:

```bash
npm install
```

### Environment Configuration

Create a local `.env` file in the backend directory and configure the following database variables:

```env
DB_HOST=your_database_host
DB_USER=your_database_username
DB_PASSWORD=your_database_password
DB_NAME=your_database_name
DB_PORT=your_database_port
```

Replace the example values with your actual local MySQL configuration.

Do not upload the `.env` file or database credentials to GitHub.

### Running the Backend

Start the application:

```bash
npm start
```

For development:

```bash
npm run dev
```

## 7. Frontend

The frontend source code is located in the `frontend/` directory.

The main entry point is:

```text
frontend/index.html
```

The frontend uses JavaScript modules to communicate with the backend API.

The API base URL is currently configured in `frontend/js/api.js`.

## 8. GitHub Repository

The complete project source code is available at:

[ E-JUST Library System – GitHub Repository ](https://github.com/0yAsmaa/E_JUST-Library-System)

The repository contains both the frontend implementation and backend source code.

---

**E-JUST Library System – CNC 111 Project**
