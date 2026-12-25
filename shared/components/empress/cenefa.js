// ══════════════════════════════════════════════════════
// Las cenefas · cada tarjeta lleva en la orilla de arriba la franja del jarrón
// que documenta. El dibujo es el del jarrón (assets/img/empress/cenefa-*.webp,
// horneado con hornear.mjs) y se usa como máscara, así que el color lo pone el
// token --accent del modo. No depende de WebGL.
//   mount({ tarjetas: [{ el, franja }] })
// ══════════════════════════════════════════════════════
export function mount({ tarjetas }) {
  for (const { el, franja } of tarjetas) {
    const d = document.createElement('div'), img = new Image(); d.className = 'cenefa'; d.setAttribute('aria-hidden', 'true'); d.dataset.dibujo = franja; el.prepend(d);
    img.onload = () => { d.style.maskImage = d.style.webkitMaskImage = `url("${img.src}")`; d.classList.add('is-pintada'); };
    img.src = new URL(`../../../assets/img/empress/cenefa-${franja}.webp`, import.meta.url).href;
  }
}
