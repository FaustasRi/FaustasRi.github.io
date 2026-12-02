(() => {
  "use strict";

  const form = document.querySelector("#contact-form");
  if (!form) return;

  const fields = Array.from(form.querySelectorAll("[name]"));
  const submitButton = document.querySelector("#submit-button");
  const clearButton = document.querySelector("#clear-button");
  const results = document.querySelector("#form-results");
  const resultList = document.querySelector("#result-list");
  const resultAverage = document.querySelector("#result-average");
  const touchedFields = new Set();
  const namePattern = /^\p{L}+$/u;
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const phonePattern = /^\+370 6\d{2} \d{5}$/;
  const ratingNames = ["ratingDesign", "ratingContent", "ratingEase"];

  function getError(field) {
    const value = field.value.trim();

    if (!value) return "Šį lauką būtina užpildyti.";

    if ((field.name === "firstName" || field.name === "lastName") && !namePattern.test(value)) {
      return "Naudokite tik raides.";
    }

    if (field.name === "email" && !emailPattern.test(value)) {
      return "Įveskite taisyklingą el. pašto adresą.";
    }

    if (field.name === "phone" && !phonePattern.test(value)) {
      return "Numeris turi būti formato +370 6xx xxxxx.";
    }

    if (ratingNames.includes(field.name)) {
      const rating = Number(value);
      if (!Number.isInteger(rating) || rating < 1 || rating > 10) {
        return "Įvertinimas turi būti nuo 1 iki 10.";
      }
    }

    return "";
  }

  function updateField(field) {
    const error = getError(field);
    const showError = touchedFields.has(field.name) && Boolean(error);
    const errorMessage = document.querySelector(`#${field.id}-error`);

    field.classList.toggle("is-invalid", showError);
    field.setAttribute("aria-invalid", String(showError));
    if (errorMessage) errorMessage.textContent = showError ? error : "";
    return !error;
  }

  function updateFormState() {
    const isValid = fields.map(updateField).every(Boolean);
    submitButton.disabled = !isValid;
    return isValid;
  }

  function normalizePhoneDigits(value) {
    let digits = value.replace(/\D/g, "");
    if (digits.startsWith("370")) digits = digits.slice(3);
    return digits.slice(0, 8);
  }

  function formatPhone(field) {
    const rawValue = field.value;
    const cursor = field.selectionStart ?? rawValue.length;
    const digitsBeforeCursor = normalizePhoneDigits(rawValue.slice(0, cursor)).length;
    const digits = normalizePhoneDigits(rawValue);

    if (!digits) {
      field.value = "";
      return;
    }

    const firstGroup = digits.slice(0, 3);
    field.value = `+370 ${firstGroup}${digits.length > 3 ? ` ${digits.slice(3)}` : ""}`;

    const cursorPosition = 5 + digitsBeforeCursor + (digitsBeforeCursor > 3 ? 1 : 0);
    field.setSelectionRange(Math.min(cursorPosition, field.value.length), Math.min(cursorPosition, field.value.length));
  }

  function updateRatingOutput(field) {
    const output = document.querySelector(`#${field.id}-value`);
    if (output) output.value = field.value || "–";
  }

  fields.forEach((field) => {
    field.addEventListener("input", () => {
      if (field.name === "phone") formatPhone(field);
      if (ratingNames.includes(field.name)) updateRatingOutput(field);
      touchedFields.add(field.name);
      updateFormState();
    });

    field.addEventListener("blur", () => {
      touchedFields.add(field.name);
      updateFormState();
    });
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    fields.forEach((field) => touchedFields.add(field.name));

    if (!updateFormState()) {
      fields.find((field) => getError(field))?.focus();
      return;
    }

    const formData = {
      firstName: form.elements.firstName.value.trim(),
      lastName: form.elements.lastName.value.trim(),
      email: form.elements.email.value.trim(),
      phone: form.elements.phone.value,
      address: form.elements.address.value.trim(),
      ratings: {
        design: Number(form.elements.ratingDesign.value),
        content: Number(form.elements.ratingContent.value),
        easeOfUse: Number(form.elements.ratingEase.value)
      }
    };

    console.log("Kontaktų formos duomenys:", formData);

    const rows = [
      ["Vardas", formData.firstName],
      ["Pavardė", formData.lastName],
      ["El. paštas", formData.email],
      ["Tel. numeris", formData.phone],
      ["Adresas", formData.address],
      ["Dizaino įvertinimas", formData.ratings.design],
      ["Turinio įvertinimas", formData.ratings.content],
      ["Patogumo įvertinimas", formData.ratings.easeOfUse]
    ];

    resultList.replaceChildren(...rows.flatMap(([label, value]) => {
      const term = document.createElement("dt");
      const description = document.createElement("dd");
      term.textContent = label;
      description.textContent = String(value);
      return [term, description];
    }));

    const average = (formData.ratings.design + formData.ratings.content + formData.ratings.easeOfUse) / 3;
    const formattedAverage = new Intl.NumberFormat("lt-LT", {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1
    }).format(average);
    resultAverage.textContent = `${formData.firstName} ${formData.lastName}: ${formattedAverage}`;
    results.hidden = false;
  });

  clearButton.addEventListener("click", () => {
    form.reset();
    touchedFields.clear();
    results.hidden = true;
    resultList.replaceChildren();
    resultAverage.textContent = "";

    fields.forEach((field) => {
      field.classList.remove("is-invalid");
      field.setAttribute("aria-invalid", "false");
      const errorMessage = document.querySelector(`#${field.id}-error`);
      if (errorMessage) errorMessage.textContent = "";
      if (ratingNames.includes(field.name)) updateRatingOutput(field);
    });

    updateFormState();
    form.elements.firstName.focus();
  });

  fields.forEach((field) => {
    field.setAttribute("aria-invalid", "false");
    if (ratingNames.includes(field.name)) updateRatingOutput(field);
  });
  updateFormState();
})();
