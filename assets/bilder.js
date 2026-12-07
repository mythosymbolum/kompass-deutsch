/* Kompass Deutsch — рисованные картинки в стиле Skizzenheft.
   Использование: BILD.tisch → строка <svg>. В уроке: '<span class="pic">' + BILD.tisch + '</span>'.
   Контур 3–4 px #2d2a26, плоская заливка палитрой курса. */
(function () {
  var INK = '#2d2a26', W = '#ffffff', Y = '#ffd44d', YS = '#ffe9a8', B = '#3d6e9e', BS = '#e7f0f8',
      R = '#c8553d', G = '#4f8442', O = '#f0c24a', P = '#f3e6cc';
  function svg(body, label) {
    return '<svg viewBox="0 0 100 100" role="img" aria-label="' + label + '" xmlns="http://www.w3.org/2000/svg">' +
      '<g stroke="' + INK + '" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">' + body + '</g></svg>';
  }
  window.BILD = {
    tisch: svg('<line x1="20" y1="45" x2="20" y2="86"/><line x1="80" y1="45" x2="80" y2="86"/>' +
      '<line x1="30" y1="45" x2="30" y2="78"/><line x1="70" y1="45" x2="70" y2="78"/>' +
      '<rect x="10" y="35" width="80" height="11" rx="3" fill="' + O + '"/>', 'Tisch'),
    stuhl: svg('<line x1="31" y1="63" x2="31" y2="88"/><line x1="72" y1="63" x2="72" y2="88"/>' +
      '<rect x="27" y="14" width="10" height="50" rx="3" fill="' + O + '"/>' +
      '<rect x="27" y="55" width="50" height="9" rx="3" fill="' + O + '"/>', 'Stuhl'),
    schrank: svg('<line x1="28" y1="90" x2="28" y2="95"/><line x1="72" y1="90" x2="72" y2="95"/>' +
      '<rect x="22" y="8" width="56" height="82" rx="4" fill="' + O + '"/><line x1="50" y1="8" x2="50" y2="90"/>' +
      '<circle cx="44" cy="50" r="2.5" fill="' + INK + '"/><circle cx="56" cy="50" r="2.5" fill="' + INK + '"/>', 'Schrank'),
    koffer: svg('<path d="M38 36 V25 H62 V36" fill="none"/><rect x="14" y="35" width="72" height="50" rx="8" fill="' + R + '"/>' +
      '<line x1="34" y1="35" x2="34" y2="85"/><line x1="66" y1="35" x2="66" y2="85"/>', 'Koffer'),
    schluessel: svg('<line x1="44" y1="50" x2="88" y2="50"/><line x1="76" y1="50" x2="76" y2="63"/><line x1="86" y1="50" x2="86" y2="60"/>' +
      '<circle cx="29" cy="50" r="16" fill="' + Y + '"/><circle cx="29" cy="50" r="5" fill="' + P + '"/>', 'Schlüssel'),
    brief: svg('<rect x="12" y="25" width="76" height="52" rx="3" fill="' + W + '"/><path d="M12 26 L50 56 L88 26" fill="none"/>' +
      '<rect x="68" y="32" width="12" height="12" fill="' + R + '" stroke-width="3"/>', 'Brief'),
    lampe: svg('<line x1="50" y1="50" x2="50" y2="85"/><rect x="34" y="84" width="32" height="7" rx="3" fill="' + O + '"/>' +
      '<path d="M32 18 H68 L80 50 H20 Z" fill="' + Y + '"/>', 'Lampe'),
    tasche: svg('<path d="M36 40 C36 14 64 14 64 40" fill="none"/><path d="M17 40 H83 L76 88 H24 Z" fill="' + R + '"/>' +
      '<line x1="22" y1="54" x2="78" y2="54"/>', 'Tasche'),
    tuer: svg('<rect x="27" y="8" width="46" height="84" rx="3" fill="' + BS + '"/>' +
      '<rect x="35" y="17" width="30" height="27" rx="2" fill="none" stroke-width="3"/><rect x="35" y="56" width="30" height="27" rx="2" fill="none" stroke-width="3"/>' +
      '<circle cx="64" cy="51" r="3.5" fill="' + INK + '"/>', 'Tür'),
    uhr: svg('<circle cx="50" cy="50" r="38" fill="' + W + '"/><line x1="50" y1="50" x2="50" y2="25"/><line x1="50" y1="50" x2="68" y2="58"/>' +
      '<line x1="50" y1="15" x2="50" y2="20" stroke-width="3"/><line x1="85" y1="50" x2="80" y2="50" stroke-width="3"/>' +
      '<line x1="50" y1="85" x2="50" y2="80" stroke-width="3"/><line x1="15" y1="50" x2="20" y2="50" stroke-width="3"/>' +
      '<circle cx="50" cy="50" r="3" fill="' + INK + '"/>', 'Uhr'),
    kamera: svg('<rect x="32" y="22" width="22" height="12" rx="2" fill="' + BS + '"/><rect x="12" y="32" width="76" height="50" rx="8" fill="' + BS + '"/>' +
      '<circle cx="50" cy="57" r="16" fill="' + W + '"/><circle cx="50" cy="57" r="7" fill="' + B + '"/>' +
      '<rect x="70" y="39" width="10" height="7" rx="1" fill="' + Y + '" stroke-width="3"/>', 'Kamera'),
    buch: svg('<rect x="22" y="12" width="56" height="76" rx="4" fill="' + G + '"/><line x1="32" y1="12" x2="32" y2="88"/>' +
      '<rect x="42" y="28" width="28" height="13" rx="2" fill="' + W + '" stroke-width="3"/>', 'Buch'),
    bett: svg('<line x1="94" y1="72" x2="94" y2="86"/><rect x="8" y="30" width="11" height="56" rx="3" fill="' + O + '"/>' +
      '<rect x="19" y="56" width="75" height="17" rx="3" fill="' + W + '"/><rect x="23" y="44" width="21" height="12" rx="5" fill="' + BS + '"/>' +
      '<rect x="46" y="49" width="48" height="24" rx="4" fill="' + Y + '"/>', 'Bett'),
    fenster: svg('<rect x="20" y="10" width="60" height="78" rx="3" fill="' + BS + '"/><line x1="50" y1="10" x2="50" y2="88"/>' +
      '<line x1="20" y1="49" x2="80" y2="49"/><rect x="13" y="86" width="74" height="7" rx="2" fill="' + P + '"/>', 'Fenster'),
    handy: svg('<rect x="31" y="8" width="38" height="84" rx="9" fill="' + W + '"/><rect x="37" y="19" width="26" height="56" rx="2" fill="' + BS + '" stroke-width="3"/>' +
      '<circle cx="50" cy="83" r="3" fill="' + INK + '"/>', 'Handy'),
    auto: svg('<path d="M9 68 V52 L25 48 L36 31 H64 L77 48 L91 52 V68 Z" fill="' + R + '"/><path d="M40 37 H60 L69 48 H31 Z" fill="' + BS + '" stroke-width="3"/>' +
      '<circle cx="28" cy="69" r="9" fill="' + W + '"/><circle cx="72" cy="69" r="9" fill="' + W + '"/>', 'Auto'),
    haus: svg('<rect x="22" y="45" width="56" height="45" fill="' + YS + '"/><path d="M13 48 L50 14 L87 48 Z" fill="' + R + '"/>' +
      '<rect x="45" y="64" width="15" height="26" fill="' + B + '" stroke-width="3"/><rect x="28" y="55" width="12" height="12" fill="' + BS + '" stroke-width="3"/>', 'Haus'),
    sofa: svg('<line x1="20" y1="76" x2="20" y2="84"/><line x1="80" y1="76" x2="80" y2="84"/>' +
      '<rect x="18" y="30" width="64" height="26" rx="7" fill="' + G + '"/><rect x="14" y="52" width="72" height="24" rx="6" fill="' + G + '"/>' +
      '<rect x="7" y="43" width="13" height="33" rx="5" fill="' + G + '"/><rect x="80" y="43" width="13" height="33" rx="5" fill="' + G + '"/>', 'Sofa'),
    bild: svg('<rect x="14" y="19" width="72" height="62" rx="2" fill="' + O + '"/><rect x="23" y="28" width="54" height="44" fill="' + BS + '" stroke-width="3"/>' +
      '<path d="M23 72 L41 48 L54 63 L62 55 L77 72 Z" fill="' + G + '" stroke-width="3"/><circle cx="66" cy="39" r="5" fill="' + Y + '" stroke-width="3"/>', 'Bild'),
    computer: svg('<path d="M44 64 L40 81 H60 L56 64" fill="' + P + '"/><line x1="30" y1="82" x2="70" y2="82"/>' +
      '<rect x="13" y="14" width="74" height="50" rx="5" fill="' + W + '"/><rect x="20" y="21" width="60" height="36" rx="2" fill="' + BS + '" stroke-width="3"/>', 'Computer'),
    kuli: svg('<g transform="rotate(35 50 50)"><path d="M44 76 L50 92 L56 76 Z" fill="' + W + '"/>' +
      '<rect x="43" y="8" width="14" height="70" rx="4" fill="' + B + '"/><line x1="53" y1="13" x2="53" y2="36" stroke-width="3"/></g>', 'Kuli'),
    karte: svg('<path d="M10 26 L36 17 L64 27 L90 18 V76 L64 85 L36 75 L10 84 Z" fill="' + YS + '"/>' +
      '<line x1="36" y1="17" x2="36" y2="75" stroke-width="3"/><line x1="64" y1="27" x2="64" y2="85" stroke-width="3"/>' +
      '<path d="M20 66 C32 48 52 66 76 38" fill="none" stroke="' + R + '" stroke-dasharray="5 6"/>', 'Karte'),
    zeitung: svg('<rect x="18" y="12" width="64" height="76" rx="2" fill="' + W + '"/><rect x="26" y="20" width="48" height="9" fill="' + INK + '" stroke-width="2"/>' +
      '<rect x="26" y="37" width="20" height="18" fill="' + BS + '" stroke-width="3"/><line x1="52" y1="40" x2="74" y2="40" stroke-width="3"/>' +
      '<line x1="52" y1="50" x2="74" y2="50" stroke-width="3"/><line x1="26" y1="64" x2="74" y2="64" stroke-width="3"/>' +
      '<line x1="26" y1="74" x2="62" y2="74" stroke-width="3"/>', 'Zeitung')
  };
})();
