const calendar = document.getElementById("calendar");
const monthYear = document.getElementById("monthYear");

const prevMonth = document.getElementById("prevMonth");
const nextMonth = document.getElementById("nextMonth");

const modal = document.getElementById("modal");
const modalTitle = document.getElementById("modalTitle");

const addPostBtn = document.getElementById("addPostBtn");
const closeModal = document.getElementById("closeModal");

const postForm = document.getElementById("postForm");

const postId = document.getElementById("postId");
const postTitle = document.getElementById("postTitle");
const postDate = document.getElementById("postDate");
const postTime = document.getElementById("postTime");
const platform = document.getElementById("platform");
const postDescription = document.getElementById("postDescription");

const deleteBtn = document.getElementById("deleteBtn");

let currentDate = new Date();

let posts = JSON.parse(
    localStorage.getItem("calendarPosts")
) || [];


/* Render Calendar */

function renderCalendar() {

    calendar.innerHTML = "";

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const firstDay = new Date(year, month, 1).getDay();

    const daysInMonth =
        new Date(year, month + 1, 0).getDate();

    const daysInPreviousMonth =
        new Date(year, month, 0).getDate();

    monthYear.textContent =
        currentDate.toLocaleDateString("en-US", {
            month: "long",
            year: "numeric"
        });


    /* Previous month days */

    for (let i = firstDay - 1; i >= 0; i--) {

        const dayNumber =
            daysInPreviousMonth - i;

        const date = new Date(
            year,
            month - 1,
            dayNumber
        );

        createDay(date, true);
    }


    /* Current month */

    for (let day = 1; day <= daysInMonth; day++) {

        const date = new Date(
            year,
            month,
            day
        );

        createDay(date, false);
    }


    /* Next month days */

    const totalCells = calendar.children.length;

    const remaining =
        42 - totalCells;

    for (let day = 1; day <= remaining; day++) {

        const date = new Date(
            year,
            month + 1,
            day
        );

        createDay(date, true);
    }
}


/* Create calendar day */

function createDay(date, otherMonth) {

    const day = document.createElement("div");

    day.classList.add("day");

    if (otherMonth) {
        day.classList.add("other-month");
    }


    const dateString = formatDate(date);

    const today = new Date();

    if (
        date.getDate() === today.getDate() &&
        date.getMonth() === today.getMonth() &&
        date.getFullYear() === today.getFullYear()
    ) {
        day.classList.add("today");
    }


    const number = document.createElement("div");

    number.classList.add("day-number");

    number.textContent = date.getDate();

    day.appendChild(number);


    /* Add posts */

    const dayPosts = posts.filter(
        post => post.date === dateString
    );

    dayPosts.sort(
        (a, b) => a.time.localeCompare(b.time)
    );


    dayPosts.forEach(post => {

        const postElement =
            document.createElement("div");

        postElement.classList.add("post");

        postElement.classList.add(
            post.platform.toLowerCase()
        );


        postElement.innerHTML = `
            <div class="post-title">
                ${escapeHTML(post.title)}
            </div>

            <div class="post-time">
                ${post.time}
            </div>
        `;


        postElement.addEventListener(
            "click",
            event => {

                event.stopPropagation();

                openEditModal(post);
            }
        );


        day.appendChild(postElement);
    });


    /* Click empty day */

    day.addEventListener(
        "click",
        () => openAddModal(dateString)
    );


    calendar.appendChild(day);
}


/* Format date */

function formatDate(date) {

    const year = date.getFullYear();

    const month =
        String(date.getMonth() + 1).padStart(2, "0");

    const day =
        String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}


/* Open Add Modal */

function openAddModal(date = formatDate(new Date())) {

    modalTitle.textContent = "Add Post";

    postForm.reset();

    postId.value = "";

    postDate.value = date;

    deleteBtn.style.display = "none";

    modal.classList.add("active");
}


/* Open Edit Modal */

function openEditModal(post) {

    modalTitle.textContent = "Edit Post";

    postId.value = post.id;

    postTitle.value = post.title;

    postDate.value = post.date;

    postTime.value = post.time;

    platform.value = post.platform;

    postDescription.value =
        post.description || "";

    deleteBtn.style.display = "block";

    modal.classList.add("active");
}


/* Close Modal */

function closeModalWindow() {

    modal.classList.remove("active");

    postForm.reset();
}


closeModal.addEventListener(
    "click",
    closeModalWindow
);


/* Add Post */

addPostBtn.addEventListener(
    "click",
    () => openAddModal()
);


/* Save Post */

postForm.addEventListener(
    "submit",
    event => {

        event.preventDefault();

        const id =
            postId.value ||
            Date.now().toString();


        const post = {

            id,

            title: postTitle.value.trim(),

            date: postDate.value,

            time: postTime.value,

            platform: platform.value,

            description:
                postDescription.value.trim()
        };


        const existingIndex =
            posts.findIndex(
                item => item.id === id
            );


        if (existingIndex !== -1) {

            posts[existingIndex] = post;

        } else {

            posts.push(post);
        }


        savePosts();

        renderCalendar();

        closeModalWindow();
    }
);


/* Delete Post */

deleteBtn.addEventListener(
    "click",
    () => {

        const id = postId.value;

        if (!id) return;


        const confirmed =
            confirm("Delete this post?");


        if (!confirmed) return;


        posts =
            posts.filter(
                post => post.id !== id
            );


        savePosts();

        renderCalendar();

        closeModalWindow();
    }
);


/* Previous month */

prevMonth.addEventListener(
    "click",
    () => {

        currentDate.setMonth(
            currentDate.getMonth() - 1
        );

        renderCalendar();
    }
);


/* Next month */

nextMonth.addEventListener(
    "click",
    () => {

        currentDate.setMonth(
            currentDate.getMonth() + 1
        );

        renderCalendar();
    }
);


/* Save to local storage */

function savePosts() {

    localStorage.setItem(
        "calendarPosts",
        JSON.stringify(posts)
    );
}


/* Basic HTML escaping */

function escapeHTML(text) {

    const div =
        document.createElement("div");

    div.textContent = text;

    return div.innerHTML;
}


/* Close modal when clicking outside */

modal.addEventListener(
    "click",
    event => {

        if (event.target === modal) {
            closeModalWindow();
        }
    }
);


/* Initial render */

renderCalendar();