(() => {
  const pocitac = matchMedia('(min-width:960px)');
  const radky = [...document.querySelectorAll('.radek')];
  const hlavicky = radky.map((r) => r.querySelector('.hlavicka'));

  const nastav = (radek, otevrit) => {
    radek.classList.toggle('je-otevreny', otevrit);
    const h = radek.querySelector('.hlavicka');
    h.setAttribute('aria-expanded', String(otevrit));
  };
  const otevri = (radek) => radky.forEach((r) => nastav(r, r === radek));

  // Na mobilu se zavřením předchozího řádku posune stránka. Vybraný řádek proto zůstane na místě
  // a pak plynule vyjede nahoru, aby byl celý obsah v obraze.
  const klid = matchMedia('(prefers-reduced-motion:reduce)');
  const prepniRadek = (radek, otevrit) => {
    const pred = radek.getBoundingClientRect().top;
    otevri(otevrit ? radek : null);
    if (pocitac.matches) return;
    scrollBy({ top: radek.getBoundingClientRect().top - pred, behavior: 'instant' });
    if (otevrit) scrollTo({ top: scrollY + radek.getBoundingClientRect().top, behavior: klid.matches ? 'instant' : 'smooth' });
  };

  // Počítač: jeden řádek, úvodem Prodej. Mobil: na začátku vše zavřené, otevřený je nejvýš jeden.
  const vychozi = () => {
    if (pocitac.matches) otevri(radky.find((r) => r.classList.contains('je-otevreny')) || radky[0]);
    else otevri(null);
  };
  vychozi();
  pocitac.addEventListener('change', vychozi);

  hlavicky.forEach((h, i) => {
    h.addEventListener('click', (e) => {
      if (e.detail > 1) return; // druhé klepnutí dvojkliku nesmí řádek hned zavřít
      prepniRadek(radky[i], !radky[i].classList.contains('je-otevreny'));
    });
    h.addEventListener('keydown', (e) => {
      const n = hlavicky.length;
      const kam = { ArrowDown: (i + 1) % n, ArrowUp: (i - 1 + n) % n, Home: 0, End: n - 1 }[e.key];
      if (kam === undefined) return;
      e.preventDefault();
      hlavicky[kam].focus();
    });
  });

  // Fotky zavřených řádků dopředu, aby se otevřený řádek neukázal prázdný.
  addEventListener('load', () => {
    if (pocitac.matches) document.querySelectorAll('.foto').forEach((f) => { f.loading = 'eager'; });
  });

  // Menu na mobilu
  const tl = document.querySelector('.menu-tlacitko');
  const menu = document.getElementById('menu');
  const prepni = (ano) => {
    tl.setAttribute('aria-expanded', String(ano));
    tl.textContent = ano ? 'Zavřít' : 'Menu';
    menu.classList.toggle('je-otevrene', ano);
  };
  tl.addEventListener('click', () => prepni(tl.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.classList.contains('je-otevrene')) { prepni(false); tl.focus(); }
  });
  menu.addEventListener('click', (e) => {
    const a = e.target.closest('a');
    if (!a) return;
    prepni(false);
    const radek = radky.find((r) => '#' + r.id === a.getAttribute('href'));
    if (radek) { e.preventDefault(); prepniRadek(radek, true); radek.querySelector('.hlavicka').focus({ preventScroll: true }); }
  });

  // Téma do formuláře. Dokud formulář na stránce není, odkaz otevře e-mail s předmětem.
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-tema]');
    const pole = document.querySelector('#formular [name="tema"]');
    if (!a || !pole) return;
    e.preventDefault();
    pole.value = a.dataset.tema;
    pole.closest('form').scrollIntoView();
    pole.focus({ preventScroll: true });
  });
})();
