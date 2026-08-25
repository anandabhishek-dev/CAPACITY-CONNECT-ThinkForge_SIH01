// ============================================================
// TRAINER DASHBOARD
// ============================================================


// ============================================================
// GET LOGGED-IN USER
// ============================================================

const storedUser =
    localStorage.getItem("capacityConnectUser");

let currentUser = null;

if (storedUser) {

    currentUser = JSON.parse(storedUser);

}


// ============================================================
// INITIALIZE DASHBOARD
// ============================================================

document.addEventListener("DOMContentLoaded", function () {

    loadTrainerProfile();

    loadCourses();

    loadAssessments();

    loadMaterials();

    loadResources();

    loadParticipation();

    loadPerformance();

    updateStats();

});


// ============================================================
// SECTION NAVIGATION
// ============================================================

function showSection(sectionId) {

    document
        .querySelectorAll(".dashboard-section")
        .forEach(function (section) {

            section.classList.remove("active-section");

        });


    document
        .getElementById(sectionId)
        .classList.add("active-section");


    document
        .querySelectorAll(".nav-item")
        .forEach(function (button) {

            button.classList.remove("active");

        });


    event.target.classList.add("active");
}


// ============================================================
// PROFILE
// ============================================================

function loadTrainerProfile() {

    if (!currentUser) return;


    document.getElementById("trainerName").innerText =
        currentUser.name || "Trainer";


    document.getElementById("trainerAvatar").innerText =
        (currentUser.name || "T")
            .charAt(0)
            .toUpperCase();


    document.getElementById("profileName").value =
        currentUser.name || "";


    document.getElementById("profileEmail").value =
        currentUser.email || "";


    const profile =
        JSON.parse(
            localStorage.getItem("trainerProfile") || "{}"
        );


    document.getElementById("profileExpertise").value =
        profile.expertise || "";


    document.getElementById("profileExperience").value =
        profile.experience || "";


    document.getElementById("profileAbout").value =
        profile.about || "";
}


function saveProfile(event) {

    event.preventDefault();


    const profile = {

        name:
            document.getElementById("profileName").value,

        email:
            document.getElementById("profileEmail").value,

        expertise:
            document.getElementById("profileExpertise").value,

        experience:
            document.getElementById("profileExperience").value,

        about:
            document.getElementById("profileAbout").value

    };


    localStorage.setItem(
        "trainerProfile",
        JSON.stringify(profile)
    );


    document.getElementById("trainerName").innerText =
        profile.name;


    document.getElementById("trainerAvatar").innerText =
        profile.name.charAt(0).toUpperCase();


    alert("Trainer profile saved successfully.");
}


// ============================================================
// COURSES
// ============================================================

function openCourseModal() {

    document.getElementById("courseModal").style.display =
        "flex";
}


function closeCourseModal() {

    document.getElementById("courseModal").style.display =
        "none";
}


function createCourse(event) {

    event.preventDefault();


    const courses =
        JSON.parse(
            localStorage.getItem("trainerCourses") || "[]"
        );


    const course = {

        id: Date.now(),

        name:
            document.getElementById("courseName").value,

        description:
            document.getElementById("courseDescription").value,

        duration:
            document.getElementById("courseDuration").value

    };


    courses.push(course);


    localStorage.setItem(
        "trainerCourses",
        JSON.stringify(courses)
    );


    event.target.reset();

    closeCourseModal();

    loadCourses();

    updateStats();

    addActivity(
        "Created course: " + course.name
    );
}


function loadCourses() {

    const courses =
        JSON.parse(
            localStorage.getItem("trainerCourses") || "[]"
        );


    const container =
        document.getElementById("courseList");


    const courseSelect =
        document.getElementById("materialCourse");


    const assessmentSelect =
        document.getElementById("assessmentCourse");


    container.innerHTML = "";

    courseSelect.innerHTML =
        '<option value="">Select Course</option>';

    assessmentSelect.innerHTML =
        '<option value="">Select Course</option>';


    courses.forEach(function (course) {

        container.innerHTML += `

            <div class="course-card">

                <h3>${course.name}</h3>

                <p>${course.description}</p>

                <strong>
                    Duration: ${course.duration || "Not specified"}
                </strong>

            </div>

        `;


        courseSelect.innerHTML += `

            <option value="${course.id}">
                ${course.name}
            </option>

        `;


        assessmentSelect.innerHTML += `

            <option value="${course.id}">
                ${course.name}
            </option>

        `;

    });


    if (courses.length === 0) {

        container.innerHTML =
            '<p class="empty">No courses created yet.</p>';

    }
}


// ============================================================
// ASSESSMENTS
// ============================================================

function openAssessmentModal() {

    document.getElementById("assessmentModal").style.display =
        "flex";
}


function closeAssessmentModal() {

    document.getElementById("assessmentModal").style.display =
        "none";
}


function createAssessment(event) {

    event.preventDefault();


    const assessments =
        JSON.parse(
            localStorage.getItem("trainerAssessments") || "[]"
        );


    const assessment = {

        id: Date.now(),

        title:
            document.getElementById("assessmentTitle").value,

        courseId:
            document.getElementById("assessmentCourse").value,

        deadline:
            document.getElementById("assessmentDeadline").value,

        questions:
            document.getElementById("assessmentQuestions").value

    };


    assessments.push(assessment);


    localStorage.setItem(
        "trainerAssessments",
        JSON.stringify(assessments)
    );


    event.target.reset();

    closeAssessmentModal();

    loadAssessments();

    updateStats();

    addActivity(
        "Created assessment: " + assessment.title
    );
}


function loadAssessments() {

    const assessments =
        JSON.parse(
            localStorage.getItem("trainerAssessments") || "[]"
        );


    const courses =
        JSON.parse(
            localStorage.getItem("trainerCourses") || "[]"
        );


    const container =
        document.getElementById("assessmentList");


    const upcoming =
        document.getElementById("upcomingAssessments");


    container.innerHTML = "";

    upcoming.innerHTML = "";


    assessments.forEach(function (assessment) {

        const course =
            courses.find(
                c => String(c.id) === String(assessment.courseId)
            );


        const deadline =
            new Date(assessment.deadline);


        container.innerHTML += `

            <div class="card">

                <h3>${assessment.title}</h3>

                <p>
                    Course:
                    ${course ? course.name : "Unknown"}
                </p>

                <p>
                    Deadline:
                    ${deadline.toLocaleString()}
                </p>

            </div>

        `;


        upcoming.innerHTML += `

            <p class="activity">

                <strong>
                    ${assessment.title}
                </strong>

                <br>

                Deadline:
                ${deadline.toLocaleString()}

            </p>

        `;

    });


    if (assessments.length === 0) {

        container.innerHTML =
            '<p class="empty">No assessments created yet.</p>';

        upcoming.innerHTML =
            '<p class="empty">No upcoming assessments.</p>';

    }
}


// ============================================================
// MATERIAL UPLOAD
// ============================================================

function uploadMaterial(event) {

    event.preventDefault();


    const file =
        document.getElementById("materialFile").files[0];


    if (!file) {

        alert("Please select a file.");

        return;
    }


    const materials =
        JSON.parse(
            localStorage.getItem("trainerMaterials") || "[]"
        );


    const material = {

        id: Date.now(),

        title:
            document.getElementById("materialTitle").value,

        courseId:
            document.getElementById("materialCourse").value,

        fileName:
            file.name

    };


    materials.push(material);


    localStorage.setItem(
        "trainerMaterials",
        JSON.stringify(materials)
    );


    event.target.reset();

    loadMaterials();

    updateStats();

    addActivity(
        "Uploaded material: " + material.title
    );


    alert(
        "Material added to the trainer library.\n\n" +
        "Actual server upload will be connected later."
    );
}


function loadMaterials() {

    const materials =
        JSON.parse(
            localStorage.getItem("trainerMaterials") || "[]"
        );


    const container =
        document.getElementById("materialList");


    container.innerHTML = "";


    materials.forEach(function (material) {

        container.innerHTML += `

            <p class="activity">

                <strong>
                    ${material.title}
                </strong>

                <br>

                File:
                ${material.fileName}

            </p>

        `;

    });


    if (materials.length === 0) {

        container.innerHTML =
            '<p class="empty">No materials uploaded.</p>';

    }
}


// ============================================================
// RESOURCE LIBRARY
// ============================================================

function addResource() {

    const title =
        prompt("Enter resource title:");

    if (!title) return;


    const url =
        prompt("Enter resource URL:");

    if (!url) return;


    const resources =
        JSON.parse(
            localStorage.getItem("trainerResources") || "[]"
        );


    resources.push({

        id: Date.now(),

        title: title,

        url: url

    });


    localStorage.setItem(
        "trainerResources",
        JSON.stringify(resources)
    );


    loadResources();

    addActivity(
        "Added resource: " + title
    );
}


function loadResources() {

    const resources =
        JSON.parse(
            localStorage.getItem("trainerResources") || "[]"
        );


    const container =
        document.getElementById("resourceList");


    container.innerHTML = "";


    resources.forEach(function (resource) {

        container.innerHTML += `

            <div class="resource-card">

                <h3>
                    ${resource.title}
                </h3>

                <br>

                <a
                    href="${resource.url}"
                    target="_blank"
                >
                    Open Resource
                </a>

            </div>

        `;

    });


    if (resources.length === 0) {

        container.innerHTML =
            '<p class="empty">No resources added.</p>';

    }
}


// ============================================================
// PARTICIPATION
// ============================================================

function loadParticipation() {

    const trainees = [

        {
            name: "Aarav Sharma",
            course: "Web Development",
            attendance: "92%",
            activities: "18/20",
            status: "Active"
        },

        {
            name: "Priya Singh",
            course: "Web Development",
            attendance: "85%",
            activities: "16/20",
            status: "Active"
        },

        {
            name: "Rahul Kumar",
            course: "Data Science",
            attendance: "76%",
            activities: "13/20",
            status: "Needs Attention"
        }

    ];


    const table =
        document.getElementById("participationTable");


    table.innerHTML = "";


    trainees.forEach(function (trainee) {

        table.innerHTML += `

            <tr>

                <td>${trainee.name}</td>

                <td>${trainee.course}</td>

                <td>${trainee.attendance}</td>

                <td>${trainee.activities}</td>

                <td>${trainee.status}</td>

            </tr>

        `;

    });
}


// ============================================================
// PERFORMANCE
// ============================================================

function loadPerformance() {

    const performance = [

        {
            name: "Aarav Sharma",
            course: "Web Development",
            assessment: "JavaScript Basics",
            score: "88%",
            level: "Excellent"
        },

        {
            name: "Priya Singh",
            course: "Web Development",
            assessment: "JavaScript Basics",
            score: "76%",
            level: "Good"
        },

        {
            name: "Rahul Kumar",
            course: "Data Science",
            assessment: "Python Basics",
            score: "54%",
            level: "Needs Improvement"
        }

    ];


    const table =
        document.getElementById("performanceTable");


    table.innerHTML = "";


    performance.forEach(function (student) {

        table.innerHTML += `

            <tr>

                <td>${student.name}</td>

                <td>${student.course}</td>

                <td>${student.assessment}</td>

                <td>${student.score}</td>

                <td>${student.level}</td>

            </tr>

        `;

    });
}


// ============================================================
// DASHBOARD STATS
// ============================================================

function updateStats() {

    const courses =
        JSON.parse(
            localStorage.getItem("trainerCourses") || "[]"
        );


    const assessments =
        JSON.parse(
            localStorage.getItem("trainerAssessments") || "[]"
        );


    const materials =
        JSON.parse(
            localStorage.getItem("trainerMaterials") || "[]"
        );


    document.getElementById("courseCount").innerText =
        courses.length;


    document.getElementById("assessmentCount").innerText =
        assessments.length;


    document.getElementById("materialCount").innerText =
        materials.length;


    document.getElementById("traineeCount").innerText =
        3;
}


// ============================================================
// ACTIVITY
// ============================================================

function addActivity(message) {

    const container =
        document.getElementById("recentActivity");


    const activity =
        document.createElement("p");


    activity.className = "activity";

    activity.innerText = message;


    container.prepend(activity);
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
