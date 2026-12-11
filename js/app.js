(function () {
  "use strict";

  /* ---------- header on scroll ---------- */
  var header = document.querySelector(".header");
  function onScroll() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 10);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- mobile menu ---------- */
  var burger = document.querySelector(".burger");
  var menu = document.querySelector(".mobile-menu");
  if (burger && menu) {
    burger.addEventListener("click", function () {
      var open = menu.classList.toggle("is-open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
      document.body.style.overflow = open ? "hidden" : "";
    });
    menu.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        menu.classList.remove("is-open");
        burger.setAttribute("aria-expanded", "false");
        document.body.style.overflow = "";
      });
    });
  }

  /* ---------- reveal on scroll ---------- */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealEls.length) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-in"); });
  }

  /* ---------- FAQ accordion ---------- */
  var faqItems = document.querySelectorAll(".faq__item");
  faqItems.forEach(function (item) {
    var btn = item.querySelector(".faq__q");
    var panel = item.querySelector(".faq__a");
    if (!btn || !panel) return;
    btn.addEventListener("click", function () {
      var isOpen = item.classList.contains("is-open");
      faqItems.forEach(function (other) {
        if (other === item) return;
        other.classList.remove("is-open");
        var oBtn = other.querySelector(".faq__q");
        var oPanel = other.querySelector(".faq__a");
        if (oBtn) oBtn.setAttribute("aria-expanded", "false");
        if (oPanel) oPanel.style.maxHeight = "0px";
      });
      item.classList.toggle("is-open", !isOpen);
      btn.setAttribute("aria-expanded", isOpen ? "false" : "true");
      panel.style.maxHeight = isOpen ? "0px" : panel.scrollHeight + "px";
    });
  });

  /* ---------- portfolio filters ---------- */
  var filterBar = document.querySelector(".filters");
  if (filterBar) {
    var filters = Array.from(filterBar.querySelectorAll(".filter"));
    var figures = Array.from(document.querySelectorAll(".gallery figure"));
    var empty = document.querySelector(".gallery__empty");

    function applyFilter(cat, scroll) {
      filters.forEach(function (f) {
        f.classList.toggle("is-active", f.dataset.filter === cat);
      });
      var shown = 0;
      figures.forEach(function (fig) {
        var match = cat === "all" || fig.dataset.cat === cat;
        fig.hidden = !match;
        if (match) shown++;
      });
      if (empty) empty.hidden = shown > 0;
      if (scroll) {
        var top = filterBar.getBoundingClientRect().top + window.scrollY - 74;
        window.scrollTo({ top: top, behavior: "smooth" });
      }
    }

    filters.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var cat = btn.dataset.filter;
        applyFilter(cat, false);
        var url = new URL(window.location.href);
        if (cat === "all") url.searchParams.delete("cat");
        else url.searchParams.set("cat", cat);
        history.replaceState(null, "", url.toString());
      });
    });

    var initial = new URL(window.location.href).searchParams.get("cat") || "portrait";
    if (!filters.some(function (f) { return f.dataset.filter === initial; })) initial = "portrait";
    applyFilter(initial, false);
  }

  /* ---------- lightbox ---------- */
  var lb = document.querySelector(".lightbox");
  if (lb) {
    var lbImg = lb.querySelector("img");
    var lbPlace = lb.querySelector(".lightbox__place");
    var imgs = [];
    var index = 0;

    function collect() {
      imgs = Array.from(document.querySelectorAll(".gallery figure:not([hidden]) img"));
    }

    function show(i) {
      index = (i + imgs.length) % imgs.length;
      var img = imgs[index];
      if (!img) return;
      lbImg.src = img.dataset.full || img.src;
      lbImg.alt = img.alt || "";
      if (lbPlace) lbPlace.textContent = index + 1 + " / " + imgs.length;
    }

    function open(img) {
      collect();
      var i = imgs.indexOf(img);
      show(i < 0 ? 0 : i);
      lb.classList.add("is-open");
      document.body.style.overflow = "hidden";
    }

    function close() {
      lb.classList.remove("is-open");
      document.body.style.overflow = "";
      lbImg.src = "";
    }

    document.addEventListener("click", function (e) {
      var img = e.target.closest(".gallery img");
      if (img) open(img);
    });

    lb.addEventListener("click", function (e) {
      if (e.target === lb || e.target.closest(".lightbox__close")) close();
      else if (e.target.closest(".lightbox__btn--prev")) show(index - 1);
      else if (e.target.closest(".lightbox__btn--next")) show(index + 1);
    });

    document.addEventListener("keydown", function (e) {
      if (!lb.classList.contains("is-open")) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") show(index - 1);
      if (e.key === "ArrowRight") show(index + 1);
    });
  }

  /* ---------- contact form ---------- */
  var lastRequest = "";
  var form = document.querySelector(".form form");
  if (form) {
    var result = document.querySelector(".form-result");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = (form.elements.name && form.elements.name.value || "").trim();
      var contact = (form.elements.contact && form.elements.contact.value || "").trim();
      var type = (form.elements.type && form.elements.type.value || "").trim();
      var date = (form.elements.date && form.elements.date.value || "").trim();
      var msg = (form.elements.message && form.elements.message.value || "").trim();

      if (!name || !contact) {
        if (result) {
          result.innerHTML = "<b>Заполните, пожалуйста, имя и контакт</b> - так я смогу ответить.";
          result.classList.add("is-open");
        }
        return;
      }

      var lines = [
        "Заявка на фотосессию",
        "Имя: " + name,
        "Контакт: " + contact,
        type ? "Съёмка: " + type : "",
        date ? "Желаемая дата: " + date : "",
        msg ? "Комментарий: " + msg : ""
      ].filter(Boolean);

      var text = lines.join("\n");
      lastRequest = text;
      if (result) {
        result.innerHTML =
          "<b>Заявка готова.</b> Отправьте её мне в Telegram или ВКонтакте - я отвечу и подтвержу дату.<br><br>" +
          "<span class=\"form-result__text\" style=\"white-space:pre-line\">" +
          text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;") +
          "</span><br>" +
          "<button class=\"btn btn--ghost form-result__copy\" type=\"button\">Скопировать текст</button>";
        result.classList.add("is-open");
        result.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    });
  }

  /* ---------- copy request ---------- */
  document.addEventListener("click", function (e) {
    var btn = e.target.closest(".form-result__copy");
    if (!btn) return;
    var done = function () {
      btn.textContent = "Скопировано";
      setTimeout(function () { btn.textContent = "Скопировать текст"; }, 2200);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(lastRequest).then(done, function () {
        btn.textContent = "Выделите текст вручную";
      });
    } else {
      btn.textContent = "Выделите текст вручную";
    }
  });

  /* ---------- year ---------- */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
})();
