// ============================================================
// CAPACITY CONNECT
// TRAINER DASHBOARD
// ============================================================


// ============================================================
// API
// ============================================================

const API_URL = "http://127.0.0.1:8000";


// ============================================================
// GET LOGGED-IN USER
// ============================================================

const storedUser =
    localStorage.getItem("capacityConnectUser");

let currentUser = null;

if (storedUser) {

    try {

        currentUser =
            JSON.parse(storedUser);

    } catch (error) {

        localStorage.removeItem(
            "capacityConnectUser"
        );

        currentUser = null;
    }
}


// ============================================================
// INITIALIZE DASHBOARD
// ============================================================

document.addEventListener(
    "DOMContentLoaded",
    function () {

        if (!currentUser) {

            window.location.href =
                "../index.html";

            return;
        }

        if (currentUser.role !== "trainer") {

            alert(
                "You do not have access to the Trainer Dashboard."
            );

            window.location.href =
                "../index.html";

            return;
        }

        loadTrainerProfile();

        loadCourses();

        loadAssessments();

        loadMaterials();

        loadResources();

        loadParticipation();

        loadPerformance();

        updateStats();

    }
);


// ============================================================
// SECTION NAVIGATION
// ============================================================

function showSection(sectionId) {

    document
        .querySelectorAll(".dashboard-section")
        .forEach(function (section) {

            section.classList.remove(
                "active-section"
            );

        });

    const selectedSection =
        document.getElementById(
            sectionId
        );

    if (selectedSection) {

        selectedSection.classList.add(
            "active-section"
        );

    }

    document
        .querySelectorAll(".nav-item")
        .forEach(function (button) {

            button.classList.remove(
                "active"
            );

        });

    const selectedButton =
        document.querySelector(
            `.nav-item[onclick="showSection('${sectionId}')"]`
        );

    if (selectedButton) {

        selectedButton.classList.add(
            "active"
        );

    }

}


// ============================================================
// PROFILE
// ============================================================

function loadTrainerProfile() {

    if (!currentUser) {

        return;
    }

    const name =
        currentUser.name || "Trainer";

    const email =
        currentUser.email || "";

    const trainerName =
        document.getElementById(
            "trainerName"
        );

    if (trainerName) {

        trainerName.innerText =
            name;

    }

    const trainerAvatar =
        document.getElementById(
            "trainerAvatar"
        );

    if (trainerAvatar) {

        trainerAvatar.innerText =
            name
                .charAt(0)
                .toUpperCase();

    }

    const profileName =
        document.getElementById(
            "profileName"
        );

    if (profileName) {

        profileName.value =
            name;

    }

    const profileEmail =
        document.getElementById(
            "profileEmail"
        );

    if (profileEmail) {

        profileEmail.value =
            email;

    }

    const profile =
        JSON.parse(
            localStorage.getItem(
                "trainerProfile"
            ) || "{}"
        );

    const expertise =
        document.getElementById(
            "profileExpertise"
        );

    if (expertise) {

        expertise.value =
            profile.expertise || "";

    }

    const experience =
        document.getElementById(
            "profileExperience"
        );

    if (experience) {

        experience.value =
            profile.experience || "";

    }

    const about =
        document.getElementById(
            "profileAbout"
        );

    if (about) {

        about.value =
            profile.about || "";

    }

}


// ============================================================
// SAVE PROFILE
// ============================================================

function saveProfile(event) {

    event.preventDefault();

    const profile = {

        name:
            document.getElementById(
                "profileName"
            ).value,

        email:
            document.getElementById(
                "profileEmail"
            ).value,

        expertise:
            document.getElementById(
                "profileExpertise"
            ).value,

        experience:
            document.getElementById(
                "profileExperience"
            ).value,

        about:
            document.getElementById(
                "profileAbout"
            ).value

    };

    localStorage.setItem(
        "trainerProfile",
        JSON.stringify(profile)
    );

    const trainerName =
        document.getElementById(
            "trainerName"
        );

    if (trainerName) {

        trainerName.innerText =
            profile.name;

    }

    const trainerAvatar =
        document.getElementById(
            "trainerAvatar"
        );

    if (trainerAvatar) {

        trainerAvatar.innerText =
            profile.name
                .charAt(0)
                .toUpperCase();

    }

    alert(
        "Trainer profile saved successfully."
    );

}


// ============================================================
// COURSE MODAL
// ============================================================

function openCourseModal() {

    const modal =
        document.getElementById(
            "courseModal"
        );

    if (modal) {

        modal.style.display =
            "flex";

    }

}


function closeCourseModal() {

    const modal =
        document.getElementById(
            "courseModal"
        );

    if (modal) {

        modal.style.display =
            "none";

    }

}


// ============================================================
// CREATE COURSE
// ============================================================
//
// IMPORTANT:
// Course is now saved to the BACKEND DATABASE.
// It is NOT saved to localStorage anymore.
// ============================================================

async function createCourse(event) {

    event.preventDefault();

    const courseNameElement =
        document.getElementById(
            "courseName"
        );

    const courseDescriptionElement =
        document.getElementById(
            "courseDescription"
        );

    const courseDurationElement =
        document.getElementById(
            "courseDuration"
        );

    if (!courseNameElement) {

        alert(
            "Course name field was not found."
        );

        return;
    }

    const title =
        courseNameElement.value.trim();

    const description =
        courseDescriptionElement
            ? courseDescriptionElement.value.trim()
            : "";

    const duration =
        courseDurationElement
            ? courseDurationElement.value.trim()
            : "";

    if (!title) {

        alert(
            "Please enter a course name."
        );

        return;
    }

    if (!currentUser || !currentUser.user_id) {

        alert(
            "Trainer information is missing. Please login again."
        );

        return;
    }


    // --------------------------------------------------------
    // SEND COURSE TO FASTAPI
    // --------------------------------------------------------

    try {

        const response =
            await fetch(
                `${API_URL}/api/courses`,
                {

                    method: "POST",

                    headers: {

                        "Content-Type":
                            "application/json"

                    },

                    body:
                        JSON.stringify({

                            title:
                                title,

                            description:
                                description,

                            duration:
                                duration,

                            trainer_id:
                                currentUser.user_id

                        })

                }
            );


        const data =
            await response.json();


        // ----------------------------------------------------
        // BACKEND ERROR
        // ----------------------------------------------------

        if (!response.ok) {

            throw new Error(
                data.detail ||
                "Unable to create course."
            );

        }


        // ----------------------------------------------------
        // SUCCESS
        // ----------------------------------------------------

        if (event.target) {

            event.target.reset();

        }

        closeCourseModal();


        // Reload courses from database

        await loadCourses();

        updateStats();


        addActivity(
            "Created course: " +
            data.course.title
        );


        alert(
            "Course created successfully.\n\n" +
            "Course ID: " +
            data.course.course_id
        );

    } catch (error) {

        console.error(
            "Create course error:",
            error
        );

        alert(
            "Failed to create course.\n\n" +
            error.message
        );

    }

}


// ============================================================
// LOAD TRAINER COURSES
// ============================================================
//
// Courses are now loaded from SQLite through FastAPI.
// ============================================================

async function loadCourses() {

    if (!currentUser || !currentUser.user_id) {

        return [];
    }

    try {

        const response =
            await fetch(
                `${API_URL}/api/trainer/courses?trainer_id=${encodeURIComponent(currentUser.user_id)}`
            );


        const data =
            await response.json();


        if (!response.ok) {

            throw new Error(
                data.detail ||
                "Unable to load courses."
            );

        }


        const courses =
            data.courses || [];


        console.log(
            "Trainer courses from database:",
            courses
        );


        // ----------------------------------------------------
        // COURSE LIST
        // ----------------------------------------------------

        const container =
            document.getElementById(
                "courseList"
            );


        if (container) {

            container.innerHTML = "";


            courses.forEach(
                function (course) {

                    container.innerHTML += `

                        <div class="course-card">

                            <h3>
                                ${escapeHTML(course.title)}
                            </h3>

                            <p>
                                ${escapeHTML(course.description || "")}
                            </p>

                            <strong>
                                Duration:
                                ${escapeHTML(
                                    course.duration ||
                                    "Not specified"
                                )}
                            </strong>

                            <p>
                                Course ID:
                                ${escapeHTML(course.course_id)}
                            </p>

                        </div>

                    `;

                }
            );


            if (courses.length === 0) {

                container.innerHTML =
                    '<p class="empty">No courses created yet.</p>';

            }

        }


        // ----------------------------------------------------
        // POPULATE COURSE SELECTS
        // ----------------------------------------------------

        populateCourseSelect(
            "materialCourse",
            courses
        );


        populateCourseSelect(
            "assessmentCourse",
            courses
        );


        return courses;

    } catch (error) {

        console.error(
            "Load courses error:",
            error
        );


        const container =
            document.getElementById(
                "courseList"
            );


        if (container) {

            container.innerHTML =
                `
                <p class="empty">
                    Unable to load courses from server.
                    Please make sure the FastAPI server is running.
                </p>
                `;

        }


        return [];

    }

}


// ============================================================
// POPULATE COURSE DROPDOWN
// ============================================================

function populateCourseSelect(
    selectId,
    courses
) {

    const select =
        document.getElementById(
            selectId
        );

    if (!select) {

        console.log(
            selectId +
            " dropdown not found on this page."
        );

        return;
    }

    select.innerHTML = "";


    if (
        !courses ||
        courses.length === 0
    ) {

        select.innerHTML = `

            <option value="">
                No courses available - create a course first
            </option>

        `;

        select.disabled = true;

        return;
    }


    select.disabled = false;


    select.innerHTML = `

        <option value="">
            Select Course
        </option>

    `;


    courses.forEach(
        function (course) {

            const option =
                document.createElement(
                    "option"
                );


            // IMPORTANT:
            // Backend course ID is used here.

            option.value =
                course.course_id;


            option.textContent =
                course.title;


            select.appendChild(
                option
            );

        }
    );

}


// ============================================================
// ASSESSMENTS
// ============================================================

function openAssessmentModal() {

    const modal =
        document.getElementById(
            "assessmentModal"
        );

    if (!modal) {

        alert(
            "Assessment modal was not found."
        );

        return;
    }


    loadCourses().then(
        function (courses) {

            if (
                !courses ||
                courses.length === 0
            ) {

                alert(
                    "You cannot create an assessment yet.\n\n" +
                    "Please create a course first."
                );

                return;
            }

            modal.style.display =
                "flex";

        }
    );

}


function closeAssessmentModal() {

    const modal =
        document.getElementById(
            "assessmentModal"
        );

    if (modal) {

        modal.style.display =
            "none";

    }

}


// ============================================================
// CREATE ASSESSMENT
// ============================================================

function createAssessment(event) {

    event.preventDefault();


    const titleElement =
        document.getElementById(
            "assessmentTitle"
        );

    const courseElement =
        document.getElementById(
            "assessmentCourse"
        );

    const deadlineElement =
        document.getElementById(
            "assessmentDeadline"
        );

    const questionsElement =
        document.getElementById(
            "assessmentQuestions"
        );


    if (!titleElement) {

        alert(
            "Assessment title field was not found."
        );

        return;
    }


    if (!courseElement) {

        alert(
            "Course selection field was not found."
        );

        return;
    }


    const title =
        titleElement.value.trim();


    if (!title) {

        alert(
            "Please enter an assessment title."
        );

        return;
    }


    const courseId =
        courseElement.value;


    if (!courseId) {

        alert(
            "Please select a course."
        );

        return;
    }


    // --------------------------------------------------------
    // Get courses from backend
    // --------------------------------------------------------

    fetch(
        `${API_URL}/api/trainer/courses?trainer_id=${encodeURIComponent(currentUser.user_id)}`
    )
        .then(
            function (response) {

                return response.json();

            }
        )
        .then(
            function (data) {

                if (!data.success) {

                    throw new Error(
                        data.detail ||
                        "Unable to load courses."
                    );

                }


                const courses =
                    data.courses || [];


                const selectedCourse =
                    courses.find(
                        function (course) {

                            return String(
                                course.course_id
                            ) ===
                            String(courseId);

                        }
                    );


                if (!selectedCourse) {

                    alert(
                        "The selected course could not be found."
                    );

                    return;
                }


                const assessments =
                    JSON.parse(
                        localStorage.getItem(
                            "trainerAssessments"
                        ) || "[]"
                    );


                const assessment = {

                    id:
                        Date.now(),

                    title:
                        title,

                    courseId:
                        selectedCourse.course_id,

                    courseName:
                        selectedCourse.title,

                    deadline:
                        deadlineElement
                            ? deadlineElement.value
                            : "",

                    questions:
                        questionsElement
                            ? questionsElement.value.trim()
                            : "",

                    trainerId:
                        currentUser
                            ? currentUser.user_id
                            : null,

                    createdAt:
                        new Date().toISOString()

                };


                assessments.push(
                    assessment
                );


                localStorage.setItem(
                    "trainerAssessments",
                    JSON.stringify(
                        assessments
                    )
                );


                if (event.target) {

                    event.target.reset();

                }


                closeAssessmentModal();


                loadAssessments();

                updateStats();


                addActivity(
                    "Created assessment: " +
                    assessment.title +
                    " for " +
                    selectedCourse.title
                );


                alert(
                    "Assessment created successfully.\n\n" +
                    "Course: " +
                    selectedCourse.title
                );

            }
        )
        .catch(
            function (error) {

                console.error(
                    "Assessment error:",
                    error
                );

                alert(
                    "Unable to load course information.\n\n" +
                    error.message
                );

            }
        );

}


// ============================================================
// LOAD ASSESSMENTS
// ============================================================

function loadAssessments() {

    const assessments =
        JSON.parse(
            localStorage.getItem(
                "trainerAssessments"
            ) || "[]"
        );


    const container =
        document.getElementById(
            "assessmentList"
        );


    const upcoming =
        document.getElementById(
            "upcomingAssessments"
        );


    if (container) {

        container.innerHTML = "";


        assessments.forEach(
            function (assessment) {

                const deadline =
                    assessment.deadline
                        ? new Date(
                            assessment.deadline
                        )
                        : null;


                let deadlineText =
                    "No deadline";


                if (
                    deadline &&
                    !isNaN(deadline.getTime())
                ) {

                    deadlineText =
                        deadline.toLocaleString();

                }


                container.innerHTML += `

                    <div class="card">

                        <h3>
                            ${escapeHTML(
                                assessment.title
                            )}
                        </h3>

                        <p>
                            Course:
                            ${escapeHTML(
                                assessment.courseName ||
                                "Unknown"
                            )}
                        </p>

                        <p>
                            Deadline:
                            ${escapeHTML(
                                deadlineText
                            )}
                        </p>

                    </div>

                `;

            }
        );


        if (assessments.length === 0) {

            container.innerHTML =
                '<p class="empty">No assessments created yet.</p>';

        }

    }


    if (upcoming) {

        upcoming.innerHTML = "";


        assessments.forEach(
            function (assessment) {

                const deadline =
                    assessment.deadline
                        ? new Date(
                            assessment.deadline
                        )
                        : null;


                let deadlineText =
                    "No deadline";


                if (
                    deadline &&
                    !isNaN(deadline.getTime())
                ) {

                    deadlineText =
                        deadline.toLocaleString();

                }


                upcoming.innerHTML += `

                    <p class="activity">

                        <strong>
                            ${escapeHTML(
                                assessment.title
                            )}
                        </strong>

                        <br>

                        Deadline:
                        ${escapeHTML(
                            deadlineText
                        )}

                    </p>

                `;

            }
        );


        if (assessments.length === 0) {

            upcoming.innerHTML =
                '<p class="empty">No upcoming assessments.</p>';

        }

    }

}


// ============================================================
// MATERIALS
// ============================================================

function uploadMaterial(event) {

    event.preventDefault();

    const file =
        document.getElementById(
            "materialFile"
        ).files[0];


    if (!file) {

        alert(
            "Please select a file."
        );

        return;
    }


    const materials =
        JSON.parse(
            localStorage.getItem(
                "trainerMaterials"
            ) || "[]"
        );


    const material = {

        id:
            Date.now(),

        title:
            document.getElementById(
                "materialTitle"
            ).value,

        courseId:
            document.getElementById(
                "materialCourse"
            ).value,

        fileName:
            file.name

    };


    if (!material.courseId) {

        alert(
            "Please select a course."
        );

        return;
    }


    materials.push(
        material
    );


    localStorage.setItem(
        "trainerMaterials",
        JSON.stringify(
            materials
        )
    );


    event.target.reset();

    loadMaterials();

    updateStats();


    addActivity(
        "Uploaded material: " +
        material.title
    );


    alert(
        "Material added to the trainer library.\n\n" +
        "Actual server upload will be connected later."
    );

}


function loadMaterials() {

    const materials =
        JSON.parse(
            localStorage.getItem(
                "trainerMaterials"
            ) || "[]"
        );


    const container =
        document.getElementById(
            "materialList"
        );


    if (!container) {

        return;
    }


    container.innerHTML = "";


    materials.forEach(
        function (material) {

            container.innerHTML += `

                <p class="activity">

                    <strong>
                        ${escapeHTML(
                            material.title
                        )}
                    </strong>

                    <br>

                    File:
                    ${escapeHTML(
                        material.fileName
                    )}

                </p>

            `;

        }
    );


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
        prompt(
            "Enter resource title:"
        );


    if (!title) {

        return;
    }


    const url =
        prompt(
            "Enter resource URL:"
        );


    if (!url) {

        return;
    }


    const resources =
        JSON.parse(
            localStorage.getItem(
                "trainerResources"
            ) || "[]"
        );


    resources.push({

        id:
            Date.now(),

        title:
            title,

        url:
            url

    });


    localStorage.setItem(
        "trainerResources",
        JSON.stringify(resources)
    );


    loadResources();


    addActivity(
        "Added resource: " +
        title
    );

}


function loadResources() {

    const resources =
        JSON.parse(
            localStorage.getItem(
                "trainerResources"
            ) || "[]"
        );


    const container =
        document.getElementById(
            "resourceList"
        );


    if (!container) {

        return;
    }


    container.innerHTML = "";


    resources.forEach(
        function (resource) {

            container.innerHTML += `

                <div class="resource-card">

                    <h3>
                        ${escapeHTML(
                            resource.title
                        )}
                    </h3>

                    <br>

                    <a
                        href="${escapeAttribute(
                            resource.url
                        )}"
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        Open Resource
                    </a>

                </div>

            `;

        }
    );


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
            name:
                "Aarav Sharma",

            course:
                "Web Development",

            attendance:
                "92%",

            activities:
                "18/20",

            status:
                "Active"
        },

        {
            name:
                "Priya Singh",

            course:
                "Web Development",

            attendance:
                "85%",

            activities:
                "16/20",

            status:
                "Active"
        },

        {
            name:
                "Rahul Kumar",

            course:
                "Data Science",

            attendance:
                "76%",

            activities:
                "13/20",

            status:
                "Needs Attention"
        }

    ];


    const table =
        document.getElementById(
            "participationTable"
        );


    if (!table) {

        return;
    }


    table.innerHTML = "";


    trainees.forEach(
        function (trainee) {

            table.innerHTML += `

                <tr>

                    <td>
                        ${escapeHTML(
                            trainee.name
                        )}
                    </td>

                    <td>
                        ${escapeHTML(
                            trainee.course
                        )}
                    </td>

                    <td>
                        ${escapeHTML(
                            trainee.attendance
                        )}
                    </td>

                    <td>
                        ${escapeHTML(
                            trainee.activities
                        )}
                    </td>

                    <td>
                        ${escapeHTML(
                            trainee.status
                        )}
                    </td>

                </tr>

            `;

        }
    );

}


// ============================================================
// PERFORMANCE
// ============================================================

function loadPerformance() {

    const performance = [

        {
            name:
                "Aarav Sharma",

            course:
                "Web Development",

            assessment:
                "JavaScript Basics",

            score:
                "88%",

            level:
                "Excellent"
        },

        {
            name:
                "Priya Singh",

            course:
                "Web Development",

            assessment:
                "JavaScript Basics",

            score:
                "76%",

            level:
                "Good"
        },

        {
            name:
                "Rahul Kumar",

            course:
                "Data Science",

            assessment:
                "Python Basics",

            score:
                "54%",

            level:
                "Needs Improvement"
        }

    ];


    const table =
        document.getElementById(
            "performanceTable"
        );


    if (!table) {

        return;
    }


    table.innerHTML = "";


    performance.forEach(
        function (student) {

            table.innerHTML += `

                <tr>

                    <td>
                        ${escapeHTML(
                            student.name
                        )}
                    </td>

                    <td>
                        ${escapeHTML(
                            student.course
                        )}
                    </td>

                    <td>
                        ${escapeHTML(
                            student.assessment
                        )}
                    </td>

                    <td>
                        ${escapeHTML(
                            student.score
                        )}
                    </td>

                    <td>
                        ${escapeHTML(
                            student.level
                        )}
                    </td>

                </tr>

            `;

        }
    );

}


// ============================================================
// DASHBOARD STATS
// ============================================================

async function updateStats() {

    const assessments =
        JSON.parse(
            localStorage.getItem(
                "trainerAssessments"
            ) || "[]"
        );


    const materials =
        JSON.parse(
            localStorage.getItem(
                "trainerMaterials"
            ) || "[]"
        );


    let courses = [];


    try {

        const response =
            await fetch(
                `${API_URL}/api/trainer/courses?trainer_id=${encodeURIComponent(currentUser.user_id)}`
            );


        const data =
            await response.json();


        if (response.ok) {

            courses =
                data.courses || [];

        }

    } catch (error) {

        console.error(
            "Unable to load course statistics:",
            error
        );

    }


    const courseCount =
        document.getElementById(
            "courseCount"
        );


    if (courseCount) {

        courseCount.innerText =
            courses.length;

    }


    const assessmentCount =
        document.getElementById(
            "assessmentCount"
        );


    if (assessmentCount) {

        assessmentCount.innerText =
            assessments.length;

    }


    const materialCount =
        document.getElementById(
            "materialCount"
        );


    if (materialCount) {

        materialCount.innerText =
            materials.length;

    }


    const traineeCount =
        document.getElementById(
            "traineeCount"
        );


    if (traineeCount) {

        traineeCount.innerText =
            "3";

    }

}


// ============================================================
// ACTIVITY
// ============================================================

function addActivity(message) {

    const container =
        document.getElementById(
            "recentActivity"
        );


    if (!container) {

        return;
    }


    const activity =
        document.createElement(
            "p"
        );


    activity.className =
        "activity";


    activity.innerText =
        message;


    container.prepend(
        activity
    );

}


// ============================================================
// SAFE HTML
// ============================================================

function escapeHTML(value) {

    if (
        value === null ||
        value === undefined
    ) {

        return "";

    }


    return String(value)

        .replace(
            /&/g,
            "&amp;"
        )

        .replace(
            /</g,
            "&lt;"
        )

        .replace(
            />/g,
            "&gt;"
        )

        .replace(
            /"/g,
            "&quot;"
        )

        .replace(
            /'/g,
            "&#039;"
        );

}


function escapeAttribute(value) {

    return escapeHTML(value);

}


// ============================================================
// LOGOUT
// ============================================================

function logout() {

    localStorage.removeItem(
        "capacityConnectUser"
    );


    window.location.href =
        "../index.html";

}
