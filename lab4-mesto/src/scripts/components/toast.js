const toast = document.querySelector("#success-toast");
let timer;

export function showToast(message) {
  clearTimeout(timer);
  toast.textContent = message;
  toast.classList.add("toast_visible");
  timer = setTimeout(() => {
    toast.classList.remove("toast_visible");
    toast.textContent = "";
  }, 3500);
}
