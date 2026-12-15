// Light client-side password gate. Hides the page until the right password is
// entered, then remembers it for this browser tab session (sessionStorage).
// NOT real security: the site files are still publicly downloadable.
// To change the password: run `./build-dist.sh --hash "new password"` and paste
// the printed hash into PASSWORD_HASH below.
(function () {
  var PASSWORD_HASH = '3150b27c1d8225dc1812a03b81f965b25c1bec077bdc09d0781053607b935013';
  var KEY = 'circuslindz-unlocked';
  var root = document.documentElement;

  try {
    if (sessionStorage.getItem(KEY) === PASSWORD_HASH) return;
  } catch (e) {}

  root.classList.add('pw-locked');
  var style = document.createElement('style');
  style.textContent =
    'html.pw-locked body > :not(#pw-gate){display:none !important}' +
    '#pw-gate{position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;' +
    'background:#14101c;color:#f6f1ea;font-family:"Plus Jakarta Sans",system-ui,sans-serif;padding:24px}' +
    '#pw-gate form{width:100%;max-width:340px;text-align:center}' +
    '#pw-gate h1{font-family:Fraunces,Georgia,serif;font-size:2rem;margin:0 0 8px;letter-spacing:.04em}' +
    '#pw-gate p{margin:0 0 20px;opacity:.75}' +
    '#pw-gate input{width:100%;box-sizing:border-box;padding:12px 14px;border-radius:10px;border:1px solid #4a3d5c;' +
    'background:#1f1829;color:inherit;font-size:1rem;margin-bottom:12px}' +
    '#pw-gate button{width:100%;padding:12px;border:0;border-radius:10px;background:#e8578a;color:#fff;' +
    'font-weight:700;font-size:1rem;cursor:pointer}' +
    '#pw-gate .pw-error{color:#ff9db8;min-height:1.4em;margin:10px 0 0}';
  document.head.appendChild(style);

  function sha256(str) {
    var K = [], H = [], i, j;
    function frac(x) { return ((x - Math.floor(x)) * 4294967296) | 0; }
    for (var n = 2, c = 0; c < 64; n++) {
      for (j = 2; j * j <= n && n % j; j++);
      if (j * j > n) { if (c < 8) H[c] = frac(Math.sqrt(n)); K[c++] = frac(Math.cbrt(n)); }
    }
    var bytes = unescape(encodeURIComponent(str)), len = bytes.length, words = [];
    for (i = 0; i < len; i++) words[i >> 2] |= bytes.charCodeAt(i) << (24 - (i % 4) * 8);
    words[len >> 2] |= 0x80 << (24 - (len % 4) * 8);
    words[(((len + 8) >> 6) << 4) + 15] = len * 8;
    function rotr(x, r) { return (x >>> r) | (x << (32 - r)); }
    for (i = 0; i < words.length; i += 16) {
      var W = [], a = H[0], b = H[1], c2 = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
      for (j = 0; j < 64; j++) {
        if (j < 16) W[j] = words[i + j] | 0;
        else {
          var s0 = rotr(W[j - 15], 7) ^ rotr(W[j - 15], 18) ^ (W[j - 15] >>> 3);
          var s1 = rotr(W[j - 2], 17) ^ rotr(W[j - 2], 19) ^ (W[j - 2] >>> 10);
          W[j] = (W[j - 16] + s0 + W[j - 7] + s1) | 0;
        }
        var t1 = (h + (rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)) + ((e & f) ^ (~e & g)) + K[j] + W[j]) | 0;
        var t2 = ((rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)) + ((a & b) ^ (a & c2) ^ (b & c2))) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0; d = c2; c2 = b; b = a; a = (t1 + t2) | 0;
      }
      H = [a, b, c2, d, e, f, g, h].map(function (v, k) { return (H[k] + v) | 0; });
    }
    return H.map(function (v) { return ('00000000' + (v >>> 0).toString(16)).slice(-8); }).join('');
  }

  function showGate() {
    var gate = document.createElement('div');
    gate.id = 'pw-gate';
    gate.innerHTML =
      '<form autocomplete="off">' +
      '<h1>CIRCUSLINDZ</h1>' +
      '<p>This site is private for now. Please enter the password.</p>' +
      '<input type="password" aria-label="Password" placeholder="Password" required />' +
      '<button type="submit">Enter</button>' +
      '<p class="pw-error" role="alert"></p>' +
      '</form>';
    document.body.appendChild(gate);
    var input = gate.querySelector('input');
    input.focus();
    gate.querySelector('form').addEventListener('submit', function (ev) {
      ev.preventDefault();
      if (sha256(input.value) === PASSWORD_HASH) {
        try { sessionStorage.setItem(KEY, PASSWORD_HASH); } catch (e) {}
        root.classList.remove('pw-locked');
        gate.remove();
      } else {
        gate.querySelector('.pw-error').textContent = 'That password isn’t right. Try again.';
        input.value = '';
        input.focus();
      }
    });
  }

  if (document.body) showGate();
  else document.addEventListener('DOMContentLoaded', showGate);
})();
