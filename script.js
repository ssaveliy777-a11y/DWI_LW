(function () {
  "use strict";

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  };

  /* Бургер-меню */
  $$(".burger").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var nav = $("#navLinks");
      if (nav) nav.classList.toggle("open");
    });
  });

  /* Подсветка текущей страницы в меню */
  (function () {
    var current = location.pathname.split("/").pop() || "index.html";
    $$(".nav-links a").forEach(function (a) {
      if (a.getAttribute("href") === current) a.classList.add("active");
    });
  })();

  /* Табы: кнопка [data-tab] показывает панель с тем же id */
  $$("[data-tab]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var group = btn.closest("[data-tabs]") || document;
      var target = btn.getAttribute("data-tab");
      $$("[data-tab]", group).forEach(function (b) {
        b.classList.toggle("active", b === btn);
      });
      $$(".tab-panel", group).forEach(function (p) {
        p.hidden = (p.id !== target);
      });
    });
  });

  /* Валидация форм + сообщение об успехе */
  $$("form[data-validate]").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var ok = true;

      $$("[required]", form).forEach(function (field) {
        var good;
        if (field.type === "checkbox" || field.type === "radio") {
          good = field.checked;
          if (field.type === "radio" && field.checked) good = true;
          if (field.type === "radio" && !good) good = $$('input[name="' + field.name + '"]', form).some(function (r) { return r.checked; });
        } else {
          good = field.value.trim() !== "";
        }
        if (good && field.type === "email") {
          good = /^\S+@\S+\.\S+$/.test(field.value.trim());
        }
        if (good && field.hasAttribute("minlength")) {
          good = field.value.length >= parseInt(field.getAttribute("minlength"), 10);
        }
        field.classList.toggle("invalid", !good);
        if (!good) ok = false;
      });

      /* Совпадение паролей */
      var confirmField = $("#confirmPassword", form);
      if (confirmField) {
        var pwd = $('#regPassword', form);
        var match = pwd && confirmField.value === pwd.value && confirmField.value !== "";
        confirmField.classList.toggle("invalid", !match);
        if (!match) ok = false;
      }

      var success = $(".form-success", form);
      if (ok) {
        if (success) success.hidden = false;
        form.reset();
      }
    });

    /* Ошибка снимается при первом же вводе */
    form.addEventListener("input", function (e) {
      if (e.target.classList.contains("invalid")) e.target.classList.remove("invalid");
    });
    form.addEventListener("change", function (e) {
      if (e.target.classList.contains("invalid")) e.target.classList.remove("invalid");
    });
  });

  /* Показ/скрытие пароля */
  $$("[data-toggle-password]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var input = $(btn.getAttribute("data-toggle-password"));
      if (!input) return;
      input.type = (input.type === "password") ? "text" : "password";
      btn.textContent = (input.type === "password") ? "Показать" : "Скрыть";
    });
  });

  /* Лайки (делегирование — работает и для новых ответов) */
  document.addEventListener("click", function (e) {
    var btn = e.target.closest(".like-btn");
    if (!btn) return;
    btn.classList.toggle("liked");
    var m = btn.textContent.match(/\d+/);
    var n = m ? parseInt(m[1], 10) : 0;
    btn.textContent = btn.classList.contains("liked") ? "👍 " + (n + 1) : "👍 " + (n - 1);
  });

  /* Живой поиск + фильтр категорий (Инфо-Доска) */
  var search = $("#searchInput");
  var filter = $("#categoryFilter");
  function applyFilter() {
    var q = search ? search.value.trim().toLowerCase() : "";
    var cat = filter ? filter.value : "all";
    $$(".searchable").forEach(function (card) {
      var text = card.textContent.toLowerCase();
      var catOk = (cat === "all") || (card.getAttribute("data-category") === cat);
      card.hidden = !(catOk && (!q || text.indexOf(q) !== -1));
    });
  }
  if (search) search.addEventListener("input", applyFilter);
  if (filter) filter.addEventListener("change", applyFilter);

  /* Кнопка "наверх" (создаётся автоматически) */
  var toTop = document.createElement("button");
  toTop.className = "to-top";
  toTop.type = "button";
  toTop.setAttribute("aria-label", "Наверх");
  toTop.textContent = "↑";
  document.body.appendChild(toTop);
  toTop.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
  function onScroll() { toTop.classList.toggle("show", window.scrollY > 400); }
  window.addEventListener("scroll", onScroll);
  onScroll();

  /* Плавное появление карточек при скролле */
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add("visible");
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.08 });
    $$(".reveal").forEach(function (el) { io.observe(el); });
  } else {
    $$(".reveal").forEach(function (el) { el.classList.add("visible"); });
  }

  /* Живые часы (админ-панель) */
  var clock = $("#liveClock");
  if (clock) {
    function tick() { clock.textContent = new Date().toLocaleTimeString("ru-RU"); }
    tick();
    setInterval(tick, 1000);
  }
})();
