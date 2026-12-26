(function(){
 var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(reduce||!('IntersectionObserver' in window))return;
 document.documentElement.classList.add('gd-motion');
 var targets=document.querySelectorAll('.intro-inner, .library-head, .rows .row, .finale-inner');
 var io=new IntersectionObserver(function(entries){entries.forEach(function(e){if(e.isIntersecting){e.target.classList.add('is-in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px',threshold:0.08});
 targets.forEach(function(t){t.classList.add('gd-reveal');io.observe(t)});
 // Safety net: never leave content hidden (e.g. anchor jumps, print).
 window.addEventListener('beforeprint',function(){targets.forEach(function(t){t.classList.add('is-in')})});
 setTimeout(function(){targets.forEach(function(t){var r=t.getBoundingClientRect();if(r.top<window.innerHeight&&r.bottom>0)t.classList.add('is-in')})},2500);
})();
