from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr
from passlib.context import CryptContext

from backend.database import get_connection, create_users_table


# ============================================================
# CAPACITY CONNECT API
# ============================================================

app = FastAPI(
    title="CAPACITY CONNECT API",
    description="Authentication, administration and course API",
    version="1.0.0"
)


# ============================================================
# CORS
# ============================================================

app.add_middleware(
    CORSMiddleware,

    allow_origins=[
        "http://127.0.0.1:5500",
        "http://localhost:5500"
    ],

    allow_credentials=True,

    allow_methods=["*"],

    allow_headers=["*"],
)


# ============================================================
# PASSWORD HASHING
# ============================================================

password_context = CryptContext(
    schemes=["pbkdf2_sha256"],
    deprecated="auto"
)


# ============================================================
# CREATE DATABASE TABLES
# ============================================================

create_users_table()


# ============================================================
# CREATE COURSES TABLE
# ============================================================

def create_courses_table():

    connection = get_connection()

    connection.execute(
        """
        CREATE TABLE IF NOT EXISTS courses (

            id INTEGER PRIMARY KEY AUTOINCREMENT,

            course_id TEXT UNIQUE NOT NULL,

            title TEXT NOT NULL,

            description TEXT,

            duration TEXT,

            trainer_id TEXT,

            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP

        )
        """
    )

    # --------------------------------------------------------
    # IMPORTANT:
    # If the courses table already existed before duration
    # was added, add the missing column.
    # --------------------------------------------------------

    columns = connection.execute(
        """
        PRAGMA table_info(courses)
        """
    ).fetchall()

    column_names = [
        column["name"]
        for column in columns
    ]

    if "duration" not in column_names:

        connection.execute(
            """
            ALTER TABLE courses
            ADD COLUMN duration TEXT
            """
        )

    connection.commit()

    connection.close()


create_courses_table()


# ============================================================
# REQUEST MODELS
# ============================================================

class RegisterRequest(BaseModel):

    name: str

    email: EmailStr

    password: str

    role: str


class LoginRequest(BaseModel):

    email: EmailStr

    password: str

    selected_role: str


class CourseCreateRequest(BaseModel):

    title: str

    description: str = ""

    duration: str = ""

    trainer_id: str = ""


# ============================================================
# HOME
# ============================================================

@app.get("/")
def home():

    return {

        "success": True,

        "message":
            "CAPACITY CONNECT API is running!"

    }


# ============================================================
# CREATE DEFAULT ADMIN
# ============================================================

def create_default_admin():

    connection = get_connection()

    admin_email = "admin@capacityconnect.com"

    existing_admin = connection.execute(
        """
        SELECT *
        FROM users
        WHERE email = ?
        """,
        (admin_email,)
    ).fetchone()

    if not existing_admin:

        password_hash = password_context.hash(
            "Admin@123"
        )

        connection.execute(
            """
            INSERT INTO users
            (
                user_id,
                name,
                email,
                password_hash,
                role,
                status
            )
            VALUES (?, ?, ?, ?, ?, ?)
            """,
            (
                "ADMIN001",
                "Administrator",
                admin_email,
                password_hash,
                "admin",
                "approved"
            )
        )

        connection.commit()

        print(
            "Default admin account created:"
        )

        print(
            "Email: admin@capacityconnect.com"
        )

        print(
            "Password: Admin@123"
        )

    connection.close()


create_default_admin()


# ============================================================
# REGISTER
# ============================================================

@app.post("/api/auth/register")
def register(user: RegisterRequest):

    role = user.role.lower().strip()

    if role not in ["trainee", "trainer"]:

        raise HTTPException(
            status_code=400,
            detail=
                "Only Trainee and Trainer registration is allowed."
        )

    connection = get_connection()

    existing_user = connection.execute(
        """
        SELECT *
        FROM users
        WHERE email = ?
        """,
        (user.email,)
    ).fetchone()

    if existing_user:

        connection.close()

        raise HTTPException(
            status_code=400,
            detail=
                "This email is already registered."
        )

    if role == "trainee":

        prefix = "TRN"

    else:

        prefix = "TRR"

    count = connection.execute(
        """
        SELECT COUNT(*)
        FROM users
        WHERE role = ?
        """,
        (role,)
    ).fetchone()[0]

    user_id = prefix + str(1001 + count)

    password_hash = password_context.hash(
        user.password
    )

    connection.execute(
        """
        INSERT INTO users
        (
            user_id,
            name,
            email,
            password_hash,
            role,
            status
        )
        VALUES (?, ?, ?, ?, ?, ?)
        """,
        (
            user_id,
            user.name,
            user.email,
            password_hash,
            role,
            "pending"
        )
    )

    connection.commit()

    connection.close()

    return {

        "success": True,

        "message":
            "Registration successful. Awaiting admin approval.",

        "user_id":
            user_id,

        "role":
            role,

        "status":
            "pending"
    }


# ============================================================
# LOGIN
# ============================================================

@app.post("/api/auth/login")
def login(user: LoginRequest):

    connection = get_connection()

    database_user = connection.execute(
        """
        SELECT *
        FROM users
        WHERE email = ?
        """,
        (user.email,)
    ).fetchone()

    connection.close()

    if not database_user:

        raise HTTPException(
            status_code=401,
            detail=
                "Invalid email or password."
        )

    password_correct = password_context.verify(
        user.password,
        database_user["password_hash"]
    )

    if not password_correct:

        raise HTTPException(
            status_code=401,
            detail=
                "Invalid email or password."
        )

    actual_role = database_user["role"].lower()

    selected_role = user.selected_role.lower().strip()

    # ========================================================
    # ADMIN
    # ========================================================

    if actual_role == "admin":

        return {

            "success": True,

            "message":
                "Admin login successful.",

            "user_id":
                database_user["user_id"],

            "name":
                database_user["name"],

            "email":
                database_user["email"],

            "role":
                "admin",

            "status":
                database_user["status"]
        }

    # ========================================================
    # TRAINEE / TRAINER
    # ========================================================

    if selected_role not in ["trainee", "trainer"]:

        raise HTTPException(
            status_code=400,
            detail=
                "Please select Trainee or Trainer."
        )

    if selected_role != actual_role:

        raise HTTPException(
            status_code=403,
            detail=(
                "Incorrect account type selected. "
                "This email belongs to a "
                + actual_role.capitalize()
                + " account."
            )
        )

    # ========================================================
    # APPROVAL CHECK
    # ========================================================

    if database_user["status"] != "approved":

        if database_user["status"] == "pending":

            raise HTTPException(
                status_code=403,
                detail=
                    "Your account is awaiting admin approval."
            )

        elif database_user["status"] == "rejected":

            raise HTTPException(
                status_code=403,
                detail=
                    "Your account has been rejected by the administrator."
            )

        else:

            raise HTTPException(
                status_code=403,
                detail=
                    "Your account is not active."
            )

    # ========================================================
    # SUCCESSFUL LOGIN
    # ========================================================

    return {

        "success": True,

        "message":
            "Login successful.",

        "user_id":
            database_user["user_id"],

        "name":
            database_user["name"],

        "email":
            database_user["email"],

        "role":
            database_user["role"],

        "status":
            database_user["status"]
    }


# ============================================================
# ADMIN - GET PENDING USERS
# ============================================================

@app.get("/api/admin/users/pending")
def get_pending_users():

    connection = get_connection()

    users = connection.execute(
        """
        SELECT
            user_id,
            name,
            email,
            role,
            status
        FROM users
        WHERE status = 'pending'
        ORDER BY id DESC
        """
    ).fetchall()

    connection.close()

    return {

        "success": True,

        "users":
            [dict(user) for user in users]

    }


# ============================================================
# ADMIN - GET ALL USERS
# ============================================================

@app.get("/api/admin/users")
def get_all_users():

    connection = get_connection()

    users = connection.execute(
        """
        SELECT
            user_id,
            name,
            email,
            role,
            status
        FROM users
        ORDER BY id DESC
        """
    ).fetchall()

    connection.close()

    return {

        "success": True,

        "users":
            [dict(user) for user in users]

    }


# ============================================================
# ADMIN - APPROVE USER
# ============================================================

@app.put("/api/admin/users/{user_id}/approve")
def approve_user(user_id: str):

    connection = get_connection()

    user = connection.execute(
        """
        SELECT *
        FROM users
        WHERE user_id = ?
        """,
        (user_id,)
    ).fetchone()

    if not user:

        connection.close()

        raise HTTPException(
            status_code=404,
            detail="User not found."
        )

    connection.execute(
        """
        UPDATE users
        SET status = 'approved'
        WHERE user_id = ?
        """,
        (user_id,)
    )

    connection.commit()

    connection.close()

    return {

        "success": True,

        "message":
            "User approved successfully.",

        "user_id":
            user_id

    }


# ============================================================
# ADMIN - REJECT USER
# ============================================================

@app.put("/api/admin/users/{user_id}/reject")
def reject_user(user_id: str):

    connection = get_connection()

    user = connection.execute(
        """
        SELECT *
        FROM users
        WHERE user_id = ?
        """,
        (user_id,)
    ).fetchone()

    if not user:

        connection.close()

        raise HTTPException(
            status_code=404,
            detail="User not found."
        )

    connection.execute(
        """
        UPDATE users
        SET status = 'rejected'
        WHERE user_id = ?
        """,
        (user_id,)
    )

    connection.commit()

    connection.close()

    return {

        "success": True,

        "message":
            "User rejected.",

        "user_id":
            user_id

    }


# ============================================================
# ADMIN - CHANGE USER ROLE
# ============================================================

@app.put("/api/admin/users/{user_id}/role")
def change_user_role(
    user_id: str,
    role: str
):

    role = role.lower().strip()

    if role not in [
        "trainee",
        "trainer",
        "admin"
    ]:

        raise HTTPException(
            status_code=400,
            detail="Invalid role."
        )

    connection = get_connection()

    user = connection.execute(
        """
        SELECT *
        FROM users
        WHERE user_id = ?
        """,
        (user_id,)
    ).fetchone()

    if not user:

        connection.close()

        raise HTTPException(
            status_code=404,
            detail="User not found."
        )

    connection.execute(
        """
        UPDATE users
        SET role = ?
        WHERE user_id = ?
        """,
        (
            role,
            user_id
        )
    )

    connection.commit()

    connection.close()

    return {

        "success": True,

        "message":
            "User role updated successfully.",

        "user_id":
            user_id,

        "role":
            role

    }


# ============================================================
# ADMIN - DASHBOARD STATISTICS
# ============================================================

@app.get("/api/admin/statistics")
def admin_statistics():

    connection = get_connection()

    total_users = connection.execute(
        "SELECT COUNT(*) FROM users"
    ).fetchone()[0]

    trainees = connection.execute(
        """
        SELECT COUNT(*)
        FROM users
        WHERE role = 'trainee'
        """
    ).fetchone()[0]

    trainers = connection.execute(
        """
        SELECT COUNT(*)
        FROM users
        WHERE role = 'trainer'
        """
    ).fetchone()[0]

    admins = connection.execute(
        """
        SELECT COUNT(*)
        FROM users
        WHERE role = 'admin'
        """
    ).fetchone()[0]

    pending = connection.execute(
        """
        SELECT COUNT(*)
        FROM users
        WHERE status = 'pending'
        """
    ).fetchone()[0]

    approved = connection.execute(
        """
        SELECT COUNT(*)
        FROM users
        WHERE status = 'approved'
        """
    ).fetchone()[0]

    rejected = connection.execute(
        """
        SELECT COUNT(*)
        FROM users
        WHERE status = 'rejected'
        """
    ).fetchone()[0]

    connection.close()

    return {

        "success": True,

        "statistics": {

            "total_users":
                total_users,

            "trainees":
                trainees,

            "trainers":
                trainers,

            "admins":
                admins,

            "pending":
                pending,

            "approved":
                approved,

            "rejected":
                rejected

        }

    }


# ============================================================
# COURSE - CREATE COURSE
# ============================================================

@app.post("/api/courses")
def create_course(course: CourseCreateRequest):

    connection = get_connection()

    # --------------------------------------------------------
    # VALIDATE TITLE
    # --------------------------------------------------------

    title = course.title.strip()

    if not title:

        connection.close()

        raise HTTPException(
            status_code=400,
            detail="Course title is required."
        )

    # --------------------------------------------------------
    # VALIDATE TRAINER
    # --------------------------------------------------------

    trainer_id = course.trainer_id.strip()

    if not trainer_id:

        connection.close()

        raise HTTPException(
            status_code=400,
            detail="Trainer ID is required."
        )

    trainer = connection.execute(
        """
        SELECT
            user_id,
            name,
            role,
            status
        FROM users
        WHERE user_id = ?
        """,
        (trainer_id,)
    ).fetchone()

    if not trainer:

        connection.close()

        raise HTTPException(
            status_code=404,
            detail="Trainer account not found."
        )

    if trainer["role"].lower() != "trainer":

        connection.close()

        raise HTTPException(
            status_code=403,
            detail="Only trainers can create courses."
        )

    if trainer["status"].lower() != "approved":

        connection.close()

        raise HTTPException(
            status_code=403,
            detail="Trainer account is not approved."
        )

    # --------------------------------------------------------
    # GENERATE COURSE ID
    # --------------------------------------------------------

    count = connection.execute(
        """
        SELECT COUNT(*)
        FROM courses
        """
    ).fetchone()[0]

    course_id = "CRS" + str(1001 + count)

    # --------------------------------------------------------
    # SAVE COURSE
    # --------------------------------------------------------

    connection.execute(
        """
        INSERT INTO courses
        (
            course_id,
            title,
            description,
            duration,
            trainer_id
        )
        VALUES (?, ?, ?, ?, ?)
        """,
        (
            course_id,
            title,
            course.description.strip(),
            course.duration.strip(),
            trainer_id
        )
    )

    connection.commit()

    connection.close()

    return {

        "success": True,

        "message":
            "Course created successfully.",

        "course": {

            "course_id":
                course_id,

            "title":
                title,

            "description":
                course.description.strip(),

            "duration":
                course.duration.strip(),

            "trainer_id":
                trainer_id

        }

    }


# ============================================================
# COURSE - GET ALL COURSES
#
# This endpoint can be used by the trainee dashboard.
# ============================================================

@app.get("/api/courses")
def get_all_courses():

    connection = get_connection()

    courses = connection.execute(
        """
        SELECT
            courses.course_id,
            courses.title,
            courses.description,
            courses.duration,
            courses.trainer_id,
            courses.created_at,
            users.name AS trainer_name
        FROM courses

        LEFT JOIN users
            ON courses.trainer_id = users.user_id

        ORDER BY courses.id DESC
        """
    ).fetchall()

    connection.close()

    return {

        "success": True,

        "courses":
            [dict(course) for course in courses]

    }


# ============================================================
# COURSE - GET TRAINER COURSES
# ============================================================

@app.get("/api/trainer/courses")
def get_trainer_courses(trainer_id: str):

    trainer_id = trainer_id.strip()

    connection = get_connection()

    courses = connection.execute(
        """
        SELECT
            course_id,
            title,
            description,
            duration,
            trainer_id,
            created_at
        FROM courses
        WHERE trainer_id = ?
        ORDER BY id DESC
        """,
        (trainer_id,)
    ).fetchall()

    connection.close()

    return {

        "success": True,

        "courses":
            [dict(course) for course in courses]

    }


# ============================================================
# COURSE - GET TRAINEE COURSES
#
# At this stage every approved trainee can see all courses.
#
# Later we can add course enrollment so a trainee only sees
# courses they have enrolled in.
# ============================================================

@app.get("/api/trainee/courses")
def get_trainee_courses():

    connection = get_connection()

    courses = connection.execute(
        """
        SELECT
            courses.course_id,
            courses.title,
            courses.description,
            courses.duration,
            courses.trainer_id,
            courses.created_at,
            users.name AS trainer_name
        FROM courses

        LEFT JOIN users
            ON courses.trainer_id = users.user_id

        ORDER BY courses.id DESC
        """
    ).fetchall()

    connection.close()

    return {

        "success": True,

        "courses":
            [dict(course) for course in courses]

    }
