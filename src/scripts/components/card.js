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

export function createCard(data, openImage) {
  const card = getTemplate();
  const image = card.querySelector(".card__image");
  const title = card.querySelector(".card__title");
  const region = card.querySelector(".card__region");
  const like = card.querySelector(".card__like-button");
  image.src = data.link;
  image.alt = data.name;
  title.textContent = data.name;
  region.textContent = data.region;
  like.setAttribute("aria-pressed","false");
  like.addEventListener("click", () => likeCard(like));
  card.querySelector(".card__delete-button").addEventListener("click", () => deleteCard(card));
  image.addEventListener("click", () => openImage(data));
  image.addEventListener("keydown", event => {
    if (event.key === "Enter" || event.key === " ") {event.preventDefault();openImage(data);}
  });
  return card;
}
