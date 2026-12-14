// PZP — Navigation. Ohne Bibliotheken, ohne Fremdaufrufe.
(() => {
  // Megamenü Leistungen: öffnet beim Hover (Maus) und per Knopf (Tastatur, Touch).
  // Escape, Klick außerhalb und Fokus außerhalb schließen.
  const knopf = document.querySelector(".mega-knopf");
  const mega = document.getElementById("mega");
  if (knopf && mega) {
    const li = knopf.closest("li");
    let timer;
    const setze = (offen) => {
      clearTimeout(timer);
      knopf.setAttribute("aria-expanded", String(offen));
      mega.hidden = !offen;
      li.classList.toggle("ist-offen", offen);
    };
    knopf.addEventListener("click", () => setze(mega.hidden));
    if (matchMedia("(hover: hover)").matches) {
      li.addEventListener("mouseenter", () => { clearTimeout(timer); timer = setTimeout(() => setze(true), 90); });
      li.addEventListener("mouseleave", () => { clearTimeout(timer); timer = setTimeout(() => setze(false), 220); });
    }
    document.addEventListener("keydown", (ev) => {
      if (ev.key === "Escape" && !mega.hidden) { setze(false); knopf.focus(); }
    });
    document.addEventListener("click", (ev) => { if (!li.contains(ev.target)) setze(false); });
    li.addEventListener("focusout", (ev) => { if (ev.relatedTarget && !li.contains(ev.relatedTarget)) setze(false); });
  }

  // Mobiles Menü: natives <dialog> macht den Rest der Seite inert und hält den Fokus
  const menue = document.getElementById("menue");
  const auf = document.querySelector(".menue-knopf");
  if (menue && auf) {
    auf.addEventListener("click", () => {
      menue.showModal();
      auf.setAttribute("aria-expanded", "true");
    });
    menue.querySelector(".menue-zu").addEventListener("click", () => menue.close());
    menue.addEventListener("close", () => { auf.setAttribute("aria-expanded", "false"); auf.focus(); });
    menue.addEventListener("click", (ev) => { if (ev.target === menue) menue.close(); });
    // Sprungmarken auf derselben Seite: Menü schließen und erst danach zum Abschnitt springen
    menue.querySelectorAll("a[href*='#']").forEach((a) => a.addEventListener("click", (ev) => {
      const ziel = new URL(a.href);
      if (ziel.pathname !== location.pathname) return;
      const abschnitt = document.getElementById(ziel.hash.slice(1));
      menue.close();
      if (!abschnitt) return;
      ev.preventDefault();
      history.pushState(null, "", ziel.hash);
      requestAnimationFrame(() => abschnitt.scrollIntoView());
    }));
  }

  // Formulare (Bewerbung, Erstgespräch): senden ohne Seitenwechsel, Rückmeldung unter dem Knopf.
  // Ohne JavaScript schickt der Browser das Formular normal ab und senden.php antwortet mit einer eigenen Seite.
  document.querySelectorAll("form[data-form]").forEach((form) => {
    const status = form.querySelector(".form-status");
    const knopf = form.querySelector("button[type=submit]");
    const melde = (art, text) => { status.dataset.art = art; status.textContent = text; };
    form.addEventListener("submit", async (ev) => {
      ev.preventDefault();
      const datei = form.querySelector("input[type=file]");
      if (datei && datei.files[0] && datei.files[0].size > 10 * 1024 * 1024) {
        melde("fehler", "Die Datei ist größer als 10 MB. Bitte wähle eine kleinere Datei."); status.focus(); return;
      }
      knopf.disabled = true;
      melde("", "Wird gesendet …");
      try {
        if (document.body.hasAttribute("data-vorschau")) throw new Error("Vorschau: Das Formular wird erst auf dem Server der Kanzlei angeschlossen. Es wurde nichts gesendet.");
        const antwort = await fetch(form.action, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } });
        const daten = await antwort.json().catch(() => ({}));
        if (!antwort.ok || !daten.ok) throw new Error(daten.fehler || form.dataset.fehler);
        form.reset();
        melde("ok", form.dataset.danke);
      } catch (fehler) {
        melde("fehler", fehler instanceof TypeError ? form.dataset.fehler : fehler.message);
      } finally {
        knopf.disabled = false;
        status.focus();
      }
    });
  });
})();
