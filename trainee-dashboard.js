// ============================================================
// CAPACITY CONNECT
// TRAINEE DASHBOARD
// ============================================================


// ============================================================
// API
// ============================================================

const API_URL = "http://127.0.0.1:8000";


// ============================================================
// CURRENT USER
// ============================================================

let currentUser = null;


// ============================================================
// LOAD USER DATA
// ============================================================

function loadUserData() {

    const storedUser =
        localStorage.getItem(
            "capacityConnectUser"
        );


    // --------------------------------------------------------
    // NO USER LOGGED IN
    // --------------------------------------------------------

    if (!storedUser) {

        window.location.href =
            "../index.html";

        return false;
    }


    let userData;


    try {

        userData =
            JSON.parse(storedUser);

    } catch (error) {

        localStorage.removeItem(
            "capacityConnectUser"
        );

        window.location.href =
            "../index.html";

        return false;
    }


    // --------------------------------------------------------
    // CHECK USER ROLE
    // --------------------------------------------------------

    if (userData.role !== "trainee") {

        alert(
            "You do not have access to the Trainee Dashboard."
        );

        window.location.href =
            "../index.html";

        return false;
    }


    currentUser =
        userData;


    // --------------------------------------------------------
    // GET USER NAME
    // --------------------------------------------------------

    const name =
        userData.name || "Trainee";


    // --------------------------------------------------------
    // UPDATE USER NAMES
    // --------------------------------------------------------

    const nameElements = [

        document.getElementById(
            "sidebarName"
        ),

        document.getElementById(
            "topName"
        ),

        document.getElementById(
            "welcomeName"
        ),

        document.getElementById(
            "profileName"
        )

    ];


    nameElements.forEach(
        function (element) {

            if (element) {

                element.textContent =
                    name;

            }

        }
    );


    // --------------------------------------------------------
    // UPDATE AVATAR INITIALS
    // --------------------------------------------------------

    const avatars =
        document.querySelectorAll(
            ".avatar, .profile-avatar"
        );


    const initials =
        name
            .trim()
            .split(/\s+/)
            .map(
                function (word) {

                    return word[0];

                }
            )
            .join("")
            .substring(0, 2)
            .toUpperCase();


    avatars.forEach(
        function (avatar) {

            avatar.textContent =
                initials || "T";

        }
    );


    return true;

}


// ============================================================
// SHOW SECTION
// ============================================================

function showSection(
    sectionId,
    button
) {

    document
        .querySelectorAll(".page-section")
        .forEach(
            function (section) {

                section.classList.remove(
                    "active-section"
                );

            }
        );


    const section =
        document.getElementById(
            sectionId
        );


    if (section) {

        section.classList.add(
            "active-section"
        );

    }


    document
        .querySelectorAll(".nav-item")
        .forEach(
            function (item) {

                item.classList.remove(
                    "active"
                );

            }
        );


    if (button) {

        button.classList.add(
            "active"
        );

    }


    const titles = {

        dashboard:
            "Dashboard",

        courses:
            "My Courses",

        resources:
            "Learning Resources",

        assessments:
            "Assessments",

        progress:
            "My Progress",

        certificates:
            "Certificates",

        profile:
            "My Profile"

    };


    const pageTitle =
        document.getElementById(
            "pageTitle"
        );


    if (pageTitle) {

        pageTitle.textContent =
            titles[sectionId] ||
            "Dashboard";

    }


    window.scrollTo({

        top: 0,

        behavior: "smooth"

    });


    // --------------------------------------------------------
    // IMPORTANT
    // When trainee opens Courses, refresh from server.
    // --------------------------------------------------------

    if (sectionId === "courses") {

        loadTraineeCourses();

    }

}


// ============================================================
// SHOW SECTION WITHOUT NAV BUTTON
// ============================================================

function showSectionById(
    sectionId
) {

    const button =
        document.querySelector(
            `.nav-item[onclick*="'${sectionId}'"]`
        );


    showSection(
        sectionId,
        button
    );

}


// ============================================================
// LOAD COURSES FOR TRAINEE
// ============================================================
//
// This is the connection between:
// Trainer -> Database -> Trainee
// ============================================================

async function loadTraineeCourses() {

    const container =
        document.getElementById(
            "traineeCourseList"
        );


    // --------------------------------------------------------
    // If your HTML uses courseList instead, this fallback
    // allows it to work without changing the HTML immediately.
    // --------------------------------------------------------

    const actualContainer =
        container ||
        document.getElementById(
            "courseList"
        );


    if (!actualContainer) {

        console.warn(
            "Trainee course container not found. " +
            "Add id='traineeCourseList' to your course container."
        );

        return;
    }


    actualContainer.innerHTML = `

        <p class="empty">
            Loading courses...
        </p>

    `;


    try {

        const response =
            await fetch(
                `${API_URL}/api/trainee/courses`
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
            "Courses available to trainee:",
            courses
        );


        // ----------------------------------------------------
        // NO COURSES
        // ----------------------------------------------------

        if (courses.length === 0) {

            actualContainer.innerHTML = `

                <div class="empty">

                    <h3>
                        No courses available
                    </h3>

                    <p>
                        Courses created by trainers
                        will appear here.
                    </p>

                </div>

            `;

            updateTraineeCourseCount(0);

            return;

        }


        // ----------------------------------------------------
        // DISPLAY COURSES
        // ----------------------------------------------------

        actualContainer.innerHTML = "";


        courses.forEach(
            function (course) {

                actualContainer.innerHTML += `

                    <div class="course-card">

                        <h3>
                            ${escapeHTML(
                                course.title
                            )}
                        </h3>

                        <p>
                            ${escapeHTML(
                                course.description ||
                                "No description provided."
                            )}
                        </p>

                        <p>

                            <strong>
                                Trainer:
                            </strong>

                            ${escapeHTML(
                                course.trainer_name ||
                                "Trainer"
                            )}

                        </p>

                        <p>

                            <strong>
                                Duration:
                            </strong>

                            ${escapeHTML(
                                course.duration ||
                                "Not specified"
                            )}

                        </p>

                        <p>

                            <strong>
                                Course ID:
                            </strong>

                            ${escapeHTML(
                                course.course_id
                            )}

                        </p>

                        <button
                            type="button"
                            class="course-action"
                            onclick="viewCourse('${escapeAttribute(course.course_id)}')"
                        >
                            View Course
                        </button>

                    </div>

                `;

            }
        );


        updateTraineeCourseCount(
            courses.length
        );


    } catch (error) {

        console.error(
            "Trainee courses error:",
            error
        );


        actualContainer.innerHTML = `

            <div class="empty">

                <h3>
                    Unable to load courses
                </h3>

                <p>
                    Please make sure the
                    Capacity Connect server is running.
                </p>

            </div>

        `;

    }

}


// ============================================================
// COURSE COUNT
// ============================================================

function updateTraineeCourseCount(
    count
) {

    const possibleIds = [

        "courseCount",

        "myCourseCount",

        "traineeCourseCount"

    ];


    possibleIds.forEach(
        function (id) {

            const element =
                document.getElementById(
                    id
                );


            if (element) {

                element.textContent =
                    count;

            }

        }
    );

}


// ============================================================
// VIEW COURSE
// ============================================================

function viewCourse(courseId) {

    alert(
        "Course selected: " +
        courseId +
        "\n\nCourse enrollment and course content can be connected next."
    );

}


// ============================================================
// LOAD DASHBOARD COURSE PREVIEW
// ============================================================
//
// If the dashboard contains a container with
// id="dashboardCourseList", courses will also appear there.
// ============================================================

async function loadDashboardCourses() {

    const container =
        document.getElementById(
            "dashboardCourseList"
        );


    if (!container) {

        return;
    }


    try {

        const response =
            await fetch(
                `${API_URL}/api/trainee/courses`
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


        container.innerHTML = "";


        if (courses.length === 0) {

            container.innerHTML =
                `
                <p class="empty">
                    No courses available yet.
                </p>
                `;

            return;

        }


        courses.slice(0, 3).forEach(
            function (course) {

                container.innerHTML += `

                    <div class="course-card">

                        <h3>
                            ${escapeHTML(
                                course.title
                            )}
                        </h3>

                        <p>
                            ${escapeHTML(
                                course.description ||
                                ""
                            )}
                        </p>

                        <small>

                            Trainer:
                            ${escapeHTML(
                                course.trainer_name ||
                                "Trainer"
                            )}

                        </small>

                    </div>

                `;

            }
        );


    } catch (error) {

        console.error(
            "Dashboard course loading error:",
            error
        );

    }

}


// ============================================================
// LOAD ALL TRAINEE DATA
// ============================================================

async function initializeTraineeDashboard() {

    const validUser =
        loadUserData();


    if (!validUser) {

        return;
    }


    // --------------------------------------------------------
    // Load courses immediately.
    // --------------------------------------------------------

    await loadTraineeCourses();


    // --------------------------------------------------------
    // Load dashboard preview if present.
    // --------------------------------------------------------

    await loadDashboardCourses();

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
// INITIALIZE DASHBOARD
// ============================================================

document.addEventListener(
    "DOMContentLoaded",
    function () {

        initializeTraineeDashboard();

    }
);
