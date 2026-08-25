// ============================================================
// CAPACITY CONNECT
// TRAINEE DASHBOARD
// ============================================================


// ------------------------------------------------------------
// LOAD USER DATA
// ------------------------------------------------------------

function loadUserData() {

    const userData =
        JSON.parse(
            localStorage.getItem("capacityConnectUser")
        );

    if (!userData) {
        return;
    }


    const name =
        userData.name || "Trainee";


    const nameElements = [

        document.getElementById("sidebarName"),

        document.getElementById("topName"),

        document.getElementById("welcomeName"),

        document.getElementById("profileName")

    ];


    nameElements.forEach(function (element) {

        if (element) {
            element.textContent = name;
        }

    });


    // Update avatar initials

    const avatars =
        document.querySelectorAll(".avatar, .profile-avatar");


    const initials =
        name
            .split(" ")
            .map(word => word[0])
            .join("")
            .substring(0, 2)
            .toUpperCase();


    avatars.forEach(function (avatar) {

        avatar.textContent =
            initials || "T";

    });

}


// ------------------------------------------------------------
// SHOW SECTION
// ------------------------------------------------------------

function showSection(sectionId, button) {


    // Hide all sections

    document
        .querySelectorAll(".page-section")
        .forEach(function (section) {

            section.classList.remove(
                "active-section"
            );

        });


    // Show selected section

    const section =
        document.getElementById(sectionId);


    if (section) {

        section.classList.add(
            "active-section"
        );

    }


    // Remove active navigation state

    document
        .querySelectorAll(".nav-item")
        .forEach(function (item) {

            item.classList.remove("active");

        });


    // Add active state

    if (button) {

        button.classList.add("active");

    }


    // Update page title

    const titles = {

        dashboard: "Dashboard",

        courses: "My Courses",

        resources: "Learning Resources",

        assessments: "Assessments",

        progress: "My Progress",

        certificates: "Certificates",

        profile: "My Profile"

    };


    const pageTitle =
        document.getElementById("pageTitle");


    if (pageTitle) {

        pageTitle.textContent =
            titles[sectionId] || "Dashboard";

    }


    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

}


// ------------------------------------------------------------
// SHOW SECTION WITHOUT NAV BUTTON
// ------------------------------------------------------------

function showSectionById(sectionId) {

    const button =
        document.querySelector(
            `.nav-item[onclick*="'${sectionId}'"]`
        );


    showSection(
        sectionId,
        button
    );

}


// ------------------------------------------------------------
// LOGOUT
// ------------------------------------------------------------

function logout() {

    localStorage.removeItem(
        "capacityConnectUser"
    );

    window.location.href =
        "index.html";

}


// ------------------------------------------------------------
// INITIALIZE
// ------------------------------------------------------------

document.addEventListener(
    "DOMContentLoaded",
    function () {

        loadUserData();

    }
);
