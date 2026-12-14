/* js/general/coming_soon.js
   Intellecta is in alpha, so some pages are still on the build list.
   Any link or form marked with data-planned="Page name" opens a short, friendly
   dialog instead of a 404. When a page ships, delete its data-planned attribute.

   Add it to a page with:
   <script src="js/general/coming_soon.js" data-join="#contribute" defer></script>
   (data-join is where the "See how you can help" button goes, relative to that page.) */
(function () {
  'use strict';

  var me = document.currentScript;
  var joinUrl = (me && me.getAttribute('data-join')) || '#join';
  var dlg = null;

  function build() {
    dlg = document.createElement('dialog');
    dlg.className = 'soon';
    dlg.setAttribute('aria-labelledby', 'soon-title');
    dlg.innerHTML =
      '<h2 id="soon-title">Still being built</h2>' +
      '<p id="soon-text"></p>' +
      '<p>Intellecta is in alpha. We are building Calculus I and Classical Physics first, and we are looking for founding contributors to help write our opening courses.</p>' +
      '<p class="soon-actions"><a class="btn-primary" href="' + joinUrl + '">See how you can help</a> ' +
      '<button type="button" class="btn-secondary">Got it</button></p>';
    document.body.appendChild(dlg);

    dlg.querySelector('button').addEventListener('click', function () { dlg.close(); });
    dlg.querySelector('a').addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('click', function (e) { /* click on the backdrop closes it */
      var r = dlg.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dlg.close();
    });
  }

  function open(name) {
    if (!dlg) build();
    var label = name || 'This page';
    var text = dlg.querySelector('#soon-text');
    text.textContent = '';
    var b = document.createElement('strong');
    b.textContent = label;
    text.appendChild(b);
    text.appendChild(document.createTextNode(' is on our build list, but it is not ready yet.'));
    if (typeof dlg.showModal === 'function') dlg.showModal();
    else window.alert(label + ' is not built yet.');
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a[data-planned]') : null;
    if (!a) return;
    e.preventDefault();
    open(a.getAttribute('data-planned'));
  });

  document.addEventListener('submit', function (e) {
    var f = e.target;
    if (f && f.hasAttribute && f.hasAttribute('data-planned')) {
      e.preventDefault();
      open(f.getAttribute('data-planned'));
    }
  });
})();