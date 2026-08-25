// ============================================================
// CAPACITY CONNECT
// ADMIN DASHBOARD
// ============================================================


// ============================================================
// INITIAL DATA
// ============================================================

const defaultUsers = [

    {
        id: 1,
        name: "Rahul Sharma",
        email: "rahul@gmail.com",
        role: "trainee",
        status: "pending"
    },

    {
        id: 2,
        name: "Priya Singh",
        email: "priya@gmail.com",
        role: "trainer",
        status: "approved"
    },

    {
        id: 3,
        name: "Aman Kumar",
        email: "aman@gmail.com",
        role: "trainee",
        status: "approved"
    }

];


const defaultCourses = [

    {
        id: 1,
        name: "Web Development",
        trainer: "Priya Singh",
        duration: "8 Weeks",
        status: "Published"
    },

    {
        id: 2,
        name: "Python Programming",
        trainer: "Arjun Mehta",
        duration: "6 Weeks",
        status: "Published"
    }

];


const defaultCertifications = [

    {
        trainee: "Aman Kumar",
        course: "Web Development",
        status: "Issued",
        date: "20 Aug 2026"
    },

    {
        trainee: "Rahul Sharma",
        course: "Python Programming",
        status: "Pending",
        date: "-"
    }

];


const defaultAnnouncements = [];

const defaultAchievements = [];


// ============================================================
// INITIALIZE
// ============================================================

document.addEventListener(
    "DOMContentLoaded",
    function () {

        initializeData();

        loadAdmin();

        loadUsers();

        loadRoles();

        loadCourses();

        loadTrainers();

        loadTrainees();

        loadCertifications();

        loadAssessmentStats();

        loadParticipation();

        loadNotifications();

        loadAchievements();

        updateDashboardStats();

    }
);


// ============================================================
// INITIALIZE LOCAL STORAGE
// ============================================================

function initializeData() {

    if (!localStorage.getItem("adminUsers")) {

        localStorage.setItem(
            "adminUsers",
            JSON.stringify(defaultUsers)
        );

    }


    if (!localStorage.getItem("adminCourses")) {

        localStorage.setItem(
            "adminCourses",
            JSON.stringify(defaultCourses)
        );

    }


    if (!localStorage.getItem("adminCertifications")) {

        localStorage.setItem(
            "adminCertifications",
            JSON.stringify(defaultCertifications)
        );

    }


    if (!localStorage.getItem("adminAnnouncements")) {

        localStorage.setItem(
            "adminAnnouncements",
            JSON.stringify(defaultAnnouncements)
        );

    }


    if (!localStorage.getItem("adminAchievements")) {

        localStorage.setItem(
            "adminAchievements",
            JSON.stringify(defaultAchievements)
        );

    }

}


// ============================================================
// ADMIN PROFILE
// ============================================================

function loadAdmin() {

    const storedUser =
        localStorage.getItem(
            "capacityConnectUser"
        );


    if (!storedUser) {

        return;

    }


    const user =
        JSON.parse(storedUser);


    if (user.name) {

        document.getElementById(
            "adminName"
        ).innerText = user.name;

    }

}


// ============================================================
// NAVIGATION
// ============================================================

function showSection(sectionId) {

    document
        .querySelectorAll(".dashboard-section")
        .forEach(
            function (section) {

                section.classList.remove(
                    "active-section"
                );

            }
        );


    const section =
        document.getElementById(sectionId);


    if (section) {

        section.classList.add(
            "active-section"
        );

    }


    document
        .querySelectorAll(".nav-item")
        .forEach(
            function (button) {

                button.classList.remove(
                    "active"
                );

            }
        );


    if (event && event.target) {

        event.target.classList.add(
            "active"
        );

    }

}


// ============================================================
// DASHBOARD STATISTICS
// ============================================================

function updateDashboardStats() {

    const users =
        getUsers();


    const courses =
        getCourses();


    const pending =
        users.filter(
            user =>
                user.status === "pending"
        );


    const trainers =
        users.filter(
            user =>
                user.role === "trainer"
        );


    const trainees =
        users.filter(
            user =>
                user.role === "trainee"
        );


    document.getElementById(
        "totalUsers"
    ).innerText = users.length;


    document.getElementById(
        "pendingUsers"
    ).innerText = pending.length;


    document.getElementById(
        "totalTrainers"
    ).innerText = trainers.length;


    document.getElementById(
        "totalTrainees"
    ).innerText = trainees.length;


    const totalCourses =
        document.getElementById(
            "totalCourses"
        );


    if (totalCourses) {

        totalCourses.innerText =
            courses.length;

    }

}


// ============================================================
// USER MANAGEMENT
// ============================================================

function getUsers() {

    return JSON.parse(
        localStorage.getItem(
            "adminUsers"
        ) || "[]"
    );

}


function saveUsers(users) {

    localStorage.setItem(
        "adminUsers",
        JSON.stringify(users)
    );

}


function loadUsers() {

    const users =
        getUsers();


    const table =
        document.getElementById(
            "usersTable"
        );


    if (!table) return;


    table.innerHTML = "";


    users.forEach(
        function (user) {

            const statusClass =
                user.status === "approved"
                    ? "badge-approved"
                    : "badge-pending";


            let actionButtons = "";


            if (user.status === "pending") {

                actionButtons = `

                    <button
                        class="success-btn"
                        onclick="approveUser(${user.id})"
                    >
                        Approve
                    </button>

                `;

            }


            table.innerHTML += `

                <tr>

                    <td>${user.name}</td>

                    <td>${user.email}</td>

                    <td>${user.role}</td>

                    <td>

                        <span
                            class="badge ${statusClass}"
                        >
                            ${user.status}
                        </span>

                    </td>

                    <td>

                        ${actionButtons}

                        <button
                            class="danger-btn"
                            onclick="deleteUser(${user.id})"
                        >
                            Delete
                        </button>

                    </td>

                </tr>

            `;

        }
    );

}


function approveUser(id) {

    const users =
        getUsers();


    const user =
        users.find(
            u => u.id === id
        );


    if (!user) return;


    user.status = "approved";


    saveUsers(users);


    loadUsers();

    loadTrainers();

    loadTrainees();

    updateDashboardStats();


    alert(
        user.name +
        " has been approved."
    );

}


function deleteUser(id) {

    const users =
        getUsers();


    const updatedUsers =
        users.filter(
            user =>
                user.id !== id
        );


    saveUsers(updatedUsers);


    loadUsers();

    loadTrainers();

    loadTrainees();

    updateDashboardStats();

}


// ============================================================
// ROLE MANAGEMENT
// ============================================================

function loadRoles() {

    const users =
        getUsers();


    const table =
        document.getElementById(
            "rolesTable"
        );


    if (!table) return;


    table.innerHTML = "";


    users.forEach(
        function (user) {

            table.innerHTML += `

                <tr>

                    <td>
                        ${user.name}
                    </td>

                    <td>
                        ${user.email}
                    </td>

                    <td>

                        <select
                            onchange="changeRole(
                                ${user.id},
                                this.value
                            )"
                        >

                            <option
                                value="trainee"
                                ${user.role === "trainee"
                                    ? "selected"
                                    : ""}
                            >
                                Trainee
                            </option>

                            <option
                                value="trainer"
                                ${user.role === "trainer"
                                    ? "selected"
                                    : ""}
                            >
                                Trainer
                            </option>

                            <option
                                value="admin"
                                ${user.role === "admin"
                                    ? "selected"
                                    : ""}
                            >
                                Admin
                            </option>

                        </select>

                    </td>

                </tr>

            `;

        }
    );

}


function changeRole(id, newRole) {

    const users =
        getUsers();


    const user =
        users.find(
            u => u.id === id
        );


    if (!user) return;


    user.role = newRole;


    saveUsers(users);


    loadUsers();

    loadRoles();

    loadTrainers();

    loadTrainees();

    updateDashboardStats();


    alert(
        "Role updated successfully."
    );

}


// ============================================================
// COURSE MANAGEMENT
// ============================================================

function getCourses() {

    return JSON.parse(
        localStorage.getItem(
            "adminCourses"
        ) || "[]"
    );

}


function saveCourses(courses) {

    localStorage.setItem(
        "adminCourses",
        JSON.stringify(courses)
    );

}


function loadCourses() {

    const courses =
        getCourses();


    const container =
        document.getElementById(
            "courseList"
        );


    if (!container) return;


    container.innerHTML = "";


    courses.forEach(
        function (course) {

            container.innerHTML += `

                <div class="course-card">

                    <h3>
                        ${course.name}
                    </h3>

                    <p>
                        Trainer:
                        ${course.trainer}
                    </p>

                    <p>
                        Duration:
                        ${course.duration}
                    </p>

                    <span class="badge badge-approved">
                        ${course.status}
                    </span>

                    <br><br>

                    <button
                        class="danger-btn"
                        onclick="deleteCourse(${course.id})"
                    >
                        Delete
                    </button>

                </div>

            `;

        }
    );


    if (courses.length === 0) {

        container.innerHTML =
            '<p class="empty">No courses available.</p>';

    }

}


function createCourse(event) {

    event.preventDefault();


    const courses =
        getCourses();


    const course = {

        id: Date.now(),

        name:
            document.getElementById(
                "courseName"
            ).value,

        trainer:
            document.getElementById(
                "courseTrainer"
            ).value,

        duration:
            document.getElementById(
                "courseDuration"
            ).value,

        status:
            "Published"

    };


    courses.push(course);


    saveCourses(courses);


    event.target.reset();


    closeCourseModal();


    loadCourses();

    updateDashboardStats();


    alert(
        "Course created successfully."
    );

}


function deleteCourse(id) {

    const courses =
        getCourses();


    const updated =
        courses.filter(
            course =>
                course.id !== id
        );


    saveCourses(updated);


    loadCourses();

    updateDashboardStats();

}


// ============================================================
// TRAINER MONITORING
// ============================================================

function loadTrainers() {

    const users =
        getUsers();


    const trainers =
        users.filter(
            user =>
                user.role === "trainer"
        );


    const table =
        document.getElementById(
            "trainerTable"
        );


    if (!table) return;


    table.innerHTML = "";


    trainers.forEach(
        function (trainer) {

            table.innerHTML += `

                <tr>

                    <td>
                        ${trainer.name}
                    </td>

                    <td>
                        ${trainer.email}
                    </td>

                    <td>
                        ${trainer.status}
                    </td>

                    <td>
                        ${Math.floor(
                            Math.random() * 6
                        ) + 1}
                    </td>

                    <td>

                        <span
                            class="badge badge-active"
                        >
                            Active
                        </span>

                    </td>

                </tr>

            `;

        }
    );

}


// ============================================================
// TRAINEE MONITORING
// ============================================================

function loadTrainees() {

    const users =
        getUsers();


    const trainees =
        users.filter(
            user =>
                user.role === "trainee"
        );


    const table =
        document.getElementById(
            "traineeTable"
        );


    if (!table) return;


    table.innerHTML = "";


    trainees.forEach(
        function (trainee) {

            table.innerHTML += `

                <tr>

                    <td>
                        ${trainee.name}
                    </td>

                    <td>
                        ${trainee.email}
                    </td>

                    <td>
                        ${trainee.status}
                    </td>

                    <td>
                        ${Math.floor(
                            Math.random() * 30
                        ) + 70}%
                    </td>

                    <td>
                        ${Math.floor(
                            Math.random() * 20
                        ) + 1}
                    </td>

                </tr>

            `;

        }
    );

}


// ============================================================
// CERTIFICATIONS
// ============================================================

function loadCertifications() {

    const certifications =
        JSON.parse(
            localStorage.getItem(
                "adminCertifications"
            ) || "[]"
        );


    const table =
        document.getElementById(
            "certificationTable"
        );


    if (!table) return;


    table.innerHTML = "";


    certifications.forEach(
        function (certificate) {

            const statusClass =
                certificate.status === "Issued"
                    ? "badge-approved"
                    : "badge-pending";


            table.innerHTML += `

                <tr>

                    <td>
                        ${certificate.trainee}
                    </td>

                    <td>
                        ${certificate.course}
                    </td>

                    <td>

                        <span
                            class="badge ${statusClass}"
                        >
                            ${certificate.status}
                        </span>

                    </td>

                    <td>
                        ${certificate.date}
                    </td>

                </tr>

            `;

        }
    );

}


// ============================================================
// ASSESSMENT STATISTICS
// ============================================================

function loadAssessmentStats() {

    const total =
        document.getElementById(
            "assessmentTotal"
        );


    const passed =
        document.getElementById(
            "assessmentPassed"
        );


    const failed =
        document.getElementById(
            "assessmentFailed"
        );


    const average =
        document.getElementById(
            "assessmentAverage"
        );


    if (total) {

        total.innerText = "48";

    }


    if (passed) {

        passed.innerText = "39";

    }


    if (failed) {

        failed.innerText = "9";

    }


    if (average) {

        average.innerText = "81%";

    }

}


// ============================================================
// PARTICIPATION DASHBOARD
// ============================================================

function loadParticipation() {

    const attendance =
        document.getElementById(
            "attendanceRate"
        );


    const active =
        document.getElementById(
            "activeLearners"
        );


    const completed =
        document.getElementById(
            "completedCourses"
        );


    if (attendance) {

        attendance.innerText =
            "87%";

    }


    if (active) {

        active.innerText =
            "126";

    }


    if (completed) {

        completed.innerText =
            "34";

    }

}


// ============================================================
// NOTIFICATIONS
// ============================================================

function loadNotifications() {

    const announcements =
        JSON.parse(
            localStorage.getItem(
                "adminAnnouncements"
            ) || "[]"
        );


    const container =
        document.getElementById(
            "notificationList"
        );


    if (!container) return;


    container.innerHTML = "";


    announcements.forEach(
        function (announcement) {

            container.innerHTML += `

                <div
                    class="notification-card"
                >

                    <h3>
                        ${announcement.title}
                    </h3>

                    <p>
                        ${announcement.message}
                    </p>

                </div>

            `;

        }
    );


    if (announcements.length === 0) {

        container.innerHTML =
            '<p class="empty">No announcements yet.</p>';

    }

}


function createAnnouncement(event) {

    event.preventDefault();


    const announcements =
        JSON.parse(
            localStorage.getItem(
                "adminAnnouncements"
            ) || "[]"
        );


    announcements.unshift({

        id: Date.now(),

        title:
            document.getElementById(
                "announcementTitle"
            ).value,

        message:
            document.getElementById(
                "announcementMessage"
            ).value

    });


    localStorage.setItem(
        "adminAnnouncements",
        JSON.stringify(
            announcements
        )
    );


    event.target.reset();


    closeAnnouncementModal();


    loadNotifications();


    alert(
        "Announcement published."
    );

}


// ============================================================
// ACHIEVEMENTS
// ============================================================

function loadAchievements() {

    const achievements =
        JSON.parse(
            localStorage.getItem(
                "adminAchievements"
            ) || "[]"
        );


    const container =
        document.getElementById(
            "achievementList"
        );


    if (!container) return;


    container.innerHTML = "";


    achievements.forEach(
        function (achievement) {

            container.innerHTML += `

                <div
                    class="achievement-card"
                >

                    <h3>
                        ${achievement.title}
                    </h3>

                    <p>
                        ${achievement.description}
                    </p>

                    <br>

                    <strong>
                        ${achievement.date}
                    </strong>

                </div>

            `;

        }
    );


    if (achievements.length === 0) {

        container.innerHTML =
            '<p class="empty">No achievements published yet.</p>';

    }

}


function publishAchievement(event) {

    event.preventDefault();


    const achievements =
        JSON.parse(
            localStorage.getItem(
                "adminAchievements"
            ) || "[]"
        );


    achievements.unshift({

        id: Date.now(),

        title:
            document.getElementById(
                "achievementTitle"
            ).value,

        description:
            document.getElementById(
                "achievementDescription"
            ).value,

        date:
            new Date().toLocaleDateString()

    });


    localStorage.setItem(
        "adminAchievements",
        JSON.stringify(
            achievements
        )
    );


    event.target.reset();


    closeAchievementModal();


    loadAchievements();


    alert(
        "Achievement published."
    );

}


// ============================================================
// MODALS
// ============================================================

function openCourseModal() {

    document.getElementById(
        "courseModal"
    ).style.display = "flex";

}


function closeCourseModal() {

    document.getElementById(
        "courseModal"
    ).style.display = "none";

}


function openAnnouncementModal() {

    document.getElementById(
        "announcementModal"
    ).style.display = "flex";

}


function closeAnnouncementModal() {

    document.getElementById(
        "announcementModal"
    ).style.display = "none";

}


function openAchievementModal() {

    document.getElementById(
        "achievementModal"
    ).style.display = "flex";

}


function closeAchievementModal() {

    document.getElementById(
        "achievementModal"
    ).style.display = "none";

}


// ============================================================
// LOGOUT
// ============================================================

function logout() {

    localStorage.removeItem(
        "capacityConnectUser"
    );


    window.location.href =
        "index.html";

}
