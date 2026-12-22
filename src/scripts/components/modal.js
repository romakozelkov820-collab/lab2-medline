let activeModal = null;
let previousFocus = null;

export function openModalWindow(popup) {
  if (activeModal) closeModalWindow(activeModal);
  previousFocus = document.activeElement;
  activeModal = popup;
  popup.classList.add("popup_is-opened");
  popup.setAttribute("aria-hidden", "false");
  document.addEventListener("keydown", handleEscUp);
  popup.querySelector("input, .popup__close")?.focus();
}

export function closeModalWindow(popup) {
  popup.classList.remove("popup_is-opened");
  popup.setAttribute("aria-hidden", "true");
  document.removeEventListener("keydown", handleEscUp);
  activeModal = null;
  previousFocus?.focus();
}

function handleEscUp(event) {
  if (event.key === "Escape" && activeModal) closeModalWindow(activeModal);
}

export function setCloseModalWindowEventListeners(popups) {
  popups.forEach(popup => popup.addEventListener("click", event => {
    if (event.target === popup || event.target.closest(".popup__close")) closeModalWindow(popup);
  }));
}
