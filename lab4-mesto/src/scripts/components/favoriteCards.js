export function setupFavoriteCards(list, button, empty) {
  function refresh() {
    const active = button.getAttribute("aria-pressed") === "true";
    const cards = [...list.querySelectorAll(".card")];
    cards.forEach(card => {
      const liked = card.querySelector(".card__like-button").getAttribute("aria-pressed") === "true";
      card.hidden = active && !liked;
    });
    empty.hidden = !active || cards.some(card => !card.hidden);
  }
  button.addEventListener("click", () => {
    button.setAttribute("aria-pressed", String(button.getAttribute("aria-pressed") !== "true"));
    refresh();
  });
  return refresh;
}
