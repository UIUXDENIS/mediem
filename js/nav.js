const links=[...document.querySelectorAll('.nav a')];
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)links.forEach(a=>{const on=a.hash==='#'+e.target.id;a.classList.toggle('on',on);if(on){const n=a.parentNode;n.scrollTo({left:a.offsetLeft-(n.clientWidth-a.offsetWidth)/2,behavior:'smooth'})}})}),{rootMargin:'-50% 0px -50% 0px'});
document.querySelectorAll('.sec').forEach(s=>io.observe(s));
