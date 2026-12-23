const template = document.querySelector("#card-template");

function getTemplate() {
  return template.content.querySelector(".card").cloneNode(true);
}

function likeCard(button) {
  const active = button.classList.toggle("card__like-button_is-active");
  button.setAttribute("aria-pressed", String(active));
}

function deleteCard(card) {
  card.remove();
}

export function createCard(data, openImage, onChange) {
  const card = getTemplate();
  const image = card.querySelector(".card__image");
  const title = card.querySelector(".card__title");
  const category = card.querySelector(".card__category");
  const like = card.querySelector(".card__like-button");
  image.src = data.link;
  image.alt = data.name;
  title.textContent = data.name;
  category.textContent = data.category;
  like.setAttribute("aria-pressed","false");
  like.addEventListener("click", () => { likeCard(like); onChange(); });
  card.querySelector(".card__delete-button").addEventListener("click", () => { deleteCard(card); onChange(); });
  image.addEventListener("click", () => openImage(data));
  image.addEventListener("keydown", event => {
    if (event.key === "Enter" || event.key === " ") {event.preventDefault();openImage(data);}
  });
  return card;
}
