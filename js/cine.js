function setupCards(id, names, write) {
  const list = document.getElementById(id + 'Cards'), drop = document.getElementById(id + 'Drop');

  function make(key) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'cine-card'; b.dataset.key = key;
    b.innerHTML = `<img src="img/${id}/${key}.jpg" alt="${names[key]}">`;
    return b;
  }
  const notes = {};
  const source = key => list.querySelector(`[data-key="${key}"]`);
  function add(key) {
    if (source(key).classList.contains('used')) return;
    source(key).classList.add('used');
    const c = make(key);
    c.title = 'Apasă ca să scoți cardul';
    let item = c;
    if (write) {
      item = document.createElement('div'); item.className = 'cine-answer';
      const t = document.createElement('textarea');
      t.rows = 4; t.placeholder = 'Scrie răspunsul tău aici…';
      t.setAttribute('aria-label', names[key]);
      t.value = notes[key] || '';
      t.oninput = () => { notes[key] = t.value; };
      item.append(c, t);
    }
    c.onclick = () => { item.remove(); source(key).classList.remove('used'); source(key).setAttribute('aria-pressed', false); };
    drop.appendChild(item);
  }
  const inside = e => {
    const r = drop.getBoundingClientRect();
    return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
  };

  Object.keys(names).forEach(key => {
    const c = make(key);
    let start, ghost, dragged = false;
    const end = () => { ghost?.remove(); ghost = start = null; drop.classList.remove('over'); };
    c.onpointerdown = e => {
      dragged = false;
      if (e.pointerType !== 'mouse' || e.button || c.classList.contains('used')) return;
      start = e; c.setPointerCapture(e.pointerId);
    };
    c.onpointermove = e => {
      if (!start) return;
      if (!ghost) {
        if (Math.hypot(e.clientX - start.clientX, e.clientY - start.clientY) < 8) return;
        dragged = true;
        ghost = c.firstChild.cloneNode(); ghost.className = 'cine-ghost';
        document.body.appendChild(ghost);
      }
      ghost.style.left = e.clientX + 'px'; ghost.style.top = e.clientY + 'px';
      drop.classList.toggle('over', inside(e));
    };
    c.onpointerup = e => { if (ghost && inside(e)) add(key); end(); };
    c.onpointercancel = end;
    c.onclick = () => {
      if (dragged) { dragged = false; return; }
      const top = c.getBoundingClientRect().top;
      const chosen = drop.querySelector(`.cine-card[data-key="${key}"]`);
      if (chosen) chosen.click(); else add(key);
      // cardul atins rămâne pe loc, chiar dacă zona de sus își schimbă înălțimea
      window.scrollBy({top: c.getBoundingClientRect().top - top, behavior: 'instant'});
      c.setAttribute('aria-pressed', c.classList.contains('used'));
      if (write && !chosen && matchMedia('(max-width:700px)').matches)
        drop.lastElementChild.scrollIntoView({behavior: 'smooth', block: 'center'});
    };
    list.appendChild(c);
  });
  document.getElementById(id + 'Reset').onclick = () => {
    drop.querySelectorAll('.cine-card').forEach(c => c.click());
    Object.keys(notes).forEach(key => delete notes[key]);
  };
}
setupCards('ce', {stricat:'A stricat ceva', scris:'A scris pe un obiect fără permisiune', adult:'A rănit un adult', copil:'A rănit un copil', nesiguranta:'Se simte în nesiguranță', nerespectuos:'S-a purtat nerespectuos', deranjat:'A deranjat pe cineva / o activitate', galagie:'A făcut gălăgie', distrus:'A rupt / distrus un obiect', fugit:'A fugit', aruncat:'A aruncat ceva', indicatii:'Nu respectă indicațiile', vulgar:'A folosit limbaj vulgar', ascuns:'S-a ascuns de un adult', altceva:'Altceva / ceva diferit'});
setupCards('cine', {elev:'Elev / elevă', profesor:'Profesor / profesoară', mama:'Mama', tata:'Tata', sora:'Sora', frate:'Fratele', altcineva:'Altcineva'});
setupCards('cum', {'speriat':'Speriat / speriată', 'disperat':'Disperat / disperată', 'plictisit':'Plictisit / plictisită', 'flamand':'Flămând / flămândă', 'singur':'Singur / singură', 'furios':'Furios / furioasă', 'tremura':'Tremura', 'confuz':'Confuz / confuză', 'dezamagit':'Dezamăgit / dezamăgită', 'mandru':'Mândru / mândră', 'trist':'Trist / tristă', 'bolnav':'Bolnav / bolnavă', 'ametit':'Amețit / amețită', 'rusinat':'Rușinat / rușinată', 'entuziasmat':'Entuziasmat / entuziasmată', 'se-simtea-rau':'Se simțea rău', 'surprins':'Surprins / surprinsă', 'insetat':'Însetat / însetată', 'frustrat':'Frustrat / frustrată', 'fericit':'Fericit / fericită', 'nelinistit':'Neliniștit / neliniștită', 'obosit':'Obosit / obosită', 'ingrijorat':'Îngrijorat / îngrijorată', 'nu-stiu':'Nu știu', 'altceva':'Altceva'});
setupCards('emotii', {'fericit':'Fericit / fericită', 'suparat':'Supărat / supărată', 'nervos':'Nervos / nervoasă', 'furios':'Furios / furioasă', 'trist':'Trist / tristă', 'frustrat':'Frustrat / frustrată', 'obosit':'Obosit / obosită', 'speriat':'Speriat / speriată', 'agitat':'Agitat / agitată', 'ingrijorat':'Îngrijorat / îngrijorată', 'surprins':'Surprins / surprinsă', 'glumet':'Glumeț / glumeață', 'calm':'Calm / calmă', 'entuziasmat':'Entuziasmat / entuziasmată', 'plictisit':'Plictisit / plictisită', 'dezgustat':'Dezgustat / dezgustată', 'confuz':'Confuz / confuză', 'mandru':'Mândru / mândră', 'alte-ganduri':'Alte gânduri / emoții'});
setupCards('face', {acum:'Cum ai putea să faci lucrurile mai bine acum?', viitor:'Ce ai face altfel data viitoare?', departe:'Ce crezi că vei face mai departe?', ajutor:'Ai vrea să te ajute cineva cu asta?'}, true);
