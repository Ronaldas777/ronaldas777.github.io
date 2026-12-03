document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("contact-form");
  if (!form) return;

  const submitBtn = document.getElementById("submitBtn");
  const clearBtn = document.getElementById("clearBtn");
  const output = document.getElementById("form-output");
  const byId = (id) => document.getElementById(id);

  const fields = {
    firstName: byId("firstName"),
    lastName: byId("lastName"),
    email: byId("email"),
    phone: byId("phone"),
    address: byId("address"),
    rating1: byId("rating1"),
    rating2: byId("rating2"),
    rating3: byId("rating3")
  };

  const nameRe = /^[A-Za-zÀ-ž\s'-]+$/;
  const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const ltPhoneRe = /^\+370 6\d{2} \d{5}$/;

  const setError = (el, msg) => {
    const err = byId(`${el.id}Error`);
    el.classList.toggle("is-invalid", Boolean(msg));
    if (err) err.textContent = msg;
    return !msg;
  };

  const formatPhone = (val) => {
    let d = val.replace(/\D/g, "");
    if (d.startsWith("370")) d = d.slice(3);
    else if (d.startsWith("8") && d.length > 1) d = d.slice(1);

    if (!d.length) return "";
    if (!d.startsWith("6")) d = "6" + d;
    d = d.slice(0, 8);

    if (d.length <= 3) return `+370 ${d}`;
    return `+370 ${d.slice(0, 3)} ${d.slice(3)}`;
  };

  const isFieldValid = (key) => {
    const el = fields[key];
    const v = el.value.trim();

    if (key === "phone") return ltPhoneRe.test(el.value);
    if (key.startsWith("rating")) {
      const n = Number(el.value);
      return v !== "" && !Number.isNaN(n) && n >= 1 && n <= 10;
    }
    if (!v) return false;
    if (key === "firstName" || key === "lastName") return nameRe.test(v);
    if (key === "email") return emailRe.test(v);
    return true;
  };

  const checkField = (key) => {
    const el = fields[key];
    const v = el.value.trim();

    if (key === "phone") {
      el.value = formatPhone(el.value);
      if (!el.value) return setError(el, "Phone number is required (+370 6xx xxxxx).");
      return setError(el, ltPhoneRe.test(el.value) ? "" : "Use format +370 6xx xxxxx.");
    }

    if (key.startsWith("rating")) {
      const label = byId(`${key}Val`);
      if (label) label.textContent = el.value;
      const n = Number(el.value);
      return setError(el, v === "" || Number.isNaN(n) || n < 1 || n > 10 ? "Rating must be 1 to 10." : "");
    }

    if (!v) return setError(el, "This field is required.");
    if ((key === "firstName" || key === "lastName") && !nameRe.test(v)) return setError(el, "Letters only.");
    if (key === "email" && !emailRe.test(v)) return setError(el, "Enter a valid email address.");
    return setError(el, "");
  };

  const validateAll = () => Object.keys(fields).every((k) => checkField(k));

  Object.keys(fields).forEach((k) => {
    fields[k].addEventListener("input", () => {
      checkField(k);
      submitBtn.disabled = !Object.keys(fields).every((key) => isFieldValid(key));
    });

    fields[k].addEventListener("blur", () => {
      checkField(k);
      submitBtn.disabled = !Object.keys(fields).every((key) => isFieldValid(key));
    });
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    submitBtn.disabled = !validateAll();
    if (submitBtn.disabled) return;

    const ratings = [1, 2, 3].map((i) => Number(fields[`rating${i}`].value));
    const average = Number(((ratings[0] + ratings[1] + ratings[2]) / 3).toFixed(2));
    const data = {
      firstName: fields.firstName.value.trim(),
      lastName: fields.lastName.value.trim(),
      email: fields.email.value.trim(),
      phone: fields.phone.value.trim(),
      address: fields.address.value.trim(),
      ratings,
      average
    };

    console.log("Form Submission:", data);
    if (output) {
      output.innerHTML = `<div class="result-card">
        <p><strong>First Name:</strong> ${data.firstName}</p>
        <p><strong>Last Name:</strong> ${data.lastName}</p>
        <p><strong>Email:</strong> ${data.email}</p>
        <p><strong>Phone:</strong> ${data.phone}</p>
        <p><strong>Address:</strong> ${data.address}</p>
        <p><strong>Ratings:</strong> ${ratings.join(", ")}</p>
        <div class="result-average">${data.firstName} ${data.lastName}: ${average}</div>
      </div>`;
    }
  });

  clearBtn?.addEventListener("click", () => {
    form.reset();
    [1, 2, 3].forEach((i) => {
      fields[`rating${i}`].value = "5";
      if (byId(`rating${i}Val`)) byId(`rating${i}Val`).textContent = "5";
    });
    Object.values(fields).forEach((el) => {
      el.classList.remove("is-invalid");
      if (byId(`${el.id}Error`)) byId(`${el.id}Error`).textContent = "";
    });
    if (output) output.innerHTML = "";
    submitBtn.disabled = true;
  });
});