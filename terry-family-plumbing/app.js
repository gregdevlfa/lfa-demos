(function(){
  var btn = document.getElementById('menuBtn');
  var drawer = document.getElementById('mobileDrawer');
  if(btn && drawer){
    btn.addEventListener('click', function(){
      var open = drawer.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  // Signature scroll motion: replays smoothly scrolling down and back up
  var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var nodes = document.querySelectorAll('[data-reveal]');
  if(!prefersReduced && 'IntersectionObserver' in window && nodes.length){
    document.documentElement.classList.add('js-anim');
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(e){
        if(e.isIntersecting){ e.target.classList.add('is-visible'); }
        else { e.target.classList.remove('is-visible'); }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -24px 0px' });
    nodes.forEach(function(n){ io.observe(n); });
  }

  // Contact form demo confirmation
  var form = document.getElementById('serviceForm');
  var ok = document.getElementById('formOk');
  if(form && ok){
    form.addEventListener('submit', function(ev){
      ev.preventDefault();
      var name = document.getElementById('fName');
      var phone = document.getElementById('fPhone');
      if(name && !name.value.trim()){ name.focus(); return; }
      if(phone && !phone.value.trim()){ phone.focus(); return; }
      ok.classList.add('show');
      form.reset();
    });
  }
})();
