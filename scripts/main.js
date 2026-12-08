 (function () {
   document.documentElement.classList.add("js");
   var $ = function (i) {
       return document.getElementById(i);
     },
     me = $("me"),
     pic = $("fig"),
     say = $("say"),
     prog = $("prog"),
     big = $("big"),
     sun = $("sun"),
     ra = $("ra"),
     words = $("words");

   /* split words */
   var ws = words.textContent.trim().split(/\s+/);
   words.innerHTML = ws
     .map(function (w) {
       return "<span>" + w + " </span>";
     })
     .join("");
   var wsp = words.children,
     cx = null,
     cy = 0,
     ty = 0,
     vx = 0,
     side = "r",
     hold = false,
     yf = 0.3,
     gt;

   function upd() {
     var y = scrollY,
       vh = innerHeight,
       w = innerWidth,
       max = document.documentElement.scrollHeight - vh,
       p = max ? y / max : 0;
     var dsk = w > 800;
     ty = dsk
       ? Math.max(112, yf * vh - me.offsetHeight * 0.45)
       : vh -
         me.offsetHeight * 0.7 -
         180 +
         Math.sin(p * Math.PI * 3) * 0.04 * vh;
     prog.style.transform = "scaleX(" + p + ")";
     big.style.transform = "translate3d(" + -y * 0.35 + "px,0,0)";
     sun.style.transform =
       "translate3d(0," + y * 0.28 + "px,0) rotate(" + y * 0.06 + "deg)";
     ra.style.transform =
       "rotate(-1.5deg) translate3d(" + -y * 0.45 + "px,0,0)";
     var r = words.getBoundingClientRect(),
       t = (vh * 0.85 - r.top) / (vh * 0.5),
       n = Math.floor(t * wsp.length);
     for (var i = 0; i < wsp.length; i++) wsp[i].classList.toggle("on", i < n);
   }

   var tick = false;
   addEventListener(
     "scroll",
     function () {
       if (!tick) {
         tick = true;
         requestAnimationFrame(function () {
           upd();
           tick = false;
         });
       }
     },
     { passive: true },
   );
   addEventListener("resize", upd);
   addEventListener("load", upd);
   upd();

   function hid(s) {
     return s === "r" ? innerWidth + 12 : -me.offsetWidth - 12;
   }
   function peek(s) {
     var d = innerWidth > 800 ? -40 : -24;
     return s === "r" ? innerWidth - me.offsetWidth - d : d;
   }

   function loop() {
     var gx = hold ? hid(side) : peek(side);
     if (cx === null) {
       cx = hid(side);
       cy = ty;
     }
     var st = (gx - cx) * 0.06;
     cx += st;
     vx += (st - vx) * 0.15;
     cy += (ty - cy) * 0.06;
     me.style.transform = "translate3d(" + cx + "px," + cy + "px,0)";
     var tilt =
       Math.max(-6, Math.min(6, (ty - cy) * 0.1)) * (side === "r" ? -1 : 1);
     pic.style.transform =
       "scaleX(" + (side === "r" ? 1 : -1) + ") rotate(" + tilt + "deg)";
     requestAnimationFrame(loop);
   }

   /* glow overlay */
   var im = $("pic"),
     ol = im.cloneNode();
   ol.id = "";
   ol.className = "ol";
   ol.setAttribute("aria-hidden", "true");
   im.parentNode.insertBefore(ol, im);

   function goTo(s, txt, y) {
     yf = y;
     if (s === side && !hold) {
       say.textContent = txt;
       return;
     }
     hold = true;
     me.classList.add("out");
     clearTimeout(gt);
     gt = setTimeout(function () {
       side = s;
       me.className = s;
       cx = hid(s);
       say.textContent = txt;
       hold = false;
     }, 750);
   }
   loop();

   /* dark mode */
   var root = document.documentElement,
     tg = $("tg");
   function isDark() {
     var t = root.getAttribute("data-theme");
     return t
       ? t === "dark"
       : matchMedia("(prefers-color-scheme:dark)").matches;
   }
   function sync() {
     tg.setAttribute("aria-checked", isDark());
   }
   tg.addEventListener("click", function () {
     root.setAttribute("data-theme", isDark() ? "light" : "dark");
     sync();
   });
   matchMedia("(prefers-color-scheme:dark)").addEventListener("change", sync);
   sync();

   /* speech by section crossing viewport centre */
   var io = new IntersectionObserver(
     function (es) {
       es.forEach(function (e) {
         if (e.isIntersecting) {
           goTo(
             e.target.dataset.side || side,
             e.target.dataset.say,
             parseFloat(e.target.dataset.y) || 0.3,
           );
           e.target.classList.add("in");
         }
       });
     },
     { rootMargin: "-50% 0px -50% 0px" },
   );
   document.querySelectorAll("[data-say]").forEach(function (s) {
     io.observe(s);
   });

   var io2 = new IntersectionObserver(
     function (es) {
       es.forEach(function (e) {
         if (e.isIntersecting) e.target.parentElement.classList.add("in");
       });
     },
     { threshold: 0.4 },
   );
   document.querySelectorAll(".mask").forEach(function (m) {
     io2.observe(m);
   });

   var io3 = new IntersectionObserver(
     function (es) {
       es.forEach(function (e) {
         if (e.isIntersecting) {
           e.target.classList.add("vis");
           io3.unobserve(e.target);
         }
       });
     },
     { threshold: 0.15 },
   );
   document.querySelectorAll(".rv,.build").forEach(function (m) {
     io3.observe(m);
   });
 })();