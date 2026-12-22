
/* =========================================
   HUNGRY MONSTER
   Frontend JavaScript
========================================= */


/* =========================================
   1. INITIALIZATION
========================================= */

function firstload() {
    showBySearch();
    checkAuth();
}


/* =========================================
   2. DOM HELPERS
========================================= */

const getElement = (id) => document.getElementById(id);

const showMessage = (container, message, className = "text-danger") => {
    container.replaceChildren();

    const heading = document.createElement("h2");
    heading.className = `${className} p-3`;
    heading.textContent = message;

    container.appendChild(heading);
};

const isValidImageURL = (url) => {
    try {
        const parsedURL = new URL(url);
        return parsedURL.protocol === "https:" || parsedURL.protocol === "http:";
    } catch {
        return false;
    }
};

const isValidYouTubeURL = (url) => {
    try {
        const parsedURL = new URL(url);

        return (
            ["youtube.com", "www.youtube.com", "youtu.be", "www.youtu.be"]
                .includes(parsedURL.hostname) &&
            parsedURL.protocol === "https:"
        );
    } catch {
        return false;
    }
};


/* =========================================
   3. MEAL SEARCH
========================================= */

let searchController = null;

async function showBySearch() {

    const searchInput = getElement("search-input");
    const collectionOfMeals = getElement("meals-collection");

    const searchTerm = searchInput.value.trim();

    // Cancel previous search request

    if (searchController) {
        searchController.abort();
    }

    searchController = new AbortController();

    const { signal } = searchController;

    // Show loading message

    collectionOfMeals.setAttribute("aria-busy", "true");

    showMessage(
        collectionOfMeals,
        "Searching for delicious meals...",
        "text-secondary"
    );

    const url = `https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(searchTerm)}`;

    try {

        const response = await fetch(url, { signal });

        if (!response.ok) {
            throw new Error("Unable to fetch meals");
        }

        const data = await response.json();

        if (signal.aborted) return;

        if (!data.meals || data.meals.length === 0) {

            showMessage(
                collectionOfMeals,
                "No Results Found! Try another meal."
            );

            return;
        }

        getMealDiv(data.meals);

    } catch (error) {

        if (error.name === "AbortError") return;

        console.error("Meal search error:", error);

        showMessage(
            collectionOfMeals,
            "Sorry, failed to load data. Please try again."
        );

    } finally {

        if (!signal.aborted) {
            collectionOfMeals.setAttribute("aria-busy", "false");
        }
    }
}


/* =========================================
   4. DISPLAY MEAL CARDS
========================================= */

function getMealDiv(mealItem) {

    const collectionOfMeals = getElement("meals-collection");

    const fragment = document.createDocumentFragment();

    mealItem.forEach((meal) => {

        const mealDiv = document.createElement("div");

        mealDiv.className = "col-lg-3 col-md-6 col-sm-12";

        const card = document.createElement("div");

        card.className =
            "card hover:scale-110 shadow-md cursor-pointer transition";

        card.dataset.mealId = meal.idMeal;

        card.setAttribute("role", "button");
        card.setAttribute("tabindex", "0");
        card.setAttribute(
            "aria-label",
            `View recipe for ${meal.strMeal}`
        );

        const mealImage = document.createElement("img");

        mealImage.src = isValidImageURL(meal.strMealThumb)
            ? meal.strMealThumb
            : "images/m.png";

        mealImage.alt = meal.strMeal || "Meal image";
        mealImage.loading = "lazy";

        const cardBody = document.createElement("div");
        cardBody.className = "card-body";

        const mealTitle = document.createElement("h3");

        mealTitle.className = "card-title text-xl";
        mealTitle.textContent = meal.strMeal;

        cardBody.appendChild(mealTitle);

        card.appendChild(mealImage);
        card.appendChild(cardBody);

        mealDiv.appendChild(card);

        fragment.appendChild(mealDiv);
    });

    collectionOfMeals.replaceChildren(fragment);
}


/* =========================================
   5. RECIPE DETAILS POPUP
========================================= */

let recipeController = null;

async function detailsPopUp(mealId, close = false) {

    const popup = getElement("popUpId");
    const displayDetails = getElement("popUp-Content-Id");

    // Close popup

    if (close || !mealId) {

        popup.classList.remove("active");

        if (recipeController) {
            recipeController.abort();
            recipeController = null;
        }

        return;
    }

    // Cancel previous recipe request

    if (recipeController) {
        recipeController.abort();
    }

    recipeController = new AbortController();

    const { signal } = recipeController;

    popup.classList.add("active");

    displayDetails.replaceChildren();

    const loadingMessage = document.createElement("h3");

    loadingMessage.className = "text-center p-5 text-secondary";
    loadingMessage.textContent = "Loading recipe...";

    displayDetails.appendChild(loadingMessage);

    try {

        const url =
            `https://www.themealdb.com/api/json/v1/1/lookup.php?i=${encodeURIComponent(mealId)}`;

        const response = await fetch(url, { signal });

        if (!response.ok) {
            throw new Error("Unable to fetch recipe");
        }

        const data = await response.json();

        if (signal.aborted) return;

        if (!data.meals || !data.meals[0]) {
            throw new Error("Recipe not found");
        }

        const meal = data.meals[0];

        displayRecipeDetails(meal);

    } catch (error) {

        if (error.name === "AbortError") return;

        console.error("Recipe details error:", error);

        showRecipeError();

    }
}


/* =========================================
   6. DISPLAY COMPLETE RECIPE
========================================= */

function displayRecipeDetails(meal) {

    const displayDetails = getElement("popUp-Content-Id");

    displayDetails.replaceChildren();

    const closeButton = document.createElement("button");

    closeButton.className = "close-btn";
    closeButton.type = "button";
    closeButton.setAttribute("aria-label", "Close recipe");

    const closeIcon = document.createElement("i");

    closeIcon.className = "far fa-times-circle";
    closeIcon.setAttribute("aria-hidden", "true");

    closeButton.appendChild(closeIcon);

    closeButton.addEventListener("click", () => {
        detailsPopUp(null, true);
    });


    // Recipe card

    const card = document.createElement("div");

    card.className = "card p-3";

    // Meal image

    const mealImage = document.createElement("img");

    mealImage.src = isValidImageURL(meal.strMealThumb)
        ? meal.strMealThumb
        : "images/m.png";

    mealImage.alt = meal.strMeal || "Recipe image";


    // Meal title

    const title = document.createElement("h2");

    title.className = "card-title p-2";
    title.textContent = meal.strMeal;


    // Ingredients heading

    const ingredientsHeading = document.createElement("h5");

    ingredientsHeading.className = "p-2";
    ingredientsHeading.textContent = "Ingredients";


    // Ingredients list

    const ingredientsList = document.createElement("ul");

    ingredientsList.className = "p-2";

    for (let i = 1; i <= 20; i++) {

        const ingredient = meal[`strIngredient${i}`]?.trim();
        const measure = meal[`strMeasure${i}`]?.trim();

        if (!ingredient) continue;

        const listItem = document.createElement("li");

        const icon = document.createElement("i");

        icon.className = "fas fa-check-square";
        icon.setAttribute("aria-hidden", "true");

        const ingredientText = document.createTextNode(
            ` ${measure ? measure + " " : ""}${ingredient}`
        );

        listItem.appendChild(icon);
        listItem.appendChild(ingredientText);

        ingredientsList.appendChild(listItem);
    }


    // Recipe video link

    const videoLink = document.createElement("a");

    videoLink.className =
        "card-footer bg-transparent text-center";

    videoLink.textContent = "Watch the recipe video";

    if (isValidYouTubeURL(meal.strYoutube)) {

        videoLink.href = meal.strYoutube;
        videoLink.target = "_blank";
        videoLink.rel = "noopener noreferrer";

    } else {

        videoLink.textContent = "Recipe video unavailable";
        videoLink.removeAttribute("href");

    }


    // Build recipe card

    card.appendChild(mealImage);
    card.appendChild(title);
    card.appendChild(ingredientsHeading);
    card.appendChild(ingredientsList);
    card.appendChild(videoLink);

    displayDetails.appendChild(closeButton);
    displayDetails.appendChild(card);
}


/* =========================================
   7. RECIPE ERROR HANDLING
========================================= */

function showRecipeError() {

    const displayDetails = getElement("popUp-Content-Id");

    displayDetails.replaceChildren();

    const closeButton = document.createElement("button");

    closeButton.className = "close-btn";
    closeButton.type = "button";
    closeButton.setAttribute("aria-label", "Close recipe");

    const icon = document.createElement("i");

    icon.className = "far fa-times-circle";

    closeButton.appendChild(icon);

    closeButton.addEventListener("click", () => {
        detailsPopUp(null, true);
    });

    const message = document.createElement("div");

    message.className = "text-center p-5";

    const heading = document.createElement("h3");

    heading.className = "text-danger";
    heading.textContent = "Sorry, failed to load recipe!";

    const description = document.createElement("p");

    description.className = "text-secondary";
    description.textContent = "Please try again after some time.";

    message.appendChild(heading);
    message.appendChild(description);

    displayDetails.appendChild(closeButton);
    displayDetails.appendChild(message);
}


/* =========================================
   8. MEAL CARD EVENT HANDLING
========================================= */

// Event delegation for dynamically created meal cards

getElement("meals-collection").addEventListener("click", (event) => {

    const card = event.target.closest("[data-meal-id]");

    if (!card) return;

    detailsPopUp(card.dataset.mealId);
});

getElement("meals-collection").addEventListener("keydown", (event) => {

    if (event.key !== "Enter" && event.key !== " ") return;

    const card = event.target.closest("[data-meal-id]");

    if (!card) return;

    event.preventDefault();

    detailsPopUp(card.dataset.mealId);
});


// Close popup when clicking outside recipe content

getElement("popUpId").querySelector(".overLay")
    .addEventListener("click", () => {
        detailsPopUp(null, true);
    });


// Search form submission

document.querySelector(".search-field form")
    .addEventListener("submit", (event) => {
        event.preventDefault();
        showBySearch();
    });


/* =========================================
   9. KEYBOARD HANDLING
========================================= */

document.addEventListener("keydown", (event) => {

    if (event.key === "Escape") {

        const popup = getElement("popUpId");
        const auth = getElement("auth");

        if (popup.classList.contains("active")) {
            detailsPopUp(null, true);
        } else if (auth.hasAttribute("data-active")) {
            showAuth(false);
        }
    }
});


/* =========================================
   10. AUTHENTICATION UI
========================================= */

function showAuth(show = null) {

    const auth = getElement("auth");

    const shouldShow =
        show === null
            ? !auth.hasAttribute("data-active")
            : show;

    auth.toggleAttribute("data-active", shouldShow);
}


function showSignup() {

    getElement("login").removeAttribute("data-active");

    getElement("signup").setAttribute("data-active", "");

}


function showLogin() {

    getElement("signup").removeAttribute("data-active");

    getElement("login").setAttribute("data-active", "");

}


/* =========================================
   11. AUTHENTICATION STATUS
========================================= */

// Requires the backend GET /me session endpoint.

async function checkAuth() {

    const authVerify = getElement("authVerify");

    try {

        const response = await fetch("/me", {
            method: "GET",
            credentials: "same-origin"
        });

        if (!response.ok) {
            showLoggedOutUI();
            return;
        }

        const data = await response.json();

        if (data.authenticated && data.email) {
            showLoggedInUI(data.email);
        } else {
            showLoggedOutUI();
        }

    } catch (error) {

        console.error("Authentication check failed:", error);

        showLoggedOutUI();
    }
}


/* =========================================
   12. LOGGED-IN PROFILE
========================================= */

function showLoggedInUI(email) {

    const authVerify = getElement("authVerify");

    authVerify.replaceChildren();

    const profileButton = document.createElement("button");

    profileButton.type = "button";
    profileButton.setAttribute("aria-label", "Open profile");

    const icon = document.createElement("i");

    icon.className =
        "fa-solid fa-user text-4xl text-orange-600 hover:!text-black hover:scale-105 transition-all transform-gpu";

    profileButton.appendChild(icon);

    profileButton.addEventListener("click", showProfile);


    const profile = document.createElement("div");

    profile.id = "profile";

    profile.className =
        "data-[active]:flex hidden fixed top-20 bg-white rounded-lg p-3 flex-col justify-start items-center";

    const emailHeading = document.createElement("p");

    emailHeading.className = "text-sm";
    emailHeading.textContent = email;


    const divider = document.createElement("hr");

    divider.className = "w-full my-3 bg-black border-2";


    const logoutButton = document.createElement("button");

    logoutButton.type = "button";

    logoutButton.className =
        "py-2 rounded-lg w-full bg-orange-500 text-white hover:scale-105 hover:!text-black";

    logoutButton.textContent = "Logout";

    logoutButton.addEventListener("click", logout);


    profile.appendChild(emailHeading);
    profile.appendChild(divider);
    profile.appendChild(logoutButton);

    authVerify.appendChild(profileButton);
    authVerify.appendChild(profile);
}


/* =========================================
   13. LOGGED-OUT UI
========================================= */

function showLoggedOutUI() {

    const authVerify = getElement("authVerify");

    authVerify.replaceChildren();

    const loginButton = document.createElement("button");

    loginButton.type = "button";

    loginButton.className =
        "text-lg bg-orange-600 rounded-lg py-2 px-3 font-medium tracking-wide hover:scale-105 hover:!text-black text-white transition";

    loginButton.textContent = "Login / Signup";

    loginButton.addEventListener("click", () => showAuth(true));

    authVerify.appendChild(loginButton);
}


/* =========================================
   14. PROFILE TOGGLE
========================================= */

function showProfile() {

    const profile = getElement("profile");

    if (profile) {
        profile.toggleAttribute("data-active");
    }
}


/* =========================================
   15. LOGOUT
========================================= */

// Requires the backend POST /logout session endpoint.

async function logout() {

    try {

        const response = await fetch("/logout", {
            method: "POST",
            credentials: "same-origin"
        });

        if (!response.ok) {
            throw new Error("Logout failed");
        }

        showLoggedOutUI();

        showAuth(false);

        window.location.reload();

    } catch (error) {

        console.error("Logout error:", error);

        alert("Unable to logout. Please try again.");
    }
}


/* =========================================
   16. LOGIN FORM
========================================= */

getElement("loginForm").addEventListener("submit", async (event) => {

    event.preventDefault();

    const email = getElement("email").value.trim();
    const password = getElement("password").value;

    const submitButton =
        event.currentTarget.querySelector('button[type="submit"]');

    submitButton.disabled = true;

    try {

        const response = await fetch("/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            credentials: "same-origin",
            body: JSON.stringify({
                email,
                password
            })
        });

        const message = await response.text();

        if (!response.ok) {
            alert(message);
            return;
        }

        getElement("loginForm").reset();

        showAuth(false);

        await checkAuth();

        window.location.reload();

    } catch (error) {

        console.error("Login error:", error);

        alert("Unable to login. Please try again.");

    } finally {

        submitButton.disabled = false;
    }
});


/* =========================================
   17. SIGNUP FORM
========================================= */

getElement("signupForm").addEventListener("submit", async (event) => {

    event.preventDefault();

    const email = getElement("signupEmail").value.trim();

    const password = getElement("signupPassword").value;

    const confirmPassword =
        getElement("confirmPassword").value;

    const submitButton =
        event.currentTarget.querySelector('button[type="submit"]');

    if (password !== confirmPassword) {

        alert("Password and Confirm Password don't match.");

        return;
    }

    submitButton.disabled = true;

    try {

        const response = await fetch("/signup", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            credentials: "same-origin",
            body: JSON.stringify({
                email,
                password
            })
        });

        const message = await response.text();

        alert(message);

        if (response.ok) {

            getElement("signupForm").reset();

            showLogin();
        }

    } catch (error) {

        console.error("Signup error:", error);

        alert("Unable to register. Please try again.");

    } finally {

        submitButton.disabled = false;
    }
});
