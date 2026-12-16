function setupCards(id, names) {
  const list = document.getElementById(id + 'Cards'), drop = document.getElementById(id + 'Drop');

  function make(key) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'cine-card'; b.dataset.key = key;
    b.innerHTML = `<img src="img/${id}/${key}.jpg" alt="${names[key]}">`;
    return b;
  }
  const source = key => list.querySelector(`[data-key="${key}"]`);
  function add(key) {
    if (source(key).classList.contains('used')) return;
    source(key).classList.add('used');
    const c = make(key);
    c.title = 'Apasă ca să scoți cardul';
    c.onclick = () => { c.remove(); source(key).classList.remove('used'); };
    drop.appendChild(c);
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
      if (e.button || c.classList.contains('used')) return;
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
    c.onclick = () => { if (!dragged) add(key); dragged = false; };
    list.appendChild(c);
  });
  document.getElementById(id + 'Reset').onclick = () => drop.querySelectorAll('.cine-card').forEach(c => c.click());
}
setupCards('cine', {elev:'Elev / elevă', profesor:'Profesor / profesoară', mama:'Mama', tata:'Tata', sora:'Sora', frate:'Fratele', altcineva:'Altcineva'});
setupCards('face', {acum:'Cum ai putea să faci lucrurile mai bine acum?', viitor:'Ce ai face altfel data viitoare?', departe:'Ce crezi că vei face mai departe?', ajutor:'Ai vrea să te ajute cineva cu asta?'});
