

**Fahemny** is an online learning platform for students in Egypt. Students can find courses that match their exact education path (for example *National, IGCSE, American, or University → Faculty → Major → Year*), enroll in them, join live sessions and leave reviews. Educators can publish and manage their own courses and schedule live sessions, and admins manage the whole platform.

We built it as our **NETW708 MERN stack project** using **MongoDB, Express.js, React and Node.js**.

---

## Team

| Name | Role |
|---|---|
| Abdelrahman Hazem | Backend (Node.js, Express, MongoDB) |
| Hana Farouk | Frontend (React) |

---

## Features

### Everyone (even without logging in)
- Browse all courses, search them by title, description or educator name
- Open the **☰ menu** to pick a category from the category tree and see only its courses
- View a course's details: educator, price, category and description
- Read a course's reviews and average rating

### Students
- Register and log in (passwords must have 8+ characters, a capital letter, a number and a symbol)
- **Enroll** in a course (you can't enroll twice)
- **My enrollments** page: see your courses and remove an enrollment
- Leave **one review** (1–5 stars + comment) on a course you're enrolled in, and delete your own review
- See the course's **live sessions** and **join** them (only after enrolling)
- View your profile by clicking your initial in the top-right corner

### Educators
- Create, edit and delete **their own** courses
- **My courses** page with all their courses in one table
- Schedule **live sessions** (Zoom, Google Meet or YouTube link + date + time) and remove them

### Admins
- Manage the **category tree** (add, edit, delete categories and choose their parent)
- Manage **all** courses, delete any review, and manage any live session

---

## What we used

### Backend
| Tool | What we used it for |
|---|---|
| **Node.js** | Runs our JavaScript server |
| **Express.js** | Builds the REST API (routes, controllers, middleware) |
| **MongoDB Atlas** | Our cloud database (shared by the whole team) |
| **Mongoose** | Defines the models (schemas) and talks to MongoDB |
| **bcryptjs** | Hashes passwords, so real passwords are never saved |
| **jsonwebtoken (JWT)** | Creates a signed token when a user logs in |
| **dotenv** | Reads secret settings from the `.env` file |
| **cors** | Lets the React app (port 5173) call the API (port 5000) |
| **nodemon** | Restarts the server automatically when we save a file |

### Frontend
| Tool | What we used it for |
|---|---|
| **React** | Builds the interface from reusable components |
| **Vite** | Creates and runs the React project quickly |
| **React Router** | Switches between pages without reloading the website |
| **Axios** | Sends requests from React to our Express API |
| **CSS** | All the styling is our own (no UI library) |

---

## Project structure

```
Fahemny/
├── backend/
│   ├── config/db.js          → connects to MongoDB Atlas
│   ├── models/               → database schemas (User, Course, EducationalCategory,
│   │                            Enrollment, Review, LiveSessions)
│   ├── controllers/          → the logic for each feature (create, read, update, delete)
│   ├── routes/               → the API addresses, connected to the controllers
│   ├── middleware/
│   │   ├── authMiddleware.js → checks the JWT token (401 if missing or invalid)
│   │   └── authorizeRole.js  → checks the user's role (403 if not allowed)
│   ├── server.js             → starts Express and connects all the routes
│   └── .env                  → secret settings (NOT uploaded to GitHub)
│
└── frontend/
    ├── index.html            → the single HTML page (title, icon, fonts)
    └── src/
        ├── main.jsx          → starts React
        ├── App.jsx           → the map of all pages (routes)
        ├── index.css         → styles for the whole website
        ├── api/              → one file per feature that sends requests to the backend
        │                        (client.js adds the login token to every request)
        ├── components/       → reusable pieces (Navbar, CourseCard, CategoryTree,
        │                        ReviewSection, LiveSessions, ProtectedRoute, ...)
        ├── pages/            → one file per page (Home, Browse, CourseDetails, Login, ...)
        └── utils/            → helper functions (who is logged in, category tree, session times)
```

---

## Database design

We have **6 collections** in MongoDB:

| Collection | Main fields | Connected to |
|---|---|---|
| **users** | name, email (unique), password (hashed), role (`student` / `educator` / `admin`) | — |
| **educationalcategories** | name, type (`System`, `University`, `Faculty`, `Major`, `Year`, `Grade`), parentCategory | its **parent category** (this is how the tree is built) |
| **courses** | title, description, price, educator, educationalCategory | a **user** (educator) and a **category** |
| **enrollments** | user, course, enrolledAt, status, progress | a **user** (student) and a **course** |
| **reviews** | user, course, rating (1–5), comment (max 200 characters) | a **user** (student) and a **course** |
| **livesessions** | course, educator, title, meetingLink, scheduledAt | a **course** and a **user** (educator) |

Some rules the database enforces for us:
- A student can only enroll in a course **once**, and only review it **once** (unique indexes).
- Two categories under the same parent can't have the same name.
- Fields like `role`, `type` and `status` only accept values from a fixed list (`enum`).

---

## How the frontend and backend work together

1. The user opens a page, for example **Browse**.
2. React calls a function from `src/api/` (e.g. `getCourses()`).
3. **Axios** sends the request to `http://localhost:5000/api/...`. If the user is logged in, `client.js` automatically adds the header `Authorization: Bearer <token>`.
4. The **backend** checks the token and the user's role (when needed), then reads or writes **MongoDB** using Mongoose.
5. The backend answers with **JSON**, and React shows the data. While waiting, the page shows *Loading…*, and if something goes wrong it shows the backend's error message in a red box.

### Login in short
- **Register / Login** → the backend checks the details, hashes or compares the password with bcrypt, and sends back a **JWT** (valid for 7 days).
- The frontend saves the token in the browser (`localStorage`) and sends it with every request.
- **Logout** simply deletes the token from the browser.
- The frontend hides buttons the user isn't allowed to use, but the **real protection is on the backend**: requests without a valid token get **401**, and users with the wrong role get **403**.

---

## API endpoints

All addresses start with `http://localhost:5000/api`.
🔒 = needs a login token.

### Auth and users
| Method | Address | Who | What it does |
|---|---|---|---|
| POST | `/auth/register` | Anyone | Create an account |
| POST | `/auth/login` | Anyone | Log in and get a token |
| GET | `/users/profile` 🔒 | Logged-in user | Get your own profile |

### Categories
| Method | Address | Who | What it does |
|---|---|---|---|
| GET | `/categories` | Anyone | Get all categories |
| GET | `/categories/:id` | Anyone | Get one category |
| POST | `/categories` 🔒 | Admin | Create a category |
| PUT | `/categories/:id` 🔒 | Admin | Edit a category |
| DELETE | `/categories/:id` 🔒 | Admin | Delete a category (not allowed if it has sub-categories) |

### Courses
| Method | Address | Who | What it does |
|---|---|---|---|
| GET | `/courses/getAllCourses` | Anyone | Get all courses (with educator and category names) |
| GET | `/courses/getCourseById/:id` | Anyone | Get one course |
| POST | `/courses/createCourse` 🔒 | Educator, Admin | Create a course |
| PUT | `/courses/updateCourse/:id` 🔒 | Course owner, Admin | Edit a course |
| DELETE | `/courses/deleteCourse/:id` 🔒 | Course owner, Admin | Delete a course |

### Enrollments
| Method | Address | Who | What it does |
|---|---|---|---|
| POST | `/enrollments/createEnrollment` 🔒 | Student | Enroll in a course |
| GET | `/enrollments/getAllEnrollments` 🔒 | Student, Educator | Students get their own; educators get their courses' enrollments |
| GET | `/enrollments/getEnrollmentById/:id` 🔒 | Student, Admin | Get one enrollment |
| DELETE | `/enrollments/:id` 🔒 | Student (own), Educator (own course), Admin | Remove an enrollment |

### Reviews
| Method | Address | Who | What it does |
|---|---|---|---|
| GET | `/reviews/course/:courseId` | Anyone | Get a course's reviews |
| POST | `/reviews` 🔒 | Enrolled student | Add a review (once per course) |
| DELETE | `/reviews/:id` 🔒 | Review owner, Admin | Delete a review |

### Live sessions
| Method | Address | Who | What it does |
|---|---|---|---|
| POST | `/sessions/:courseId` 🔒 | Course owner, Admin | Schedule a session |
| GET | `/sessions/course/:courseId` 🔒 | Enrolled student, Course owner, Admin | Get a course's sessions |
| DELETE | `/sessions/:id` 🔒 | Session owner, Admin | Remove a session |

---

## How to run the project

### 1. What you need first
- **Node.js** (the current LTS version), which also installs **npm**
- **Git**
- A **MongoDB Atlas** database (free cluster) and its connection link

### 2. Download the project
```
git clone https://github.com/arahmanhazem/Fahemny.git
cd Fahemny
```

### 3. Set up the backend
Create a file called **`.env`** inside the **`backend`** folder with these three lines (use your own values):
```
MONGO_URI=mongodb+srv://<username>:<password>@<your-cluster>.mongodb.net/fahemny
JWT_SECRET=any-long-random-text
PORT=5000
```
In MongoDB Atlas, go to **Network Access** and allow your IP address (or `0.0.0.0/0`), otherwise the backend can't connect.

Then install and start the backend:
```
cd backend
npm install
npm run dev
```
You should see:
```
MongoDB connected successfully!
Backend running on port 5000
```

### 4. Set up the frontend
Open a **second terminal** (keep the backend running) and from the main `Fahemny` folder:
```
cd frontend
npm install
npm run dev
```
Then open **http://localhost:5173** in your browser.

### 5. Create an admin account
The register page only lets you choose **Student** or **Educator**. To make an admin:
1. Register a normal account on the website.
2. In MongoDB Atlas, open **Data Explorer → fahemny → users**, find that account and change its `role` to `"admin"`.
3. Log out and log in again.

### 6. A quick way to try everything
1. Log in as the **admin** and create a few categories (e.g. *University → GUC → Engineering*).
2. Register an **educator**, create a course in one of the categories, and schedule a live session.
3. Register a **student**, enroll in the course, join the session and leave a review.

---

## How we worked

- We first wrote a **proposal** with the idea, users, features and database design, and got it approved.
- We shared the code on **GitHub**: each of us worked on our own part and used **Commit** and **Sync** in VS Code to upload our work and pull the other's.
- We used **one shared MongoDB Atlas database**, so we always saw the same data while testing.
- We built the project **one feature at a time**: Abdelrahman built the backend, then Hana connected it to the frontend, and we tested it together in the browser and checked the changes in Atlas.
- Order we followed: project setup → register and login (JWT) → protected profile route → categories and courses → enrollments and reviews → live sessions → design and final testing.

---

## Common problems

| Problem | Fix |
|---|---|
| *"Could not connect to any servers in your MongoDB Atlas cluster"* | Add your IP address in Atlas → **Network Access** |
| The website says *"Could not reach the server"* | The backend isn't running. Run `npm run dev` inside `backend` |
| The browser says *"can't reach this page"* on `localhost:5173` | The frontend isn't running. Run `npm run dev` inside `frontend` |
| *"Invalid token"* or you're suddenly logged out | Your token expired or was changed. Log out and log in again |
| Changing a user's role in Atlas doesn't work | Log out and log in again, because the role is saved inside the token |
