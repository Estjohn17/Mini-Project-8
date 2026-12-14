const STORAGE_KEY = "film-tracker-films-v1";
const filmForm = document.querySelector("#film-form");
const filmList = document.querySelector("#film-list");
const filmCount = document.querySelector("#film-count");
const formMessage = document.querySelector("#form-message");
let films = loadFilms();

function loadFilms() {
  try {
    const savedFilms = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    if (!Array.isArray(savedFilms)) return [];

    return savedFilms
      .filter(film => film && typeof film.id === "string" && typeof film.title === "string")
      .map(film => ({
        id: film.id,
        title: film.title,
        genre: film.genre || "Other",
        status: film.status === "started" ? "started" : "watchlist",
        completed: Boolean(film.completed)
      }));
  } catch {
    return [];
  }
}

function saveFilms() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(films));
    return true;
  } catch {
    formMessage.textContent = "Could not save your films in this browser.";
    return false;
  }
}

function makeButton(text, className, label, onClick) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = text;
  button.className = className;
  button.setAttribute("aria-label", label);
  button.addEventListener("click", onClick);
  return button;
}

function renderFilms() {
  filmList.replaceChildren();

  if (films.length === 0) {
    const emptyMessage = document.createElement("li");
    emptyMessage.className = "empty-message";
    emptyMessage.textContent = "No films added yet.";
    filmList.append(emptyMessage);
  }

  for (const film of films) {
    const item = document.createElement("li");
    item.className = "film-item";

    const details = document.createElement("div");
    details.className = "film-details";

    const title = document.createElement("h3");
    title.className = "film-name";
    title.textContent = film.title;

    const info = document.createElement("p");
    info.className = "film-info";
    info.textContent = `${film.genre} · ${film.completed ? "Watched" : film.status === "started" ? "Started" : "Want to watch"}`;
    details.append(title, info);

    const actions = document.createElement("div");
    actions.className = "film-actions";
    actions.append(makeButton(
      film.completed ? "Mark unwatched" : "Mark watched",
      "complete-button",
      `${film.completed ? "Mark unwatched" : "Mark watched"}: ${film.title}`,
      () => {
        film.completed = !film.completed;
        saveFilms();
        renderFilms();
      }
    ));
    actions.append(makeButton("Remove", "remove-button", `Remove ${film.title}`, () => {
      films = films.filter(itemToKeep => itemToKeep.id !== film.id);
      saveFilms();
      renderFilms();
    }));

    item.append(details, actions);
    filmList.append(item);
  }

  filmCount.textContent = String(films.length);
}

filmForm.addEventListener("submit", event => {
  event.preventDefault();
  const formData = new FormData(filmForm);
  const title = String(formData.get("title")).trim();
  if (!title) return;

  films.unshift({
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    title,
    genre: String(formData.get("genre")),
    status: String(formData.get("status")),
    completed: false
  });

  const saved = saveFilms();
  renderFilms();
  formMessage.textContent = saved ? "Film added." : "Film added, but could not be saved.";
  filmForm.reset();
  document.querySelector("#film-title").focus();
});

renderFilms();
