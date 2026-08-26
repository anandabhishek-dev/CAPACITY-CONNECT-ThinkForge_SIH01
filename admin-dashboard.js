// ============================================================
// CAPACITY CONNECT - ADMIN DASHBOARD
// ============================================================

const API_URL = "http://127.0.0.1:8000";


// ============================================================
// CHECK ADMIN LOGIN
// ============================================================

const loggedInUser =
    JSON.parse(
        localStorage.getItem("capacityConnectUser")
    );

if (
    !loggedInUser ||
    loggedInUser.role !== "admin"
) {
    alert("Admin access required.");

    window.location.href =
        "../index.html";
}


// ============================================================
// PAGE LOAD
// ============================================================

document.addEventListener(
    "DOMContentLoaded",
    function () {

        console.log(
            "Admin dashboard loaded."
        );

        // Load admin information
        loadAdminInfo();

        // Load users from database
        loadUsers();

    }
);


// ============================================================
// LOAD ADMIN INFORMATION
// ============================================================

function loadAdminInfo() {

    if (!loggedInUser) {
        return;
    }

    const adminName =
        document.getElementById(
            "adminName"
        );

    const adminAvatar =
        document.getElementById(
            "adminAvatar"
        );


    if (adminName) {

        adminName.textContent =
            loggedInUser.name ||
            "Administrator";

    }


    if (adminAvatar) {

        const name =
            loggedInUser.name ||
            "Administrator";

        adminAvatar.textContent =
            name
                .charAt(0)
                .toUpperCase();

    }

}


// ============================================================
// SIDEBAR SECTION NAVIGATION
// ============================================================

function showSection(sectionId) {

    console.log(
        "Opening section:",
        sectionId
    );


    // --------------------------------------------------------
    // Get all dashboard sections
    // --------------------------------------------------------

    const sections =
        document.querySelectorAll(
            ".dashboard-section"
        );


    // --------------------------------------------------------
    // Hide all sections
    // --------------------------------------------------------

    sections.forEach(
        function (section) {

            section.classList.remove(
                "active-section"
            );

        }
    );


    // --------------------------------------------------------
    // Show selected section
    // --------------------------------------------------------

    const selectedSection =
        document.getElementById(
            sectionId
        );


    if (selectedSection) {

        selectedSection.classList.add(
            "active-section"
        );

    }
    else {

        console.error(
            "Section not found:",
            sectionId
        );

        return;

    }


    // --------------------------------------------------------
    // Update sidebar active button
    // --------------------------------------------------------

    const navItems =
        document.querySelectorAll(
            ".nav-item"
        );


    navItems.forEach(
        function (button) {

            button.classList.remove(
                "active"
            );

        }
    );


    // Find the button that opened this section
    navItems.forEach(
        function (button) {

            const onclickValue =
                button.getAttribute(
                    "onclick"
                );


            if (
                onclickValue &&
                onclickValue.includes(
                    `'${sectionId}'`
                )
            ) {

                button.classList.add(
                    "active"
                );

            }

        }
    );

}


// ============================================================
// LOAD ALL USERS
// ============================================================

async function loadUsers() {

    try {

        console.log(
            "Loading users from:",
            `${API_URL}/api/admin/users`
        );


        const response =
            await fetch(
                `${API_URL}/api/admin/users`
            );


        const data =
            await response.json();


        if (!response.ok) {

            throw new Error(
                data.detail ||
                "Unable to load users."
            );

        }


        console.log(
            "Users received:",
            data.users
        );


        displayUsers(
            data.users
        );


        updateStatistics(
            data.users
        );


        // Also populate trainers and trainees
        displayTrainers(
            data.users
        );

        displayTrainees(
            data.users
        );

    }


    catch (error) {

        console.error(
            "Load users error:",
            error
        );


        alert(
            "Unable to load users.\n\n" +
            "Make sure the FastAPI backend is running."
        );

    }

}


// ============================================================
// DISPLAY USERS
// ============================================================

function displayUsers(users) {

    console.log(
        "Displaying users:",
        users
    );


    const tableBody =
        document.getElementById(
            "usersTableBody"
        );


    if (!tableBody) {

        console.warn(
            "usersTableBody not found."
        );

        return;

    }


    tableBody.innerHTML = "";


    if (
        !users ||
        users.length === 0
    ) {

        tableBody.innerHTML = `

            <tr>

                <td
                    colspan="6"
                    style="text-align:center;"
                >
                    No users found.
                </td>

            </tr>

        `;

        return;

    }


    users.forEach(
        function (user) {

            const row =
                document.createElement(
                    "tr"
                );


            row.innerHTML = `

                <td>
                    ${escapeHTML(user.user_id)}
                </td>

                <td>
                    ${escapeHTML(user.name)}
                </td>

                <td>
                    ${escapeHTML(user.email)}
                </td>

                <td>
                    ${escapeHTML(user.role)}
                </td>

                <td>
                    ${escapeHTML(user.status)}
                </td>

                <td>

                    <button
                        onclick="approveUser('${user.user_id}')"
                    >
                        Approve
                    </button>

                    <button
                        onclick="rejectUser('${user.user_id}')"
                    >
                        Reject
                    </button>

                    <button
                        onclick="changeRole('${user.user_id}')"
                    >
                        Change Role
                    </button>

                </td>

            `;


            tableBody.appendChild(
                row
            );

        }
    );

}


// ============================================================
// SEARCH USERS
// ============================================================

function searchUsers() {

    const searchInput =
        document.getElementById(
            "userSearch"
        );


    if (!searchInput) {
        return;
    }


    const searchText =
        searchInput.value
            .toLowerCase()
            .trim();


    const rows =
        document.querySelectorAll(
            "#usersTableBody tr"
        );


    rows.forEach(
        function (row) {

            const rowText =
                row.textContent
                    .toLowerCase();


            if (
                rowText.includes(
                    searchText
                )
            ) {

                row.style.display =
                    "";

            }
            else {

                row.style.display =
                    "none";

            }

        }
    );

}


// ============================================================
// APPROVE USER
// ============================================================

async function approveUser(userId) {

    if (
        !confirm(
            "Approve this user?"
        )
    ) {

        return;

    }


    try {

        const response =
            await fetch(
                `${API_URL}/api/admin/users/${userId}/approve`,
                {
                    method: "PUT"
                }
            );


        const data =
            await response.json();


        if (!response.ok) {

            throw new Error(
                data.detail ||
                "Unable to approve user."
            );

        }


        alert(
            "User approved successfully."
        );


        await loadUsers();

    }


    catch (error) {

        console.error(
            "Approve error:",
            error
        );


        alert(
            error.message
        );

    }

}


// ============================================================
// REJECT USER
// ============================================================

async function rejectUser(userId) {

    if (
        !confirm(
            "Reject this user?"
        )
    ) {

        return;

    }


    try {

        const response =
            await fetch(
                `${API_URL}/api/admin/users/${userId}/reject`,
                {
                    method: "PUT"
                }
            );


        const data =
            await response.json();


        if (!response.ok) {

            throw new Error(
                data.detail ||
                "Unable to reject user."
            );

        }


        alert(
            "User rejected successfully."
        );


        await loadUsers();

    }


    catch (error) {

        console.error(
            "Reject error:",
            error
        );


        alert(
            error.message
        );

    }

}


// ============================================================
// CHANGE ROLE
// ============================================================

async function changeRole(userId) {

    const newRole =
        prompt(
            "Enter new role:\n\n" +
            "trainee\n" +
            "trainer\n" +
            "admin"
        );


    if (!newRole) {

        return;

    }


    const role =
        newRole
            .toLowerCase()
            .trim();


    if (
        ![
            "trainee",
            "trainer",
            "admin"
        ].includes(role)
    ) {

        alert(
            "Invalid role.\n\n" +
            "Use trainee, trainer or admin."
        );

        return;

    }


    try {

        const response =
            await fetch(
                `${API_URL}/api/admin/users/${userId}/role?role=${encodeURIComponent(role)}`,
                {
                    method: "PUT"
                }
            );


        const data =
            await response.json();


        if (!response.ok) {

            throw new Error(
                data.detail ||
                "Unable to change role."
            );

        }


        alert(
            "User role updated successfully."
        );


        await loadUsers();

    }


    catch (error) {

        console.error(
            "Change role error:",
            error
        );


        alert(
            error.message
        );

    }

}


// ============================================================
// STATISTICS
// ============================================================

function updateStatistics(users) {

    const totalUsers =
        users.length;


    const trainees =
        users.filter(
            user =>
                user.role === "trainee"
        ).length;


    const trainers =
        users.filter(
            user =>
                user.role === "trainer"
        ).length;


    const pending =
        users.filter(
            user =>
                user.status === "pending"
        ).length;


    const approved =
        users.filter(
            user =>
                user.status === "approved"
        ).length;


    const rejected =
        users.filter(
            user =>
                user.status === "rejected"
        ).length;


    console.log(
        "Statistics:",
        {
            totalUsers,
            trainees,
            trainers,
            pending,
            approved,
            rejected
        }
    );


    setText(
        "totalUsers",
        totalUsers
    );


    setText(
        "totalTrainees",
        trainees
    );


    setText(
        "totalTrainers",
        trainers
    );


    setText(
        "pendingUsers",
        pending
    );


    setText(
        "approvedUsers",
        approved
    );


    setText(
        "rejectedUsers",
        rejected
    );

}


// ============================================================
// DISPLAY TRAINERS
// ============================================================

function displayTrainers(users) {

    const tableBody =
        document.getElementById(
            "trainersTable"
        );


    if (!tableBody) {
        return;
    }


    tableBody.innerHTML = "";


    const trainers =
        users.filter(
            user =>
                user.role === "trainer"
        );


    trainers.forEach(
        function (user) {

            const row =
                document.createElement(
                    "tr"
                );


            row.innerHTML = `

                <td>
                    ${escapeHTML(user.name)}
                </td>

                <td>
                    ${escapeHTML(user.email)}
                </td>

                <td>
                    ${escapeHTML(user.status)}
                </td>

                <td>
                    <button
                        onclick="changeRole('${user.user_id}')"
                    >
                        Change Role
                    </button>
                </td>

            `;


            tableBody.appendChild(
                row
            );

        }
    );

}


// ============================================================
// DISPLAY TRAINEES
// ============================================================

function displayTrainees(users) {

    const tableBody =
        document.getElementById(
            "traineesTable"
        );


    if (!tableBody) {
        return;
    }


    tableBody.innerHTML = "";


    const trainees =
        users.filter(
            user =>
                user.role === "trainee"
        );


    trainees.forEach(
        function (user) {

            const row =
                document.createElement(
                    "tr"
                );


            row.innerHTML = `

                <td>
                    ${escapeHTML(user.name)}
                </td>

                <td>
                    ${escapeHTML(user.email)}
                </td>

                <td>
                    ${escapeHTML(user.status)}
                </td>

                <td>
                    <button
                        onclick="changeRole('${user.user_id}')"
                    >
                        Change Role
                    </button>
                </td>

            `;


            tableBody.appendChild(
                row
            );

        }
    );

}


// ============================================================
// SAFE TEXT UPDATE
// ============================================================

function setText(
    elementId,
    value
) {

    const element =
        document.getElementById(
            elementId
        );


    if (element) {

        element.textContent =
            value;

    }

}


// ============================================================
// REFRESH USERS
// ============================================================

function refreshUsers() {

    console.log(
        "Refreshing admin dashboard..."
    );


    loadUsers();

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
// SAFE HTML OUTPUT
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
