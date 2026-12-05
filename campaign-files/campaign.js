/* BLAZE SHOW — campaign pages redirect to the main site sections. */
(() => {
  'use strict';
  const target = document.body?.dataset?.redirect || '../index.html#packages';
  if (location.hash !== new URL(target, location.href).hash) location.replace(target);
})();
