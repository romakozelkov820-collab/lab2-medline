import { setupFavoriteCards } from "./components/favoriteCards.js";
import { initialCards } from "./cards.js";
import { createCard } from "./components/card.js";
import { openModalWindow, closeModalWindow, setCloseModalWindowEventListeners } from "./components/modal.js";
import { enableValidation, clearValidation } from "./components/validation.js";
import { showToast } from "./components/toast.js";
import avatar from "../../images/avatar.jpg";

const validationSettings = {
  formSelector: ".popup__form",
  inputSelector: ".popup__input",
  submitButtonSelector: ".popup__button",
  inactiveButtonClass: "popup__button_disabled",
  inputErrorClass: "popup__input_type_error",
  errorClass: "popup__error_visible",
};

const list = document.querySelector(".places__list");
const refreshFavorites = setupFavoriteCards(list, document.querySelector(".favorite-toggle"), document.querySelector(".favorite-empty"));
const profileName = document.querySelector(".profile__title");
const profileDescription = document.querySelector(".profile__description");
const profileImage = document.querySelector(".profile__image");
const editPopup = document.querySelector(".popup_type_edit");
const cardPopup = document.querySelector(".popup_type_new-card");
const avatarPopup = document.querySelector(".popup_type_avatar");
const imagePopup = document.querySelector(".popup_type_image");
const editForm = editPopup.querySelector("form");
const cardForm = cardPopup.querySelector("form");
const avatarForm = avatarPopup.querySelector("form");
const viewerImage = imagePopup.querySelector(".popup__image");
const viewerCaption = imagePopup.querySelector(".popup__caption");

function setAvatar(link) {
  profileImage.style.backgroundImage = 'url(' + JSON.stringify(link) + ')';
}
setAvatar(avatar);

function openImage(data) {
  viewerImage.src = data.link;
  viewerImage.alt = data.name;
  viewerCaption.textContent = data.name + " · " + data.category;
  openModalWindow(imagePopup);
}

function openForm(popup, form) {
  clearValidation(form, validationSettings);
  openModalWindow(popup);
}

enableValidation(validationSettings);
setCloseModalWindowEventListeners(document.querySelectorAll(".popup"));
list.append(...initialCards.map(card => createCard(card, openImage, refreshFavorites)));

document.querySelector(".profile__edit-button").addEventListener("click", () => {
  editForm.elements.name.value = profileName.textContent;
  editForm.elements.description.value = profileDescription.textContent;
  openForm(editPopup, editForm);
});
document.querySelector(".profile__add-button").addEventListener("click", () => {
  cardForm.reset();
  openForm(cardPopup, cardForm);
});
profileImage.addEventListener("click", () => {
  avatarForm.reset();
  openForm(avatarPopup, avatarForm);
});

editForm.addEventListener("submit", event => {
  event.preventDefault();
  profileName.textContent = editForm.elements.name.value.trim();
  profileDescription.textContent = editForm.elements.description.value.trim();
  closeModalWindow(editPopup);
  showToast("Профиль обновлён");
});

cardForm.addEventListener("submit", event => {
  event.preventDefault();
  const data = {
    name: cardForm.elements["place-name"].value.trim(),
    link: cardForm.elements.link.value,
    category: cardForm.elements.category.value,
  };
  list.prepend(createCard(data, openImage, refreshFavorites));
  refreshFavorites();
  cardForm.reset();
  clearValidation(cardForm, validationSettings);
  closeModalWindow(cardPopup);
  showToast("Место добавлено: " + data.name + " · " + data.category);
});

avatarForm.addEventListener("submit", event => {
  event.preventDefault();
  setAvatar(avatarForm.elements.avatar.value);
  avatarForm.reset();
  clearValidation(avatarForm, validationSettings);
  closeModalWindow(avatarPopup);
  showToast("Аватар обновлён");
});
