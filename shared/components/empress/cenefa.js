// ══════════════════════════════════════════════════════
// Las cenefas · cada tarjeta lleva en la orilla de arriba la franja del jarrón
// que documenta. El dibujo sale del mismo lienzo del jarrón (cobalto.js) y se
// usa como máscara, así que el color lo pone el token --accent del modo.
//   mount({ tarjetas: [{ el, franja }] }) → { pinta({ franja: blob }) }
// ══════════════════════════════════════════════════════
export function mount({ tarjetas }) {
  const puestas = tarjetas.map(({ el, franja }) => { const d = document.createElement('div'); d.className = 'cenefa'; d.setAttribute('aria-hidden', 'true'); d.dataset.dibujo = franja; el.prepend(d); return { d, franja }; });
  return {
    pinta(cenefas) {
      for (const { d, franja } of puestas) {
        if (!cenefas[franja] || d.classList.contains('is-pintada')) continue;
        d.style.maskImage = d.style.webkitMaskImage = `url(${URL.createObjectURL(cenefas[franja])})`; d.classList.add('is-pintada');
      }
    }
  };
}
