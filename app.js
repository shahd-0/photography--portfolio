
const $ = id => document.getElementById(id);

const reduced = matchMedia(
    "(prefers-reduced-motion: reduce)"
);

const viewer = $("viewer");
const preview = $("preview");

let opener;

// FLOATING PHOTO PREVIEW

function openPhoto(item, button) {

    opener = button;

    preview.src = item.image;
    preview.alt = item.title || "Photograph";

    viewer.showModal();

    document.body.classList.add("viewing");
}

function closePhoto() {
    viewer.close();
}

$("close-photo").addEventListener("click", closePhoto);

viewer.addEventListener("click", e => {

    if (e.target === viewer) {
        closePhoto();
    }

});

viewer.addEventListener("close", () => {

    document.body.classList.remove("viewing");

    preview.removeAttribute("src");

    opener?.focus({ preventScroll: true });

});

// GENERATE PHOTOGRAPHS

function photo(
    item,
    {
        titles = true,
        caption = true,
        lazy = true
    } = {}
) {

    const button = document.createElement("button");

    button.className = "photo";
    button.type = "button";

    button.setAttribute(
        "aria-label",
        "View " + (item.title || "photograph")
    );

    const frame = document.createElement("span");
    frame.className = "photo-frame";

    const img = document.createElement("img");

    img.src = item.image;
    img.alt = item.title || "Photograph";
    img.loading = lazy ? "lazy" : "eager";
    img.decoding = "async";

    frame.append(img);
    button.append(frame);

    if (titles && item.title) {

        const title = document.createElement("span");

        title.className = "photo-title";
        title.textContent = item.title;

        button.append(title);

    }

    if (caption && (item.category || item.caption)) {

        const text = document.createElement("span");

        text.className = "photo-caption";
        text.textContent = item.category || item.caption;

        button.append(text);

    }

    button.addEventListener("click", () => {
        openPhoto(item, button);
    });

    return button;
}

// HOMEPAGE

$("hero-photo").append(
    photo(portfolio.hero, {
        titles: false,
        caption: false,
        lazy: false
    })
);

// ABOUT ME

$("portrait").append(
    photo(portfolio.portrait, {
        titles: false,
        caption: false
    })
);

// CHALLENGES

portfolio.challenges.forEach(item => {

    $("challenges-gallery").append(
        photo(item)
    );

});

// ASSIGNMENTS

portfolio.assignments
    .filter(item => item.image)
    .forEach(item => {

        $("assignments-gallery").append(
            photo(item)
        );

    });


// FINAL PROJECT — CURVED GALLERY

const rail = $("final-gallery");

const slides = portfolio.final.map(item => {

    const card = photo(item, {
        caption: false
    });

    rail.append(card);

    return card;

});

let centerIndex = 0;
let scheduled = false;

function updateCurve() {

    scheduled = false;

    if (!rail.clientWidth || !slides.length) {
        return;
    }

    const bounds = rail.getBoundingClientRect();

    const center =
        bounds.left + bounds.width / 2;

    let best = Infinity;

    slides.forEach((card, index) => {

        const rect = card.getBoundingClientRect();

        const delta =
            rect.left + rect.width / 2 - center;

        const distance = Math.abs(delta);

        const ratio = Math.max(
            -1,
            Math.min(
                1,
                delta / (bounds.width / 2)
            )
        );

        card.style.setProperty(
            "--turn",
            reduced.matches
                ? "0deg"
                : `${ratio * -24}deg`
        );

        card.style.setProperty(
            "--drop",
            reduced.matches
                ? "0px"
                : `${ratio * ratio * 30}px`
        );

        if (distance < best) {

            best = distance;
            centerIndex = index;

        }

    });

    $("final-count").textContent =
        `${centerIndex + 1} / ${slides.length}`;

    $("final-prev").disabled =
        centerIndex === 0;

    $("final-next").disabled =
        centerIndex === slides.length - 1;

}

function scheduleCurve() {

    if (!scheduled) {

        scheduled = true;

        requestAnimationFrame(updateCurve);

    }

}

rail.addEventListener(
    "scroll",
    scheduleCurve,
    { passive: true }
);

new ResizeObserver(scheduleCurve).observe(rail);

function moveFinal(direction) {

    const index = Math.max(
        0,
        Math.min(
            slides.length - 1,
            centerIndex + direction
        )
    );

    const card = slides[index];

    if (!card) return;

    const edge = rail.getBoundingClientRect();
    const rect = card.getBoundingClientRect();

    rail.scrollBy({

        left:
            rect.left +
            rect.width / 2 -
            edge.left -
            edge.width / 2,

        behavior:
            reduced.matches ? "instant" : "smooth"

    });

}

$("final-prev").addEventListener("click", () => {
    moveFinal(-1);
});

$("final-next").addEventListener("click", () => {
    moveFinal(1);
});

rail.addEventListener("keydown", e => {

    if (
        e.key === "ArrowLeft" ||
        e.key === "ArrowRight"
    ) {

        e.preventDefault();

        moveFinal(
            e.key === "ArrowLeft" ? -1 : 1
        );

    }

});

// LAB — DRIFT WALL

const wall = $("lab-gallery");
const wallGrid = $("drift-grid");

for (let column = 0; column < 3; column++) {

    const track = document.createElement("div");

    track.className = "drift-track";

    track.style.setProperty(
        "--duration",
        [22, 28, 25][column] + "s"
    );

    const items = portfolio.lab.filter(
        (_, i) => i % 3 === column
    );

    // Duplicate photographs for seamless animation.

    for (let copy = 0; copy < 2; copy++) {

        const group = document.createElement("div");

        group.className = "drift-group";

        if (copy) {

            group.classList.add("duplicate");

            group.setAttribute(
                "aria-hidden",
                "true"
            );

        }

        items.forEach(item => {

            const card = photo(item, {
                titles: false,
                caption: false
            });

            if (copy) {
                card.tabIndex = -1;
            }

            group.append(card);

        });

        track.append(group);

    }

    wallGrid.append(track);

}

// LAB ANIMATION CONTROLS

function setStill(still) {

    wall.classList.toggle(
        "still",
        still
    );

    $("drift-toggle").textContent =
        still ? "Play motion" : "View all / pause";

    $("drift-toggle").setAttribute(
        "aria-pressed",
        String(still)
    );

}

setStill(reduced.matches);

$("drift-toggle").hidden = reduced.matches;

$("drift-toggle").addEventListener("click", () => {

    setStill(
        !wall.classList.contains("still")
    );

});

wall.addEventListener("focusin", e => {

    if (e.target.matches(":focus-visible")) {
        setStill(true);
    }

});

reduced.addEventListener("change", e => {

    setStill(e.matches);

    $("drift-toggle").hidden = e.matches;

    scheduleCurve();

});

// NAVIGATION

const pages = [
    ...document.querySelectorAll(".page")
];

const menu = $("menu");
const menuToggle = $("menu-toggle");

function setMenu(open) {

    menu.hidden = !open;

    menuToggle.setAttribute(
        "aria-expanded",
        String(open)
    );

    menuToggle.setAttribute(
        "aria-label",
        open ? "Close menu" : "Open menu"
    );

}

menuToggle.addEventListener("click", () => {

    setMenu(menu.hidden);

});

document.addEventListener("click", e => {

    if (!e.target.closest(".navigation")) {
        setMenu(false);
    }

});

document.addEventListener("keydown", e => {

    if (
        e.key === "Escape" &&
        !menu.hidden
    ) {

        setMenu(false);

        menuToggle.focus();

    }

});

menu.addEventListener("click", e => {

    if (e.target.closest("a")) {
        setMenu(false);
    }

});

// INDEPENDENT PAGES

function showPage() {

    const requested = location.hash.slice(1);

    const active =
        pages.find(page => page.id === requested)
        || $("home");

    // Only the selected page is visible.

    pages.forEach(page => {

        page.hidden = page !== active;

    });

    menu.querySelectorAll("a").forEach(link => {

        if (link.hash === "#" + active.id) {

            link.setAttribute(
                "aria-current",
                "page"
            );

        } else {

            link.removeAttribute("aria-current");

        }

    });

    // Load YouTube only on the Assignments page.

    const video = $("series-video");

    if (active.id === "assignments") {

        if (!video.hasAttribute("src")) {

            video.src =
                "https://www.youtube-nocookie.com/embed/" +
                encodeURIComponent(portfolio.videoId);

        }

    } else {

        video.removeAttribute("src");

    }

    setMenu(false);

    window.scrollTo({
        top: 0,
        behavior: "instant"
    });

    if (active.id === "final") {

        scheduleCurve();

    }

}

window.addEventListener("hashchange", showPage);

showPage();
// ===================================
// MIST CONTENT ANIMATION
// ===================================

const mistSelector = [
    ".reveal",
    "#hero-photo",
    "#portrait",
    ".gallery .photo",
    ".series",
    ".curved-gallery",
    ".drift-wall",
    ".gallery-controls"
].join(", ");

const mistObserver = new IntersectionObserver(entries => {

    entries.forEach(entry => {

        if (entry.isIntersecting) {

            entry.target.classList.add("mist-visible");

            mistObserver.unobserve(entry.target);

        }

    });

}, {
    threshold: 0.1
});

function initializeMist() {

    mistObserver.disconnect();

    document.querySelectorAll(".mist-target")
        .forEach(element => {
            element.classList.remove("mist-visible");
        });

    const currentPage = pages.find(page => !page.hidden);

    if (!currentPage) return;

    const elements = currentPage.querySelectorAll(mistSelector);

    elements.forEach((element, index) => {

        element.classList.add("mist-target");

        element.style.setProperty(
            "--mist-delay",
            `${(index % 5) * 0.1}s`
        );

        mistObserver.observe(element);

    });

}

initializeMist();

// ===================================
// SCROLL BETWEEN PAGES
// ===================================

const pageNames = {
    home: "Home",
    about: "About Me",
    challenges: "Challenges",
    assignments: "Assignments",
    final: "Final Project",
    lab: "Lab",
    contact: "Contact"
};

let transitionLock = 0;
let lastWheelTime = -Infinity;
let wheelDistance = 0;
let canAdvance = false;

function getNextPage() {

    const currentIndex = pages.findIndex(
        page => !page.hidden
    );

    return pages[currentIndex + 1];

}

function isAtBottom() {

    const root = document.scrollingElement;

    return (
        root.scrollTop + root.clientHeight >=
        root.scrollHeight - 10
    );

}

function advancePage() {

    if (
        performance.now() < transitionLock ||
        viewer.open ||
        !menu.hidden
    ) {
        return;
    }

    const next = getNextPage();

    if (!next) return;

    // Finish browsing the Final Project carousel
    // before scrolling to the Lab page.

    if (
        !document.getElementById("final").hidden &&
        centerIndex < slides.length - 1
    ) {
        return;
    }

    transitionLock =
        performance.now() + (reduced.matches ? 400 : 1800);

    location.hash = next.id;

}

// DESKTOP AND TRACKPAD SCROLLING

window.addEventListener("wheel", event => {

    const now = performance.now();

    if (now - lastWheelTime > 250) {

        wheelDistance = 0;

        canAdvance = isAtBottom();

    }

    lastWheelTime = now;

    if (
        event.ctrlKey ||
        event.shiftKey ||
        event.deltaY <= 0 ||
        Math.abs(event.deltaX) > Math.abs(event.deltaY)
    ) {
        canAdvance = false;
        return;
    }

    if (
        !canAdvance ||
        !isAtBottom() ||
        viewer.open ||
        !menu.hidden ||
        now < transitionLock
    ) {
        canAdvance = false;
        return;
    }

    const multiplier =
        event.deltaMode === 1 ? 16 :
        event.deltaMode === 2 ? window.innerHeight : 1;

    wheelDistance += event.deltaY * multiplier;

    if (wheelDistance >= 60) {

        canAdvance = false;
        wheelDistance = 0;

        advancePage();

    }

}, { passive: true });

// ===================================
// MOBILE SWIPE NAVIGATION
// ===================================

let touchX = 0;
let touchY = 0;
let startedAtBottom = false;

window.addEventListener("touchstart", event => {

    startedAtBottom = false;

    if (event.touches.length !== 1) return;

    touchX = event.touches[0].clientX;
    touchY = event.touches[0].clientY;

    startedAtBottom = isAtBottom();

}, { passive: true });

window.addEventListener("touchend", event => {

    if (!startedAtBottom) return;

    startedAtBottom = false;

    const distanceX =
        touchX - event.changedTouches[0].clientX;

    const distanceY =
        touchY - event.changedTouches[0].clientY;

    if (
        distanceY > 80 &&
        distanceY > Math.abs(distanceX) &&
        isAtBottom()
    ) {

        advancePage();

    }

}, { passive: true });

// ===================================
// NEXT PAGE INDICATOR
// ===================================

const nextPageLink = document.createElement("a");

nextPageLink.className = "scroll-next";

document.querySelector("footer").append(nextPageLink);

function updateNextPageLink() {

    const next = getNextPage();

    nextPageLink.hidden = !next;

    if (!next) return;

    nextPageLink.href = "#" + next.id;

    nextPageLink.textContent =
        "Continue to " + pageNames[next.id];

}

updateNextPageLink();

// ===================================
// PAGE CHANGE
// ===================================

window.addEventListener("hashchange", () => {

    transitionLock =
        performance.now() + (reduced.matches ? 400 : 1800);

    canAdvance = false;
    wheelDistance = 0;

    initializeMist();

    updateNextPageLink();

});