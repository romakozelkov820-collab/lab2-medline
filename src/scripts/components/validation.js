function showInputError(formElement, inputElement, errorMessage, settings) {
  const error = formElement.querySelector("#" + CSS.escape(inputElement.id) + "-error");
  error.textContent = errorMessage;
  inputElement.classList.add(settings.inputErrorClass);
  inputElement.setAttribute("aria-invalid", "true");
  error.classList.add(settings.errorClass);
}

function hideInputError(formElement, inputElement, settings) {
  const error = formElement.querySelector("#" + CSS.escape(inputElement.id) + "-error");
  error.textContent = "";
  inputElement.classList.remove(settings.inputErrorClass);
  inputElement.removeAttribute("aria-invalid");
  error.classList.remove(settings.errorClass);
}

function checkInputValidity(formElement, inputElement, settings) {
  inputElement.setCustomValidity("");
  if (inputElement.validity.patternMismatch && inputElement.dataset.errorMessage) {
    inputElement.setCustomValidity(inputElement.dataset.errorMessage);
  }
  if (inputElement.validity.valid) hideInputError(formElement, inputElement, settings);
  else showInputError(formElement, inputElement, inputElement.validationMessage, settings);
}

function hasInvalidInput(inputList) {
  return inputList.some(inputElement => !inputElement.validity.valid);
}

function disableSubmitButton(buttonElement, settings) {
  buttonElement.disabled = true;
  buttonElement.classList.add(settings.inactiveButtonClass);
}

function enableSubmitButton(buttonElement, settings) {
  buttonElement.disabled = false;
  buttonElement.classList.remove(settings.inactiveButtonClass);
}

function toggleButtonState(inputList, buttonElement, settings) {
  if (hasInvalidInput(inputList)) disableSubmitButton(buttonElement, settings);
  else enableSubmitButton(buttonElement, settings);
}

function setEventListeners(formElement, settings) {
  const inputs = [...formElement.querySelectorAll(settings.inputSelector)];
  const button = formElement.querySelector(settings.submitButtonSelector);
  toggleButtonState(inputs, button, settings);
  inputs.forEach(input => input.addEventListener("input", () => {
    checkInputValidity(formElement, input, settings);
    toggleButtonState(inputs, button, settings);
  }));
  formElement.addEventListener("submit", event => {
    inputs.forEach(input => checkInputValidity(formElement, input, settings));
    toggleButtonState(inputs, button, settings);
    if (hasInvalidInput(inputs)) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  });
}

export function clearValidation(formElement, settings) {
  const inputs = [...formElement.querySelectorAll(settings.inputSelector)];
  inputs.forEach(input => {
    input.setCustomValidity("");
    hideInputError(formElement, input, settings);
  });
  disableSubmitButton(formElement.querySelector(settings.submitButtonSelector), settings);
}

export function enableValidation(settings) {
  document.querySelectorAll(settings.formSelector).forEach(form => setEventListeners(form, settings));
}
