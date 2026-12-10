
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


// ===================================
// PAGE NAVIGATION
// ===================================

const mainElement = document.querySelector("main");

const pageNames = {
    home: "Home",
    about: "About Me",
    challenges: "Challenges",
    assignments: "Assignments",
    final: "Final Project",
    lab: "Lab",
    contact: "Contact"
};

let transitioning = false;
let currentAnimation = null;
let transitionVersion = 0;

history.scrollRestoration = "manual";

function getCurrentIndex() {

    return pages.findIndex(page => !page.hidden);

}

function getRequestedPage() {

    const requested = location.hash.slice(1);

    return pages.find(page => page.id === requested)
        || $("home");

}

// ===================================
// MIST CONTENT ANIMATION
// ===================================

const mistSelector = [
    ".reveal",
    "#hero-photo",
    "#portrait",
    ".gallery .photo",
    ".series > .eyebrow",
    ".series > h3",
    ".series > .video",
    ".series > .text-link",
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

    const elements =
        currentPage.querySelectorAll(mistSelector);

    elements.forEach((element, index) => {

        element.classList.add("mist-target");

        element.style.setProperty(
            "--mist-delay",
            `${(index % 5) * 0.1}s`
        );

        if (reduced.matches) {

            element.classList.add("mist-visible");

        } else {

            mistObserver.observe(element);

        }

    });

}

// ===================================
// PREVIOUS AND NEXT LINKS
// ===================================

const pageSteps = document.createElement("div");

pageSteps.className = "page-steps";

const previousPageLink = document.createElement("a");
previousPageLink.className = "scroll-previous";

const nextPageLink = document.createElement("a");
nextPageLink.className = "scroll-next";

pageSteps.append(
    previousPageLink,
    nextPageLink
);

const footer = document.querySelector("footer");

footer.insertBefore(
    pageSteps,
    footer.lastElementChild
);

function updatePageLinks() {

    const index = getCurrentIndex();

    const previous = pages[index - 1];
    const next = pages[index + 1];

    previousPageLink.hidden = !previous;
    nextPageLink.hidden = !next;

    if (previous) {

        previousPageLink.href = "#" + previous.id;

        previousPageLink.textContent =
            pageNames[previous.id];

    }

    if (next) {

        nextPageLink.href = "#" + next.id;

        nextPageLink.textContent =
            pageNames[next.id];

    }

}

// ===================================
// DISPLAY SELECTED PAGE
// ===================================

function showPage(pageId, fromBottom = false) {

    const active =
        pages.find(page => page.id === pageId)
        || $("home");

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

    // Keep YouTube active only on Assignments.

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

    updatePageLinks();

    // Enter the previous page from its bottom.
    // Enter the next page from its top.

    const root = document.scrollingElement;

    window.scrollTo({

        top: fromBottom
            ? root.scrollHeight - root.clientHeight
            : 0,

        behavior: "instant"

    });

    initializeMist();

    if (active.id === "final") {

        scheduleCurve();

    }

}

// ===================================
// SMOOTH PAGE TRANSITIONS
// ===================================

async function navigateTo(
    pageId,
    direction = 1,
    fromBottom = false
) {

    if (transitioning || viewer.open) {

        return;

    }

    const destination = pages.find(
        page => page.id === pageId
    );

    if (!destination || !destination.hidden) {

        return;

    }

    transitioning = true;

    const version = ++transitionVersion;

    setMenu(false);

    try {

        // Fade the current page out slowly.

        if (!reduced.matches) {

            currentAnimation = mainElement.animate(
                [
                    {
                        opacity: 1,
                        transform: "translateY(0)"
                    },
                    {
                        opacity: 0,
                        transform:
                            `translateY(${-direction * 24}px)`
                    }
                ],
                {
                    duration: 550,
                    easing: "ease-in-out",
                    fill: "forwards"
                }
            );

            await currentAnimation.finished;

        }

        if (version !== transitionVersion) {

            return;

        }

        if (location.hash !== "#" + pageId) {

            history.pushState(
                null,
                "",
                "#" + pageId
            );

        }

        showPage(pageId, fromBottom);

        const outgoingAnimation = currentAnimation;

        // Reveal the new page gently.

        if (!reduced.matches) {

            currentAnimation = mainElement.animate(
                [
                    {
                        opacity: 0,
                        transform:
                            `translateY(${direction * 24}px)`
                    },
                    {
                        opacity: 1,
                        transform: "translateY(0)"
                    }
                ],
                {
                    duration: 950,
                    easing:
                        "cubic-bezier(.22, .61, .36, 1)",
                    fill: "both"
                }
            );

            outgoingAnimation?.cancel();

            await currentAnimation.finished;

        } else {

            outgoingAnimation?.cancel();

        }

    } catch (error) {

        // An animation may be cancelled when using
        // the browser's Back or Forward buttons.

    } finally {

        if (version === transitionVersion) {

            currentAnimation?.cancel();

            currentAnimation = null;

            transitioning = false;

            resetWheelGesture();

        }

    }

}

// ===================================
// HAMBURGER MENU AND PAGE LINKS
// ===================================

document.addEventListener("click", event => {

    const link = event.target.closest('a[href^="#"]');

    if (!link) return;

    if (
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        event.altKey
    ) {
        return;
    }

    const id = link.hash.slice(1);

    const destinationIndex = pages.findIndex(
        page => page.id === id
    );

    if (destinationIndex < 0) return;

    event.preventDefault();

    const currentIndex = getCurrentIndex();

    if (destinationIndex === currentIndex) {

        setMenu(false);

        window.scrollTo({
            top: 0,
            behavior: reduced.matches ? "instant" : "smooth"
        });

        return;

    }

    const direction =
        destinationIndex > currentIndex ? 1 : -1;

    navigateTo(id, direction);

});

// ===================================
// SCROLL NAVIGATION
// ===================================

// Increase this value to require more scrolling
// before changing pages.

const SCROLL_THRESHOLD = 270;

// Minimum gesture duration in milliseconds.

const MIN_GESTURE_TIME = 180;

// Time between separate scroll gestures.

const GESTURE_GAP = 450;

let wheelDistance = 0;
let wheelDirection = 0;
let gestureStart = 0;
let lastWheelTime = -Infinity;
let gestureAllowed = false;

function resetWheelGesture() {

    wheelDistance = 0;
    wheelDirection = 0;
    gestureStart = 0;
    gestureAllowed = false;

}

function isAtTop() {

    return document.scrollingElement.scrollTop <= 10;

}

function isAtBottom() {

    const root = document.scrollingElement;

    return (
        root.scrollTop + root.clientHeight >=
        root.scrollHeight - 10
    );

}

function isAtEdge(direction) {

    return direction > 0
        ? isAtBottom()
        : isAtTop();

}

function moveBetweenPages(direction) {

    if (
        transitioning ||
        viewer.open ||
        !menu.hidden
    ) {
        return;
    }

    const index = getCurrentIndex();

    const destination = pages[index + direction];

    if (!destination) return;

    // Preserve the independent final-project carousel.
    // Visitors must reach its last photograph before
    // advancing to Lab through scrolling.

    if (
        direction > 0 &&
        pages[index].id === "final" &&
        centerIndex < slides.length - 1
    ) {

        return;

    }

    navigateTo(
        destination.id,
        direction,
        direction < 0
    );

}

// ===================================
// DESKTOP SCROLL AND TRACKPAD
// ===================================

window.addEventListener("wheel", event => {

    const now = performance.now();

    const newGesture =
        now - lastWheelTime > GESTURE_GAP;

    lastWheelTime = now;

    if (
        event.ctrlKey ||
        event.shiftKey ||
        Math.abs(event.deltaX) > Math.abs(event.deltaY) ||
        event.deltaY === 0
    ) {

        resetWheelGesture();

        return;

    }

    if (
        transitioning ||
        viewer.open ||
        !menu.hidden
    ) {

        resetWheelGesture();

        return;

    }

    const direction = Math.sign(event.deltaY);

    if (
        newGesture ||
        direction !== wheelDirection
    ) {

        // The gesture must begin at a page boundary.
        // Reaching the bottom while reading normally
        // will not immediately change the page.

        wheelDistance = 0;

        wheelDirection = direction;

        gestureStart = now;

        gestureAllowed = isAtEdge(direction);

    }

    if (
        !gestureAllowed ||
        !isAtEdge(direction)
    ) {

        gestureAllowed = false;

        return;

    }

    const multiplier =
        event.deltaMode === 1 ? 16 :
        event.deltaMode === 2 ? window.innerHeight : 1;

    wheelDistance += Math.abs(
        event.deltaY * multiplier
    );

    const gestureDuration = now - gestureStart;

    if (
        wheelDistance >= SCROLL_THRESHOLD &&
        gestureDuration >= MIN_GESTURE_TIME
    ) {

        resetWheelGesture();

        moveBetweenPages(direction);

    }

}, {
    passive: true
});

// ===================================
// MOBILE SWIPE NAVIGATION
// ===================================

let touchGesture = null;

window.addEventListener("touchstart", event => {

    touchGesture = null;

    if (
        event.touches.length !== 1 ||
        transitioning ||
        viewer.open ||
        !menu.hidden
    ) {
        return;
    }

    touchGesture = {

        x: event.touches[0].clientX,

        y: event.touches[0].clientY,

        atTop: isAtTop(),

        atBottom: isAtBottom()

    };

}, {
    passive: true
});

window.addEventListener("touchmove", event => {

    if (event.touches.length !== 1) {

        touchGesture = null;

    }

}, {
    passive: true
});

window.addEventListener("touchcancel", () => {

    touchGesture = null;

});

window.addEventListener("touchend", event => {

    if (!touchGesture) return;

    const start = touchGesture;

    touchGesture = null;

    const touch = event.changedTouches[0];

    if (!touch) return;

    const distanceX = start.x - touch.clientX;
    const distanceY = start.y - touch.clientY;

    // Ignore horizontal swipes, particularly
    // within the final-project gallery.

    if (
        Math.abs(distanceY) < 140 ||
        Math.abs(distanceY) <= Math.abs(distanceX)
    ) {

        return;

    }

    // Swipe upward to move to the next page.

    if (
        distanceY > 0 &&
        start.atBottom &&
        isAtBottom()
    ) {

        moveBetweenPages(1);

    }

    // Swipe downward to return to the previous page.

    if (
        distanceY < 0 &&
        start.atTop &&
        isAtTop()
    ) {

        moveBetweenPages(-1);

    }

}, {
    passive: true
});

// ===================================
// BROWSER BACK / FORWARD NAVIGATION
// ===================================

function synchronizeRoute() {

    const destination = getRequestedPage();

    if (!destination.hidden && !transitioning) {

        return;

    }

    transitionVersion++;

    currentAnimation?.cancel();

    currentAnimation = null;

    transitioning = false;

    resetWheelGesture();

    showPage(destination.id);

}

window.addEventListener(
    "popstate",
    synchronizeRoute
);

window.addEventListener(
    "hashchange",
    synchronizeRoute
);

// ===================================
// INITIALIZE WEBSITE
// ===================================

showPage(getRequestedPage().id);
