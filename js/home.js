/* Home view: the parts that depend on data (museum chips in "Your journey starts here"). */
(function (App) {
  'use strict';
  const list = document.getElementById('homeMuseums');

  function renderMuseums() {
    list.innerHTML = (window.MUSEUMS || []).map((m, i) =>
      `<li><button type="button" class="j-chip" data-museum="${m.id}">
         <span class="j-chip__n">${App.num(i + 1)}</span><span>${App.loc(m.name)}</span>
       </button></li>`).join('');
  }
  list.addEventListener('click', e => {
    const b = e.target.closest('[data-museum]');
    if (b && App.openMuseum) App.openMuseum(b.dataset.museum);
  });

  // goal numbers 01–06 in the language's digits
  function renderNumbers() {
    document.querySelectorAll('.goal__n').forEach(el => { el.textContent = App.num(0) + App.num(el.dataset.num); });
  }

  // the supervisor's name with its title, from data/thanks.js (the only place names are written)
  function renderSupervisor() {
    const T = window.THANKS; if (!T) return;
    document.querySelectorAll('[data-supervisor]').forEach(el => { el.textContent = App.loc(T.honor).replace('{n}', App.loc(T.supervisor)); });
  }

  App.onLang(() => { renderMuseums(); renderNumbers(); renderSupervisor(); });
})(window.App);
