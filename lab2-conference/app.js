"use strict";

const header = document.querySelector("[data-header]");
const menuButton = header.querySelector("[data-menu]");
const menu = document.getElementById(menuButton.getAttribute("aria-controls"));

function setMenu(isOpen) {
  menu.classList.toggle("nav_open", isOpen);
  menuButton.setAttribute("aria-expanded", String(isOpen));
  menuButton.setAttribute("aria-label", isOpen ? "Закрыть меню" : "Открыть меню");
}

menuButton.addEventListener("click", () => {
  setMenu(menuButton.getAttribute("aria-expanded") === "false");
});
document.addEventListener("click", (event) => {
  if (!header.contains(event.target) || menu.contains(event.target)) setMenu(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuButton.getAttribute("aria-expanded") === "true") {
    setMenu(false);
    if (!account.open) menuButton.focus();
  }
});
matchMedia("(min-width: 768px)").addEventListener("change", () => setMenu(false));

const account = document.getElementById("account");
const accountButton = header.querySelector("[data-account-open]");
const accountStatus = account.querySelector("[data-account-status]");
const registerForm = account.querySelector('[data-form="register"]');
const loginForm = account.querySelector('[data-form="login"]');
let accountViewVersion = 0;

function showAccountView(view) {
  accountViewVersion += 1;
  for (const panel of account.querySelectorAll("[data-account-view]")) {
    panel.hidden = panel.dataset.accountView !== view;
  }
  const heading = document.getElementById(`account-${view}-title`);
  account.setAttribute("aria-labelledby", heading.id);
  heading.focus();
}

accountButton.addEventListener("click", () => {
  setMenu(false);
  account.showModal();
  showAccountView("login");
});
account.querySelector("[data-account-close]").addEventListener("click", () => account.close());
account.addEventListener("close", () => {
  accountViewVersion += 1;
  registerForm.reset();
  loginForm.reset();
  registerForm.elements.password_confirm.setCustomValidity("");
  accountStatus.textContent = "";
  accountButton.focus();
});

for (const button of account.querySelectorAll("[data-account-switch]")) {
  button.addEventListener("click", () => {
    accountStatus.textContent = "";
    showAccountView(button.dataset.accountSwitch);
  });
}

const password = registerForm.elements.password;
const confirmation = registerForm.elements.password_confirm;
function validateConfirmation() {
  const mismatch = confirmation.value && confirmation.value !== password.value;
  confirmation.setCustomValidity(mismatch ? "Пароли должны совпадать." : "");
}
password.addEventListener("input", validateConfirmation);
confirmation.addEventListener("input", validateConfirmation);

function showLoading(form, complete) {
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  button.setAttribute("aria-busy", "true");
  window.setTimeout(() => {
    button.disabled = false;
    button.removeAttribute("aria-busy");
    complete();
  }, 350);
}

registerForm.addEventListener("submit", (event) => {
  event.preventDefault();
  validateConfirmation();
  if (!registerForm.reportValidity()) return;
  const viewVersion = accountViewVersion;
  showLoading(registerForm, () => {
    if (!account.open || viewVersion !== accountViewVersion) return;
    loginForm.reset();
    loginForm.elements.email.value = registerForm.elements.email.value;
    registerForm.reset();
    showAccountView("login");
    accountStatus.textContent = "Поля регистрации прошли проверку. В учебной версии аккаунт не создаётся.";
  });
});

loginForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const viewVersion = accountViewVersion;
  showLoading(loginForm, () => {
    if (!account.open || viewVersion !== accountViewVersion) return;
    loginForm.elements.password.value = "";
    accountStatus.textContent = "Поля входа прошли проверку. Вход в аккаунт будет подключён в лабораторной № 3.";
  });
});

const feedback = document.querySelector('[data-form="feedback"]');
if (feedback) {
  const requestedService = new URLSearchParams(location.search).get("service");
  const subject = feedback.elements.subject;
  if (requestedService && Array.from(subject.options).some(({ value }) => value === requestedService)) {
    subject.value = requestedService;
  }
  feedback.addEventListener("submit", (event) => {
    event.preventDefault();
    const status = feedback.querySelector('[role="status"]');
    status.textContent = "";
    showLoading(feedback, () => {
      status.textContent = "Форма прошла проверку. Заявка не отправлена: это учебная версия.";
    });
  });
}

const selectedTopic = new URLSearchParams(location.search).get("subject"); if(selectedTopic && document.querySelector("#feedback-subject")) document.querySelector("#feedback-subject").value=selectedTopic;
