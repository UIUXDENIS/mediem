/* Mod de joc: singur / în doi. Păstrat în localStorage (dacă e disponibil). */
const Players = (() => {
  const DEF = ['Persoana 1', 'Persoana 2'];
  const st = { two: true, names: DEF.slice() };
  try {
    const j = JSON.parse(localStorage.getItem('mediem-players'));
    if (j && typeof j.two === 'boolean') st.two = j.two;
    if (j && Array.isArray(j.names)) st.names = [0, 1].map(i => String(j.names[i] || '').slice(0, 20) || DEF[i]);
  } catch (e) {}

  const save = () => { try { localStorage.setItem('mediem-players', JSON.stringify(st)); } catch (e) {} };
  const emit = type => window.dispatchEvent(new CustomEvent('players:change', { detail: { type } }));
  const paint = () => {
    document.body.classList.toggle('solo', !st.two);
    document.querySelectorAll('[data-mode]').forEach(b => b.setAttribute('aria-pressed', String((b.dataset.mode === '2') === st.two)));
    document.querySelectorAll('[data-pname]').forEach(el => { el.textContent = st.names[+el.dataset.pname]; });
  };

  document.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => {
    const two = b.dataset.mode === '2';
    if (two === st.two) return;
    st.two = two; save(); paint(); emit('mode');
  });
  [0, 1].forEach(i => {
    const inp = document.getElementById('name' + (i + 1));
    inp.value = st.names[i];
    inp.oninput = () => { st.names[i] = inp.value.trim().slice(0, 20) || DEF[i]; save(); paint(); emit('name'); };
    inp.onblur = () => { inp.value = st.names[i]; };
    inp.onkeydown = e => { if (e.key === 'Enter') inp.blur(); };
  });
  paint();

  return { get two() { return st.two; }, name: i => st.names[i], paint };
})();
