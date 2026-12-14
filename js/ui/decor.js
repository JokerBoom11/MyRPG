// Decoración temática (boceto aprobado decoracion-v5): <defs> compartidas, marcos con esquinas/gemas/ornamentos y capa de partículas.
// Todo el SVG es marcado propio sin datos del usuario (por eso se usa innerHTML solo aquí).
// Los colores var(--x) van en style="" (no como atributo) para que Safari los resuelva.

// Gradientes, ornamentos y los 12 iconos de «Más». steel, gold, stone, leather, enamel, redE, gemR, gemV y glowV ya están en index.html.
export const DEFS = `
<linearGradient id="steelV" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6b7687"/><stop offset=".48" stop-color="#f4f7fb"/><stop offset=".52" stop-color="#8a96a6"/><stop offset="1" stop-color="#c9d1dc"/></linearGradient>
<linearGradient id="metalT" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:var(--edgeL)"/><stop offset=".5" style="stop-color:var(--edge)"/><stop offset="1" style="stop-color:var(--edgeD)"/></linearGradient>
<linearGradient id="fOuter" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#b81800"/><stop offset=".45" stop-color="#ff5a0a" stop-opacity=".9"/><stop offset="1" stop-color="#ff9a1f" stop-opacity="0"/></linearGradient>
<linearGradient id="fMid" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ff7a12"/><stop offset=".6" stop-color="#ffb02e" stop-opacity=".9"/><stop offset="1" stop-color="#ffd36b" stop-opacity="0"/></linearGradient>
<linearGradient id="fCore" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#fffbe0"/><stop offset=".6" stop-color="#ffe27a" stop-opacity=".9"/><stop offset="1" stop-color="#fff2b0" stop-opacity="0"/></linearGradient>
<linearGradient id="bloodG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a0000"/><stop offset=".6" stop-color="#9a0a08"/><stop offset="1" stop-color="#d81812"/></linearGradient>
<linearGradient id="hornG" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#1a0606"/><stop offset=".6" stop-color="#4a1410"/><stop offset="1" stop-color="#c9a27a"/></linearGradient>
<linearGradient id="bl3" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4a0000"/><stop offset=".35" stop-color="#b80d0a"/><stop offset=".55" stop-color="#e2251c"/><stop offset="1" stop-color="#5a0000"/></linearGradient>
<linearGradient id="crysG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6ecff"/><stop offset=".4" stop-color="#b47cff"/><stop offset="1" stop-color="#3a0d7a"/></linearGradient>
<linearGradient id="leafG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8be0a0"/><stop offset=".6" stop-color="#3a9a5a"/><stop offset="1" stop-color="#1d5a34"/></linearGradient>
<linearGradient id="barkG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a5a34"/><stop offset="1" stop-color="#3a2410"/></linearGradient>
<linearGradient id="mushG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff6a4a"/><stop offset="1" stop-color="#9a1a10"/></linearGradient>
<linearGradient id="leafE" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3fae72"/><stop offset="1" stop-color="#0b3a22"/></linearGradient>
<linearGradient id="amberE" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffb04a"/><stop offset="1" stop-color="#7a3005"/></linearGradient>
<linearGradient id="potG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9dffc4"/><stop offset=".5" stop-color="#2fd08a"/><stop offset="1" stop-color="#0a5a34"/></linearGradient>
<radialGradient id="glowG" cx=".5" cy=".5"><stop offset="0" stop-color="#c8ffe0" stop-opacity=".8"/><stop offset=".5" stop-color="#2fd08a" stop-opacity=".35"/><stop offset="1" stop-color="#2fd08a" stop-opacity="0"/></radialGradient>
<!-- v1.3 Dracónico y Muerte -->
<linearGradient id="dHide" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c8341a"/><stop offset=".45" stop-color="#6a1008"/><stop offset="1" stop-color="#1a0302"/></linearGradient>
<linearGradient id="horn" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#3a1a0a"/><stop offset=".6" stop-color="#b8946a"/><stop offset="1" stop-color="#f4e4c0"/></linearGradient>
<linearGradient id="bone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6f0da"/><stop offset=".55" stop-color="#d6cdb0"/><stop offset="1" stop-color="#8f866c"/></linearGradient>
<!-- v1.4 Muerte: calavera con pómulos, cavidad nasal y dientes (viewBox 24×26); los ojos brillan con .eye en cada copia -->
<g id="skull"><path d="M12 1C5.5 1 2 5.4 2 10.4c0 2.6.8 4.2 2 5.2l-.6 1.8c0 1.2 1.2 1.6 2.2 1.4L7 18.6v1.6h10v-1.6l1.4.2c1 .2 2.2-.2 2.2-1.4l-.6-1.8c1.2-1 2-2.6 2-5.2C22 5.4 18.5 1 12 1z" fill="url(#bone)" stroke="#1a1c14" stroke-width=".7"/>
<path d="M7.4 20.7h9.2l-.2 2.5c-1.4 1.8-7.4 1.8-8.8 0z" fill="url(#bone)" stroke="#1a1c14" stroke-width=".6"/>
<path d="M5.2 10.6c0-2 1.6-3 3.4-2.8 1.8.2 2.4 1.8 2 3.4-.4 1.6-1.8 2.2-3.2 2-1.4-.2-2.2-1.2-2.2-2.6zM18.8 10.6c0-2-1.6-3-3.4-2.8-1.8.2-2.4 1.8-2 3.4.4 1.6 1.8 2.2 3.2 2 1.4-.2 2.2-1.2 2.2-2.6zM12 13.4l-1.4 3c.6.5 1 .4 1.4 0 .4.4.8.5 1.4 0z" fill="#0a0d08"/>
<circle cx="7.9" cy="10.6" r=".8" fill="#9dff6a" opacity=".7"/><circle cx="16.1" cy="10.6" r=".8" fill="#9dff6a" opacity=".7"/>
<path d="M8.6 18.6v1.6M10.2 18.6v1.6M11.8 18.6v1.6M13.4 18.6v1.6M15 18.6v1.6M9.4 20.7v1.4M11 20.7v1.6M12.8 20.7v1.6M14.4 20.7v1.4" stroke="#3a3626" stroke-width=".45"/>
<path d="M4.2 15.4c1.4.4 2.4 1.2 2.8 2.8M19.8 15.4c-1.4.4-2.4 1.2-2.8 2.8M12 1.4l.6 2-1 1.6" stroke="#7a7258" stroke-width=".5" fill="none"/>
<path d="M5 7.2c1.6-1.2 4-1.2 5.6-.2M4.6 4.6c1.4-1.6 3.4-2.2 5-2.2" stroke="#fff" stroke-width=".6" fill="none" opacity=".55"/></g>
<!-- v1.4 Muerte: hueso largo (48×12) con epífisis de dos nudos, caña algo curvada, sombra marfil y poros -->
<g id="m-bone"><path d="M8 4.3Q24 2.7 40 4.3c.5-2.7 3.5-4.1 5.6-3.1 2.2 1 2.2 3.4.6 4.8 1.6 1.4 1.6 3.8-.6 4.8-2.1 1-5.1-.4-5.6-3.1Q24 6.3 8 7.7c-.5 2.7-3.5 4.1-5.6 3.1C.2 9.8.2 7.4 1.8 6 .2 4.6.2 2.2 2.4 1.2 4.5.2 7.5 1.6 8 4.3z" fill="url(#bone)" stroke="#1a1c14" stroke-width=".6"/>
<path d="M9 7.1Q24 5.8 39 7.1" stroke="#8f866c" stroke-width=".9" fill="none" opacity=".7"/><path d="M10 4.7Q24 3.4 38 4.7M3 2.4c1-.6 2.4-.4 3.2.4M42 2.8c.8-.8 2.2-1 3.2-.4" stroke="#fff" stroke-width=".55" fill="none" opacity=".6"/>
<path d="M1.9 6h2.2M46.1 6h-2.2" stroke="#6f6852" stroke-width=".5"/>
<g fill="#6f6852" opacity=".55"><circle cx="16" cy="5.4" r=".35"/><circle cx="22" cy="6" r=".3"/><circle cx="29" cy="5.2" r=".4"/><circle cx="33" cy="6.1" r=".3"/><circle cx="12.5" cy="6.2" r=".25"/><circle cx="26" cy="4.9" r=".25"/></g></g>
<!-- v1.4 Dracónico: dragón propio (200×120): cuerpo sinuoso, alas de murciélago con costillas, cabeza con cuernos, melena y lengua de fuego, garras y cola con púas -->
<linearGradient id="dMem" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b8240f"/><stop offset="1" stop-color="#4a0804"/></linearGradient>
<linearGradient id="dBody" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8481e"/><stop offset=".55" stop-color="#b0200e"/><stop offset="1" stop-color="#6a0c06"/></linearGradient>
<g id="d-wingL"><path d="M94 54L66 30 42 12 6 10Q24 22 2 36q20 4 14 20 16-6 30 6 18-4 38 4z" fill="url(#dMem)" stroke="#1a0201" stroke-width=".8" stroke-linejoin="round"/>
<path d="M42 12L6 10M42 12L2 36M42 12L16 56M42 12L46 62" stroke="#2a0402" stroke-width="1.3" fill="none"/><path d="M42 12L6 10M42 12L2 36M42 12L16 56" stroke="#ff7a3a" stroke-width=".5" fill="none" opacity=".55"/>
<path d="M94 54L66 30 42 12" stroke="#2a0402" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M92 52L66 29 43 12" stroke="#ff8a3a" stroke-width=".7" fill="none" opacity=".6"/>
<path d="M42 12l-5-10 9 8zM6 10l-4-2 4 4zM2 36l-3 0 3 2z" fill="url(#horn)"/></g>
<g id="d-dragon"><use href="#d-wingL"/><use href="#d-wingL" transform="translate(200 0) scale(-1 1)"/>
<path d="M78 30c14 2 26 12 30 26 4 14 18 24 38 28 8 3 16 6 24 5 8-2 12-7 13-15l-7-4 12-14 10 14-6 4c1 12-6 22-20 26-12 3-22 0-32-4-14 1-30-4-38-16-6-8-10-18-20-30-6-6-12-8-18-8z" fill="url(#dBody)" stroke="#1a0201" stroke-width=".8" stroke-linejoin="round"/>
<path d="M86 52c8 10 12 20 20 28s20 12 34 12" stroke="#ffb070" stroke-width="3" stroke-dasharray="1.2 2.4" fill="none" opacity=".5"/>
<path d="M88 33l5-9 2 11zM98 39l7-7-1 11zM105 48l9-5-4 10zM109 59l10-3-6 9zM115 70l10 0-7 6zM125 78l9 2-8 4zM138 83l8 3-8 3zM156 89l5-6 2 7zM168 89l6-5 1 6z" fill="url(#horn)" stroke="#1a0802" stroke-width=".4"/>
<path d="M94 70c-6 6-8 12-8 18l-6 4 4 1-4 5 6-4 2 5 2-5 5 2-3-6c2-6 6-10 12-12zM126 88c-2 8-2 14 0 18l-6 4h6l-2 5 6-5 3 5 1-6 6 1-6-6c0-6 4-10 8-14z" fill="url(#dBody)" stroke="#1a0201" stroke-width=".7" stroke-linejoin="round"/>
<path d="M80 24l10-10-2 8 12-6-6 10 14-2-10 8 14 2-12 4 10 8-12-2z" fill="#ff5a14" stroke="#7a1404" stroke-width=".5" stroke-linejoin="round"/><path d="M84 26l8-6-1 6 9-4-5 8 9 0-8 6 8 4-10-1z" fill="#ffc04a"/>
<path d="M76 24c6-10 16-14 28-12-10 2-18 8-24 16zM70 23c2-11 10-17 20-19-8 4-14 12-16 21z" fill="url(#horn)" stroke="#1a0802" stroke-width=".5"/>
<path d="M44 37l-14-2 6 3.5-16 .5 12 2-10 5 14-3-6 7 12-8z" fill="#ff5a14" stroke="#7a1404" stroke-width=".4" stroke-linejoin="round"/><path d="M44 37.5l-10-.5 4 2-10 2 10 .5-4 3.5 9-4.5z" fill="#ffc04a"/>
<path d="M80 26c-6-6-16-6-24-2l-12 4-10 3 4 3 10 1-8 4 10 3c8 4 18 4 26-2 4-4 6-10 4-14z" fill="url(#dBody)" stroke="#1a0201" stroke-width=".8" stroke-linejoin="round"/>
<path d="M38 34l2 2.5 2-2 2 2.5 2-2zM42 39l2-2.2 2 2.8 2-2.2 1 2.6z" fill="#fff4d8"/>
<path d="M56 44l-4 8 8-5.5zM64 45l-2 9 6-8zM71 43l1 8 3-9z" fill="#c8281a" stroke="#1a0201" stroke-width=".5"/>
<path d="M56 25l8-4 2 4z" fill="#3a0603"/><path d="M58 27l8-1-4 3z" fill="#ffd040"/><path d="M61.5 26.4v2" stroke="#3a0603" stroke-width=".8"/><circle cx="37" cy="31.6" r=".8" fill="#2a0402"/>
<path d="M58 24c6-2 14-2 20 2" stroke="#ff8a3a" stroke-width=".7" fill="none" opacity=".6"/></g>
<!-- v1.4 anillos de foto premium (viewBox 0 0 100 100; la cara ocupa r≈38 en el centro) -->
<g id="r-dragon"><g transform="translate(22 26) scale(.42) translate(-94 -54)"><use href="#d-wingL"/></g><g transform="translate(78 26) scale(-.42 .42) translate(-94 -54)"><use href="#d-wingL"/></g>
<path d="M60.6 10.4A41 41 0 1 1 14.5 70.5" fill="none" stroke="#1a0201" stroke-width="8.4"/><path d="M14.5 70.5A41 41 0 0 1 32.7 12.8" fill="none" stroke="#1a0201" stroke-width="5.4"/>
<path d="M60.6 10.4A41 41 0 1 1 14.5 70.5" fill="none" stroke="#c42412" stroke-width="7"/><path d="M14.5 70.5A41 41 0 0 1 32.7 12.8" fill="none" stroke="#c42412" stroke-width="4"/>
<path d="M60.6 10.4A41 41 0 1 1 14.5 70.5" fill="none" stroke="#ff8a3a" stroke-width="1" opacity=".55" transform="translate(50 50) scale(1.06) translate(-50 -50)"/>
<path d="M61 13.8A37.6 37.6 0 1 1 17.4 68.8" fill="none" stroke="#ffb070" stroke-width="1.6" stroke-dasharray=".8 1.6" opacity=".6"/>
${[-55, -35, -15, 5, 25, 45, 65, 85, 105, 125, 145, 170, 195, 220].map(a => { const r = Math.PI / 180, o = a > 150 ? 2.6 : 4, P = (d, R) => `${(50 + R * Math.cos((a + d) * r)).toFixed(1)} ${(50 + R * Math.sin((a + d) * r)).toFixed(1)}`; return `<path d="M${P(-4, 43)}L${P(1, 44 + o + 2)}L${P(4, 43)}z" fill="url(#horn)" stroke="#1a0802" stroke-width=".3"/>`; }).join('')}
<path d="M30 15l7-8 0 9zM30 15l9-3-6 6z" fill="url(#horn)" stroke="#1a0802" stroke-width=".4"/>
<path d="M76 79l3 6-4-1zM24 79l-3 6 4-1z" fill="#f4e4c0"/>
<path d="M60 6l8-4-3 5 7-1-6 5 6 3-9-1z" fill="#ff5a14"/>
<path d="M58 6c4-6 10-8 16-7-6 2-10 5-13 10zM54 4c2-6 6-9 12-10-5 3-8 6-9 11z" fill="url(#horn)" stroke="#1a0802" stroke-width=".4"/>
<path d="M40 11l-9-1 4 2-7 2h9l-4 4 8-5z" fill="#ff5a14"/><path d="M40 11.4l-6 .2 3 1.2-4 2 6-1z" fill="#ffc04a"/>
<path d="M63 12c-2-6-8-9-15-8l-8 2-5 2 4 2h6l-5 3 7 1c5 2 11 2 16-2z" fill="url(#dBody)" stroke="#1a0201" stroke-width=".6" stroke-linejoin="round"/>
<path d="M46 7l5-.6-2 2z" fill="#ffd040"/><path d="M39 10l1.2 1.4 1.2-1.2 1.2 1.4" stroke="#fff4d8" stroke-width=".6" fill="none"/></g>
<g id="r-muerte">${[-50, -10, 30, 70, 110, 150, 190, 230].map(a => `<use href="#m-bone" transform="translate(${(50 + 43 * Math.cos(a * Math.PI / 180)).toFixed(1)} ${(50 + 43 * Math.sin(a * Math.PI / 180)).toFixed(1)}) rotate(${a + 90}) scale(.76 1.35) translate(-24 -6)"/>`).join('')}
<use href="#skull" transform="translate(39.8 -5) scale(.85)"/></g>
<g id="d-eyes"><path d="M2 10Q14 0 26 10 14 18 2 10z" fill="#ff2a0a"/><path d="M34 10Q46 0 58 10 46 18 34 10z" fill="#ff2a0a"/>
<path d="M6 10Q14 4 22 10 14 15 6 10z" fill="#ffd040"/><path d="M38 10Q46 4 54 10 46 15 38 10z" fill="#ffd040"/>
<path d="M14 4.6c-1.6 3-1.6 7.8 0 10.8 1.6-3 1.6-7.8 0-10.8zM46 4.6c-1.6 3-1.6 7.8 0 10.8 1.6-3 1.6-7.8 0-10.8z" fill="#1a0201"/></g>
<g id="d-claw"><path d="M2 8c2-6 10-8 16-5 4 2 6 6 5 9z" fill="url(#dHide)" stroke="#120201" stroke-width=".6"/>
<path d="M6 10c-2 4-2 8 0 11 0-4 2-7 4-9zM13 11c-1 4 0 8 2 10 0-4 1-7 2-9zM20 10c1 3 3 6 6 7-1-3-1-6-1-8z" fill="url(#horn)" stroke="#1a0802" stroke-width=".5"/>
<path d="M5 6c3-2 7-3 10-2M8 8c2-1 5-1 7 0" stroke="#ff8a3a" stroke-width=".5" fill="none" opacity=".5"/></g>
<g id="scythe"><path d="M30 6L6 68" stroke="url(#leather)" stroke-width="2.6" stroke-linecap="round"/><path d="M26 16l-5-2M18 36l-5-2" stroke="url(#bone)" stroke-width="2"/>
<path d="M30 6C22-2 6-2-4 6c10-3 20-1 28 7z" fill="#c9ccc4" stroke="#1a1c14" stroke-width=".7"/><path d="M28 8C20 2 8 1-2 5" stroke="#fff" stroke-width=".5" fill="none" opacity=".7"/>
<path d="M-2 6c4 0 6 1 7 3" stroke="#7dff5a" stroke-width=".6" fill="none" opacity=".8"/><circle cx="30" cy="6" r="2.2" fill="url(#bone)" stroke="#1a1c14" stroke-width=".5"/></g>
<clipPath id="cameo"><ellipse cx="23" cy="24" rx="11.5" ry="15.5"/></clipPath>
<!-- Calor del fuego: filtro estático (animar el filtro cuesta demasiado; el parpadeo va por transform) -->
<filter id="heat" x="-20%" y="-40%" width="140%" height="160%"><feTurbulence type="fractalNoise" baseFrequency="0.035 0.09" numOctaves="2" seed="3" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="9" xChannelSelector="R" yChannelSelector="G"/></filter>
<filter id="softglow"><feGaussianBlur stdDeviation="3"/></filter>

<g id="corner"><path d="M1 21V7Q1 1 7 1h14v3H8Q4 4 4 8v13z" fill="url(#metalT)" stroke="rgba(0,0,0,.6)" stroke-width=".6"/><path d="M6 13q0-7 7-7" style="stroke:var(--edgeL)" stroke-width=".8" fill="none" opacity=".7"/><circle cx="12" cy="2.5" r=".8" style="fill:var(--edgeL)"/><circle cx="2.5" cy="12" r=".8" style="fill:var(--edgeL)"/></g>
<g id="g-round"><circle cx="5" cy="5" r="4.6" style="fill:var(--gemD)" stroke="url(#gold)" stroke-width=".8"/><path d="M5 1.2L8.3 3.4 8.3 6.6 5 8.8 1.7 6.6 1.7 3.4z" style="fill:var(--gem)"/><path d="M5 1.2L8.3 3.4 5 5 1.7 3.4z" style="fill:var(--gemL)" opacity=".7"/><circle cx="3.6" cy="3" r=".8" fill="#fff"/></g>
<g id="g-pear"><path d="M4.5 .6C7 3.5 8.4 6 8.4 8a3.9 3.9 0 0 1-7.8 0C.6 6 2 3.5 4.5.6z" style="fill:var(--gemD)" stroke="url(#gold)" stroke-width=".7"/><path d="M4.5 2.4L7 7.6 4.5 10.6 2 7.6z" style="fill:var(--gem)"/><path d="M4.5 2.4L7 7.6 4.5 7z" style="fill:var(--gemL)" opacity=".6"/><circle cx="3.4" cy="6.8" r=".7" fill="#fff"/></g>
<g id="g-emerald"><path d="M2.5.6h5L9.4 2.5v5L7.5 9.4h-5L.6 7.5v-5z" style="fill:var(--gemD)" stroke="url(#gold)" stroke-width=".7"/><rect x="2.6" y="2.6" width="4.8" height="4.8" style="fill:var(--gem)"/><path d="M2.6 2.6h4.8L2.6 7.4z" style="fill:var(--gemL)" opacity=".55"/><path d="M.6 2.5L2.6 2.6M9.4 2.5L7.4 2.6M.6 7.5l2-.1M9.4 7.5l-2-.1" style="stroke:var(--gemL)" stroke-width=".4" opacity=".6"/></g>
<g id="g-trill"><path d="M5.5.6L10.4 9.4H.6z" style="fill:var(--gemD)" stroke="url(#gold)" stroke-width=".7" stroke-linejoin="round"/><path d="M5.5 3.2L8.2 8H2.8z" style="fill:var(--gem)"/><path d="M5.5 3.2L8.2 8 5.5 6.4z" style="fill:var(--gemL)" opacity=".6"/><circle cx="4.6" cy="5.6" r=".6" fill="#fff"/></g>
<g id="g-marq"><path d="M.6 5.5Q7 -1 13.4 5.5 7 12 .6 5.5z" style="fill:var(--gemD)" stroke="url(#gold)" stroke-width=".7"/><path d="M3 5.5Q7 1.8 11 5.5 7 9.2 3 5.5z" style="fill:var(--gem)"/><path d="M3 5.5Q7 1.8 11 5.5z" style="fill:var(--gemL)" opacity=".6"/><path d="M7 1.6v7.8" style="stroke:var(--gemL)" stroke-width=".4" opacity=".5"/><circle cx="5.4" cy="4.4" r=".7" fill="#fff"/></g>
<g id="o-sword"><path d="M12 63l-2.6-7V22h5.2v34z" fill="url(#steelV)" stroke="#1d2430" stroke-width=".6"/><path d="M12 23v38" stroke="#4a5566" stroke-width=".7"/><path d="M10.4 23h3.2v4h-3.2z" fill="#8a96a6" opacity=".6"/>
<path d="M1.2 19.2c1.8-.6 2.4 1.4 4 1.4h13.6c1.6 0 2.2-2 4-1.4-.2 2.4-2 3.2-4 3.2H5.2c-2 0-3.8-.8-4-3.2z" fill="url(#gold)" stroke="#3a2205" stroke-width=".5"/>
<circle cx="12" cy="21.2" r="1.6" style="fill:var(--gem)" stroke="#3a2205" stroke-width=".4"/>
<rect x="10.3" y="8" width="3.4" height="11" rx=".8" fill="url(#leather)" stroke="#1a0e05" stroke-width=".4"/><path d="M10.3 9.5l3.4 1.4M10.3 12l3.4 1.4M10.3 14.5l3.4 1.4M10.3 17l3.4 1.4" stroke="#2a1608" stroke-width=".5"/>
<path d="M12 1.2l3 3-3 3.6-3-3.6z" fill="url(#gold)" stroke="#3a2205" stroke-width=".5"/><path d="M12 2.6l1.5 1.6L12 6 10.5 4.2z" style="fill:var(--gem)"/><circle cx="11.5" cy="3.6" r=".4" fill="#fff"/></g>
<g id="dr"><path class="swell" d="M-1.6 0h3.2c0 6-.4 12-.2 16 1.6 1.4 2.4 3 2.4 4.6a3.8 3.8 0 0 1-7.6 0c0-1.6.8-3.2 2.4-4.6.2-4-.2-10-.2-16z" fill="url(#bl3)"/><path d="M-.6 2v13" stroke="#ff9a90" stroke-width=".5" opacity=".55"/><ellipse cx="-1.2" cy="19.6" rx=".9" ry="1.3" fill="#ffb0a8" opacity=".7"/></g>
<g id="leaf"><path d="M0 0C4-7 14-8 20-4 14 2 5 4 0 0z" fill="url(#leafG)" stroke="#123a22" stroke-width=".5"/><path d="M0 0C6-2 12-3 19-4M6-1.5l2-2.6M10-2.4l2.4-2.4M13-3l2-2M6-1.5l2 1.6M10-2.4l2 1.8" stroke="#1d4a30" stroke-width=".45" fill="none"/></g>
<g id="flower"><g fill="#ffd6e6" stroke="#b0507a" stroke-width=".4"><ellipse cx="0" cy="-3.2" rx="2" ry="3"/><ellipse cx="0" cy="-3.2" rx="2" ry="3" transform="rotate(72)"/><ellipse cx="0" cy="-3.2" rx="2" ry="3" transform="rotate(144)"/><ellipse cx="0" cy="-3.2" rx="2" ry="3" transform="rotate(216)"/><ellipse cx="0" cy="-3.2" rx="2" ry="3" transform="rotate(288)"/></g><circle r="1.4" fill="#ffcf3a" stroke="#a07010" stroke-width=".3"/></g>
<g id="band"><path d="M2 7h50M108 7h50" stroke="url(#gold)" stroke-width="1"/><path d="M52 7c6 0 8-6 14-6 4 0 6 3 4 5-2 1-4 0-3-2M108 7c-6 0-8-6-14-6-4 0-6 3-4 5 2 1 4 0 3-2M52 7c6 0 8 5 14 5M108 7c-6 0-8 5-14 5" stroke="url(#gold)" stroke-width="1.1" fill="none"/><path d="M74 7c0-4 3-6 6-6s6 2 6 6-3 6-6 6-6-2-6-6z" fill="url(#gold)" stroke="#5a3a08" stroke-width=".5"/><circle cx="80" cy="7" r="2.6" style="fill:var(--gem)" stroke="#3a2205" stroke-width=".4"/><circle cx="79.2" cy="6.2" r=".7" fill="#fff"/><circle cx="2" cy="7" r="1.4" fill="url(#gold)"/><circle cx="158" cy="7" r="1.4" fill="url(#gold)"/><path d="M30 7l3-2.4 3 2.4-3 2.4zM124 7l3-2.4 3 2.4-3 2.4z" fill="url(#gold)"/></g>
<path id="star4" d="M10 0l1.6 8.4L20 10l-8.4 1.6L10 20l-1.6-8.4L0 10l8.4-1.6z"/>

<g id="i-pj"><ellipse cx="23" cy="24" rx="15" ry="19" fill="url(#gold)" stroke="#3a2205" stroke-width="1.2"/><ellipse cx="23" cy="24" rx="11.5" ry="15.5" fill="url(#enamel)" stroke="#0a1a40" stroke-width=".8"/>
<g clip-path="url(#cameo)"><path d="M12 40c0-7 5-10.5 11-10.5S34 33 34 40z" fill="#e9dcc0" stroke="#3a2a1a" stroke-width=".8"/><circle cx="23" cy="22" r="5.6" fill="#e9dcc0" stroke="#3a2a1a" stroke-width=".8"/>
<path d="M15.5 29c0-10 3-16.5 7.5-16.5s7.5 6.5 7.5 16.5c-1.5-5-3-7-3.6-9.6C26 16.4 24.6 15.5 23 15.5s-3 .9-3.9 3.9c-.6 2.6-2.1 4.6-3.6 9.6z" fill="url(#leather)" stroke="#1a0e05" stroke-width=".7"/></g>
<path d="M23 2l3.2 3.2L23 8.4l-3.2-3.2z" fill="url(#gemR)" stroke="#3a0808" stroke-width=".6"/><circle cx="8" cy="24" r="1.4" fill="url(#gemR)"/><circle cx="38" cy="24" r="1.4" fill="url(#gemR)"/></g>

<g id="i-raza"><circle cx="23" cy="23" r="19" fill="url(#gold)" stroke="#3a2205" stroke-width="1.2"/><circle cx="23" cy="23" r="15.5" fill="url(#leafE)" stroke="#0d3a1e" stroke-width=".8"/>
<path d="M21.6 35c.5-4 .5-8 0-11.5h2.8c-.5 3.5-.5 7.5 0 11.5z" fill="url(#gold)" stroke="#3a2205" stroke-width=".5"/>
<path d="M21.6 34.5c-2 .3-4 1.2-6 2.8M24.4 34.5c2 .3 4 1.2 6 2.8M23 35v3" stroke="url(#gold)" stroke-width="1.3" fill="none" stroke-linecap="round"/>
<path d="M23 9c5 0 9 3 9.5 7.5 2.5 1 3 5 .5 7-1.5 2-5 2-6.5 1-1 1-5 1-6 0-1.5 1-5 1-6.5-1-2.5-2-2-6 .5-7C14 12 18 9 23 9z" fill="url(#leafG)" stroke="#123a22" stroke-width=".8"/>
<path d="M23 25v-8M23 20l-4-3.4M23 19l4-3.4" stroke="#e8c46e" stroke-width=".8" fill="none"/><circle cx="17.5" cy="15" r="1.3" fill="url(#gemR)"/><circle cx="28.5" cy="16.5" r="1.3" fill="url(#gemR)"/><circle cx="23" cy="12" r="1.1" fill="url(#gemR)"/></g>

<g id="i-clase"><path d="M9 41L34 10" stroke="url(#leather)" stroke-width="3" stroke-linecap="round"/><path d="M31.2 13.2l3.6 3" stroke="url(#gold)" stroke-width="2.4"/>
<circle cx="36.5" cy="8" r="4.6" fill="url(#gemV)" stroke="url(#gold)" stroke-width="1.2"/><circle cx="35" cy="6.5" r="1" fill="#fff" opacity=".8"/>
<path d="M6 4l4.5 3.5 18 18.7-2.2 2.2L7.5 10.5z" fill="url(#steel)" stroke="#1d2430" stroke-width=".7"/><path d="M8 6.5l19 19.5" stroke="#5a6676" stroke-width=".6"/>
<path d="M22.5 32.5l10-10" stroke="url(#gold)" stroke-width="2.6" stroke-linecap="round"/><path d="M28 28l6 6" stroke="url(#leather)" stroke-width="2.8"/>
<circle cx="35.6" cy="35.6" r="2.4" fill="url(#gold)" stroke="#3a2205" stroke-width=".6"/><circle cx="35.6" cy="35.6" r="1.1" fill="url(#gemR)"/></g>

<g id="i-dotes"><path d="M13 2h7.5l5 14h-7.5z" fill="url(#redE)" stroke="#3a0808" stroke-width=".7"/><path d="M33 2h-7.5l-5 14H28z" fill="url(#enamel)" stroke="#0a1a40" stroke-width=".7"/>
<circle cx="23" cy="29" r="13" fill="url(#gold)" stroke="#3a2205" stroke-width="1.2"/><circle cx="23" cy="29" r="10.2" fill="none" stroke="#7a4a12" stroke-width=".8" stroke-dasharray="1.2 1.4"/>
<path d="M23 21.5l1.9 4.9 5.2.3-4 3.3 1.3 5.1L23 32.2l-4.4 2.9 1.3-5.1-4-3.3 5.2-.3z" fill="url(#steel)" stroke="#3a2205" stroke-width=".6"/><circle cx="23" cy="29" r="1.6" fill="url(#gemR)"/></g>

<g id="i-usos"><path d="M12 8v30M34 8v30" stroke="url(#leather)" stroke-width="2.4"/>
<path d="M15 8h16c0 8-5.5 11-6.5 15 1 4 6.5 7 6.5 15H15c0-8 5.5-11 6.5-15-1-4-6.5-7-6.5-15z" fill="rgba(190,220,255,.22)" stroke="#cfe0ff" stroke-width=".8"/>
<path d="M17.5 13h11c-1 3.5-4 5.5-5.5 8.5-1.5-3-4.5-5-5.5-8.5z" fill="url(#gold)"/><path d="M23 21.5v11" stroke="#ffcf5a" stroke-width=".8"/><path d="M16 38c1-4 4-6.5 7-6.5s6 2.5 7 6.5z" fill="url(#gold)"/>
<path d="M17 10c0 3 1.5 5 3 6.5" stroke="#fff" stroke-width=".7" opacity=".6" fill="none"/>
<rect x="9" y="3" width="28" height="5" rx="1.5" fill="url(#gold)" stroke="#3a2205" stroke-width=".8"/><rect x="9" y="38" width="28" height="5" rx="1.5" fill="url(#gold)" stroke="#3a2205" stroke-width=".8"/>
<circle cx="23" cy="5.5" r="1.5" fill="url(#gemV)"/><circle cx="23" cy="40.5" r="1.5" fill="url(#gemV)"/></g>

<g id="i-efe"><circle cx="23" cy="29" r="15" fill="url(#glowG)"/>
<path d="M19 6h8v9c6 2.5 10 7.5 10 14 0 8-6.5 13-14 13S9 37 9 29c0-6.5 4-11.5 10-14z" fill="rgba(200,240,255,.16)" stroke="#cfe0ff" stroke-width="1"/>
<path d="M10.5 28c4-2 8 1.5 12.5 0s8.5-2 12.5 0c0 7-6 12.5-12.5 12.5S10.5 35 10.5 28z" fill="url(#potG)"/>
<g fill="#eafff0" opacity=".8"><circle cx="18" cy="33" r="1.2"/><circle cx="26" cy="31" r=".9"/><circle cx="22" cy="36.5" r=".7"/><circle cx="24" cy="23" r="1"/><circle cx="21" cy="18.5" r=".7"/></g>
<path d="M14 23c-2 3-2.5 6-1.5 9" stroke="#fff" stroke-width="1" opacity=".55" fill="none" stroke-linecap="round"/>
<rect x="17.5" y="12" width="11" height="3" rx="1" fill="url(#gold)" stroke="#3a2205" stroke-width=".5"/><path d="M19.5 2h7l-.5 4.5h-6z" fill="url(#leather)" stroke="#1a0e05" stroke-width=".6"/></g>

<g id="i-masc"><circle cx="23" cy="23" r="19" fill="url(#steel)" stroke="#1d2430" stroke-width="1.2"/><circle cx="23" cy="23" r="15.5" fill="url(#amberE)" stroke="#3a1a05" stroke-width=".8"/>
<g fill="url(#gold)" stroke="#3a2205" stroke-width=".7"><path d="M23 24.5c4 0 8 3.5 8 7.5 0 3-2.5 4-4.5 4-1.5 0-2.3-1-3.5-1s-2 1-3.5 1c-2 0-4.5-1-4.5-4 0-4 4-7.5 8-7.5z"/>
<ellipse cx="14.8" cy="21.5" rx="2.5" ry="3.3" transform="rotate(-25 14.8 21.5)"/><ellipse cx="19.6" cy="15.8" rx="2.5" ry="3.5" transform="rotate(-8 19.6 15.8)"/><ellipse cx="26.4" cy="15.8" rx="2.5" ry="3.5" transform="rotate(8 26.4 15.8)"/><ellipse cx="31.2" cy="21.5" rx="2.5" ry="3.3" transform="rotate(25 31.2 21.5)"/></g>
<path d="M13.2 18.2l-1-2.6M19.2 12.3l-.4-2.6M26.8 12.3l.4-2.6M32.8 18.2l1-2.6" stroke="#f4f7fb" stroke-width="1.1" stroke-linecap="round"/></g>

<g id="i-dado"><path d="M23 3l17 10v20L23 43 6 33V13z" fill="url(#redE)" stroke="#3a0808" stroke-width="1"/>
<path d="M23 3l17 10-17-1-17 1z" fill="#fff" opacity=".18"/><path d="M23 12l11 18H12z" fill="url(#gemR)"/>
<path d="M23 3v9M6 13l17-1 17 1M6 13l6 17M40 13l-6 17M6 33l6-3M40 33l-6-3M12 30l11 13 11-13M23 12L12 30h22z" stroke="url(#gold)" stroke-width=".9" fill="none" stroke-linejoin="round"/>
<text x="23" y="27" text-anchor="middle" font-family="Georgia,serif" font-size="7.5" font-weight="700" fill="#fff2b8">20</text></g>

<g id="i-pert"><path d="M15 14c-6 5-9 11-9 17 0 7 7 11 17 11s17-4 17-11c0-6-3-12-9-17z" fill="url(#leather)" stroke="#1a0e05" stroke-width="1.2"/>
<path d="M16 13c-1-4 1-8 3-9 1 2 2 3 4 3s3-1 4-3c2 1 4 5 3 9z" fill="url(#leather)" stroke="#1a0e05" stroke-width="1"/>
<path d="M10 31c4 4.5 22 4.5 26 0" stroke="#d9b07a" stroke-width=".7" stroke-dasharray="1.6 1.4" fill="none"/>
<path d="M14 15.5c5 1.5 13 1.5 18 0" stroke="url(#gold)" stroke-width="1.8" fill="none"/><path d="M31 16l3 6" stroke="url(#gold)" stroke-width="1.2"/><circle cx="34.3" cy="23" r="1.5" fill="url(#gold)"/>
<circle cx="23" cy="27" r="4.2" fill="url(#gold)" stroke="#3a2205" stroke-width=".7"/><circle cx="23" cy="27" r="2.3" fill="url(#gemR)"/></g>

<g id="i-idio"><path d="M10 9h26v28H10z" fill="#efe3c6" stroke="#3a2a1a" stroke-width=".9"/>
<path d="M14 15h6M22 15h9M14 20h10M26 20h6M14 25h4M20 25h11M14 30h9" stroke="#6a4a1f" stroke-width="1.1" stroke-linecap="round"/>
<circle cx="31" cy="31" r="3.4" fill="url(#redE)" stroke="#3a0808" stroke-width=".6"/><path d="M29.5 31h3M31 29.5v3" stroke="#ffb0a0" stroke-width=".6"/>
<rect x="6" y="5" width="34" height="5" rx="2.5" fill="url(#leather)" stroke="#1a0e05" stroke-width=".8"/><rect x="6" y="36" width="34" height="5" rx="2.5" fill="url(#leather)" stroke="#1a0e05" stroke-width=".8"/>
<g fill="url(#gold)" stroke="#3a2205" stroke-width=".5"><circle cx="5" cy="7.5" r="2.4"/><circle cx="41" cy="7.5" r="2.4"/><circle cx="5" cy="38.5" r="2.4"/><circle cx="41" cy="38.5" r="2.4"/></g></g>

<g id="i-notas"><rect x="7" y="6" width="26" height="34" rx="2" fill="url(#leather)" stroke="#1a0e05" stroke-width="1"/><path d="M33 8h2.5v30H33" fill="#efe3c6" stroke="#3a2a1a" stroke-width=".6"/><path d="M10.5 6v34" stroke="#2a1608" stroke-width="1"/>
<path d="M7 6h5L7 11zM33 6h-5l5 5zM7 40h5l-5-5zM33 40h-5l5-5z" fill="url(#gold)"/>
<path d="M21 16l5 7-5 7-5-7z" fill="url(#gemV)" stroke="url(#gold)" stroke-width="1"/>
<path d="M42 3c-6 3-10 12-12 22l3 1c3-9 7-17 9-23z" fill="#f6f1e4" stroke="#8a7a5a" stroke-width=".6"/><path d="M42 3L28.5 39" stroke="#8a7a5a" stroke-width=".8"/><path d="M29 37l-1.6 4.4 2.8-3.4z" fill="url(#steel)" stroke="#1d2430" stroke-width=".4"/></g>

<g id="i-ajus"><g fill="url(#steel)" stroke="#1d2430" stroke-width=".8"><rect x="19.5" y="2.5" width="7" height="9" rx="1.2"/><rect x="19.5" y="2.5" width="7" height="9" rx="1.2" transform="rotate(45 23 23)"/><rect x="19.5" y="2.5" width="7" height="9" rx="1.2" transform="rotate(90 23 23)"/><rect x="19.5" y="2.5" width="7" height="9" rx="1.2" transform="rotate(135 23 23)"/><rect x="19.5" y="2.5" width="7" height="9" rx="1.2" transform="rotate(180 23 23)"/><rect x="19.5" y="2.5" width="7" height="9" rx="1.2" transform="rotate(225 23 23)"/><rect x="19.5" y="2.5" width="7" height="9" rx="1.2" transform="rotate(270 23 23)"/><rect x="19.5" y="2.5" width="7" height="9" rx="1.2" transform="rotate(315 23 23)"/><circle cx="23" cy="23" r="14"/></g>
<circle cx="23" cy="23" r="10" fill="none" stroke="#5a6676" stroke-width="1"/><circle cx="23" cy="23" r="6.2" fill="url(#gold)" stroke="#3a2205" stroke-width=".8"/><circle cx="23" cy="23" r="3.4" fill="url(#gemR)"/></g>

<g id="i-subir"><path d="M9 8h24v30H9z" fill="#efe3c6" stroke="#3a2a1a" stroke-width=".9"/>
<path d="M13 28h7M13 32h12M24 28h6" stroke="#8a6a2f" stroke-width="1" stroke-linecap="round"/>
<rect x="5" y="5" width="32" height="5" rx="2.5" fill="url(#leather)" stroke="#1a0e05" stroke-width=".8"/><rect x="5" y="36" width="32" height="5" rx="2.5" fill="url(#leather)" stroke="#1a0e05" stroke-width=".8"/>
<path d="M21 25V14M16 18.5l5-5.5 5 5.5" fill="none" stroke="#7a4a12" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M21 25V14M16 18.5l5-5.5 5 5.5" fill="none" stroke="url(#gold)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
<circle cx="37" cy="31" r="6.5" fill="url(#enamel)" stroke="url(#gold)" stroke-width="1.2"/><path d="M33.6 31.2l2.3 2.3 4-4.4" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></g>

<!-- Símbolos pequeños (viewBox 24): vida y maná; características y efectos van en currentColor (color del tema por CSS) -->
<radialGradient id="heartG" cx=".35" cy=".3"><stop offset="0" stop-color="#ffb8ac"/><stop offset=".38" stop-color="#e0302a"/><stop offset="1" stop-color="#5a0606"/></radialGradient>
<linearGradient id="manaG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--mp2)"/><stop offset="1" style="stop-color:var(--mp1)"/></linearGradient>
<g id="s-heart"><path d="M12 21.2C5.6 16.6 2 13 2 8.6 2 5.4 4.4 3 7.4 3c1.9 0 3.5 1 4.6 2.6C13.1 4 14.7 3 16.6 3 19.6 3 22 5.4 22 8.6c0 4.4-3.6 8-10 12.6z" fill="url(#heartG)" style="stroke:var(--edgeL)" stroke-width="1"/>
<path d="M4.4 11.2h3.3l1.3-2.6 2.1 5 1.6-3.3 1 1h5.9" stroke="#ffe6de" stroke-width=".9" fill="none" stroke-linejoin="round" stroke-linecap="round" opacity=".8"/><path d="M5.6 5.8c-1.2.7-1.7 1.8-1.6 3" stroke="#fff" stroke-width="1.1" stroke-linecap="round" fill="none" opacity=".7"/></g>
<g id="s-mana"><path d="M12 2.2C15.6 7 19 10.6 19 14.6a7 7 0 0 1-14 0C5 10.6 8.4 7 12 2.2z" fill="url(#manaG)" style="stroke:var(--edgeL)" stroke-width="1"/>
<path d="M12 9.4l1 2.6 2.6.4-2 1.7.6 2.6-2.2-1.4-2.2 1.4.6-2.6-2-1.7 2.6-.4z" fill="#fff" opacity=".85"/><path d="M8.3 14.4c0 1.9 1.2 3.4 2.8 3.9" stroke="#fff" stroke-width="1.1" fill="none" stroke-linecap="round" opacity=".6"/></g>
<g id="a-fue" fill="currentColor"><path d="M4 21c-.7-3.2.1-6.4 2-8.8l3.6-5.2c.6-.9.5-2 .1-3 1.7-.9 3.7-.6 4.7.8.7 1 .5 2.4-.4 3.2l-2 1.6c-.6.5-.5 1.4.2 1.8 1.4-1.6 3.6-2.2 5.6-1.4 2.4 1 3.6 3.6 2.8 6.1-.6 2.1-2.5 3.6-4.7 3.7z"/><path d="M10.6 16.2c1.6-.8 3.5-.6 4.9.5M12.4 4.6l1.2 1.4" style="stroke:var(--card)" stroke-width="1" fill="none" stroke-linecap="round"/></g>
<g id="a-des" fill="currentColor"><path d="M20.5 2.5C13 3 7.4 7.8 5.8 15l-1.6 5.8 1.3.4 1.8-5.1c6.7-.7 12-5.8 13.2-13.6z"/><path d="M19 4.4L6.4 17.2M9.4 12.4l3.4.3M11.8 9.6l3.6.1M14.4 7l3.2-.2M8.2 14.6l2.6.6" style="stroke:var(--card)" stroke-width=".9" fill="none" stroke-linecap="round"/></g>
<g id="a-con" fill="currentColor"><path d="M12 1.8l8.4 3.1v6.3c0 5.4-3.5 9.5-8.4 11.3-4.9-1.8-8.4-5.9-8.4-11.3V4.9z"/><path d="M12 16.6c-2.9-2-4.5-3.7-4.5-5.7 0-1.4 1-2.5 2.4-2.5.9 0 1.6.5 2.1 1.2.5-.7 1.2-1.2 2.1-1.2 1.4 0 2.4 1.1 2.4 2.5 0 2-1.6 3.7-4.5 5.7z" style="fill:var(--card)"/></g>
<g id="a-int" fill="currentColor"><path d="M1.8 6.4C5 4.8 8.6 4.9 12 6.9c3.4-2 7-2.1 10.2-.5v12.8c-3.2-1.4-6.8-1.3-10.2.7-3.4-2-7-2.1-10.2-.7z"/><path d="M12 7v12.8M4.4 9.4c1.9-.5 3.9-.3 5.8.5M4.4 12.4c1.9-.5 3.9-.3 5.8.5M4.4 15.4c1.9-.5 3.9-.3 5.8.5M13.8 9.9c1.9-.8 3.9-1 5.8-.5M13.8 12.9c1.9-.8 3.9-1 5.8-.5M13.8 15.9c1.9-.8 3.9-1 5.8-.5" style="stroke:var(--card)" stroke-width=".9" fill="none" stroke-linecap="round"/></g>
<g id="a-sab" fill="currentColor"><path d="M1.2 12C4 7 7.9 4.8 12 4.8S20 7 22.8 12C20 17 16.1 19.2 12 19.2S4 17 1.2 12z"/><circle cx="12" cy="12" r="4.6" style="fill:var(--card)"/><circle cx="12" cy="12" r="2.4"/><circle cx="13.3" cy="10.7" r=".9" fill="#fff"/></g>
<g id="a-car" fill="currentColor"><path d="M12 1.8l3 6.3 6.8.8-5 4.8 1.3 6.8-6.1-3.4-6.1 3.4 1.3-6.8-5-4.8 6.8-.8z"/><path d="M12 5.6v10.6M12 16.2l-4.2 2.4M12 16.2l4.2 2.4M12 11.4l-6.6-2.2M12 11.4l6.6-2.2" style="stroke:var(--card)" stroke-width=".7" opacity=".55"/></g>
<g id="s-up" fill="currentColor"><path d="M12 2.4l8.4 9.4h-4.9V21.6h-7V11.8H3.6z"/><path d="M12 2.4l8.4 9.4h-4.9z" fill="#fff" opacity=".28"/></g>
<g id="s-down"><use href="#s-up" transform="rotate(180 12 12)"/></g>
`;

// Símbolo pequeño de DEFS como <svg> (decorativo: el texto de al lado ya lo nombra).
export function sym(id, cls = '') {
  const NS = 'http://www.w3.org/2000/svg';
  const s = document.createElementNS(NS, 'svg');
  s.setAttribute('class', `sym ${cls}`.trim());
  s.setAttribute('viewBox', '0 0 24 24');
  s.setAttribute('aria-hidden', 'true');
  s.setAttribute('focusable', 'false');
  const u = document.createElementNS(NS, 'use');
  u.setAttribute('href', '#' + id);
  s.append(u);
  return s;
}

const svg = (cls, vb, inner, style = '') => `<svg class="orn ${cls}" viewBox="${vb}" aria-hidden="true" focusable="false"${style ? ` style="${style}"` : ''}>${inner}</svg>`;
const STAR = fill => `<use href="#star4" fill="${fill}"/>`;
const SPLAT = '<path d="M10 6c3-2 7 0 7 4s-3 6-6 5-4-6-1-9z" fill="#9a0a08"/><circle cx="20" cy="4" r="1.6" fill="#9a0a08"/><circle cx="4" cy="14" r="1.2" fill="#9a0a08"/><circle cx="22" cy="14" r="1" fill="#9a0a08"/><path d="M17 10l6 3M9 14l-5 4" stroke="#9a0a08" stroke-width="1.2" stroke-linecap="round"/>';
const SIDE = style => svg('t-infernal o-side', '0 0 8 34', '<path d="M2 0h4c0 8-.8 14-.4 20 .2 4 1.6 6 1.6 8a3 3 0 0 1-6 0c0-2 1.2-4 1.2-8C2.6 14 2 8 2 0z" fill="url(#bl3)"/>', style);
const DRIPS = (pool, drops, falls) => svg('t-infernal o-bl2', '0 0 290 34', `<path d="${pool}" fill="#7a0505"/>` +
  drops.map(([x, s]) => `<use href="#dr" transform="translate(${x} 2) scale(${s})"/>`).join('') +
  falls.map(([x, y, r, d]) => `<circle class="fall" cx="${x}" cy="${y}" r="${r}" fill="#c3120f" style="animation-delay:${d}s"/>`).join(''));
const BAND = pos => svg(`o-band ${pos}`, '0 0 160 14', '<use href="#band"/>');
const FIRE_OUTER = '<path d="M0 46C6 34 10 30 14 18c4 10 2 14 8 6 2 10 10 14 6 22 6-14 12-16 14-30 6 12 4 20 12 14 0 10 6 12 4 16 6-10 10-12 10-26 8 14 8 22 14 16 2 8-2 12 0 14 6-10 12-12 12-26 6 10 10 18 10 26 4-8 8-10 10-18 5 8 4 14 8 18 4-10 8-12 8-22 7 10 8 18 10 22 2-6 6-8 6-14 4 6 5 10 4 14z" fill="url(#fOuter)"/>';
const FIRE_INNER = '<path d="M10 46c4-8 6-12 8-20 4 8 4 12 8 8 0 6 4 8 2 12 4-8 8-10 8-20 6 10 6 16 10 20 2-6 6-10 6-18 6 10 6 14 6 18 4-8 8-10 8-20 6 10 6 16 8 20 4-6 6-8 6-14 6 8 6 10 6 14 4-8 6-10 6-18 6 8 6 14 6 18 2-4 4-6 4-10 4 4 4 8 4 10z" fill="url(#fMid)"/><path d="M22 46c2-4 4-6 4-12 4 6 4 8 4 12 2-4 4-6 4-10 4 6 4 8 4 10M58 46c2-6 4-8 4-14 4 8 4 10 4 14 2-4 4-6 4-10 3 5 3 8 3 10M100 46c2-6 4-8 4-14 4 8 4 10 4 14 2-4 4-6 4-10 3 5 3 8 3 10M140 46c2-4 4-6 4-10 3 5 3 8 3 10" fill="url(#fCore)"/>';

// Ornamentos por tipo de marco. Cada uno lleva la clase del tema (t-forja…) y CSS muestra solo los del tema activo.
const ORN = {
  hp: [
    // Forja: fuego en capas (filtro estático; cada capa parpadea con transform) y 3 brasas (+7 del fondo = 10)
    `<div class="orn t-forja o-fire" aria-hidden="true">
      <svg class="glow" viewBox="0 0 190 46"><g filter="url(#softglow)" opacity=".55"><ellipse cx="95" cy="44" rx="92" ry="9" fill="#ff5a0a"/></g></svg>
      <svg class="fl1" viewBox="0 0 190 46"><g filter="url(#heat)">${FIRE_OUTER}</g></svg>
      <svg class="fl2" viewBox="0 0 190 46"><g filter="url(#heat)">${FIRE_INNER}</g></svg>
      ${[[40, -6, 0], [96, 4, 1.1], [150, -8, 1.9]].map(([x, dx, d]) => `<i class="ember" style="left:${x}px;--dx:${dx}px;animation-delay:${d}s"></i>`).join('')}
    </div>`,
    // Infernal: cuernos, sangre en la espada, regueros, salpicadura y goterones
    svg('t-infernal o-horn l', '0 0 34 38', '<path d="M26 38C12 34 4 22 7 2c3 12 10 20 24 23z" fill="url(#hornG)" stroke="#000" stroke-width=".8"/><path d="M10 10q3 8 10 12M9 16q4 7 11 10M12 24q4 5 10 7" stroke="#000" stroke-width=".6" opacity=".6" fill="none"/>'),
    svg('t-infernal o-horn r', '0 0 34 38', '<path d="M26 38C12 34 4 22 7 2c3 12 10 20 24 23z" fill="url(#hornG)" stroke="#000" stroke-width=".8"/><path d="M10 10q3 8 10 12M9 16q4 7 11 10M12 24q4 5 10 7" stroke="#000" stroke-width=".6" opacity=".6" fill="none"/>'),
    svg('t-infernal o-side l', '0 0 8 46', '<path d="M2 0h4c0 10-1 18-.6 28 .2 6 1.8 9 1.8 12a3.2 3.2 0 0 1-6.4 0c0-3 1.4-6 1.4-12C2.6 18 2 10 2 0z" fill="url(#bl3)"/><ellipse cx="3" cy="38" rx=".8" ry="1.4" fill="#ffb0a8" opacity=".6"/>'),
    SIDE('right:-4px;top:18px'),
    svg('t-infernal o-splat', '0 0 26 22', SPLAT, 'left:-14px;top:-12px'),
    svg('t-infernal o-blood', '0 0 200 26', '<path d="M0 0h200v2c-5 0-6 3-11 3-3 0-3 9-6 9s-3-9-6-9h-30c-3 0-2 14-6 14s-3-14-6-14H90c-3 0-2 5-5 5s-2-5-5-5H48c-3 0-2 11-5 11s-3-11-6-11H14C11 5 10 2 0 2z" fill="url(#bloodG)"/><path d="M144 6c1 3 0 9-1 10" stroke="#ff8a80" stroke-width=".8" opacity=".6" fill="none"/><path d="M41 6c1 2 0 6-1 7" stroke="#ff8a80" stroke-width=".7" opacity=".6" fill="none"/><ellipse class="drip" cx="145" cy="19" rx="2" ry="2.6" fill="#c3120f"/><ellipse class="drip" cx="43" cy="16" rx="1.6" ry="2.2" fill="#c3120f" style="animation-delay:1.6s"/>'),
    // Arcano: cristal flotante con órbita y 4 chispas (+6 del fondo = 10)
    svg('t-arcano o-crys', '0 0 34 46', '<ellipse cx="17" cy="44" rx="9" ry="2" fill="#9b5cff" opacity=".35"/><path d="M17 2l9 14-9 24-9-24z" fill="url(#crysG)" stroke="#2a0a5a" stroke-width=".7"/><path d="M17 2l9 14H8z" fill="#fff" opacity=".35"/><path d="M17 2v38M8 16l9 4 9-4" stroke="#f0e0ff" stroke-width=".5" opacity=".7" fill="none"/><ellipse cx="17" cy="22" rx="14" ry="4" stroke="#c9a8ff" stroke-width=".5" fill="none" opacity=".6"/><circle cx="3" cy="22" r="1.6" fill="#fff"/><circle cx="31" cy="22" r="1.2" fill="#e6d0ff"/>'),
    ...[[24, -6, 0], [70, 6, .8], [180, -4, 1.6], [230, 8, 2.3]].map(([x, dx, d]) => `<i class="orn t-arcano o-spark" aria-hidden="true" style="left:${x}px;--dx:${dx}px;animation-delay:${d}s"></i>`),
    // Celestial: estrellas de cuatro puntas sobre el marco
    svg('t-celestial o-star a', '0 0 20 20', STAR('#fff')),
    svg('t-celestial o-star b', '0 0 20 20', STAR('#dbeaff')),
    svg('t-celestial o-star c', '0 0 20 20', STAR('#fff4d0')),
    // Runa: enredadera con hojas, flores y bayas; musgo y luciérnagas
    svg('t-runa o-vine2', '0 0 230 50', `<path d="M2 50C8 38 20 30 40 28c30-3 40-14 70-16 34-2 52 8 80 4 16-2 26-8 36-10" stroke="url(#barkG)" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M40 28c4-6 2-12-4-14M110 12c6-4 8-10 4-14M190 16c2 6 8 8 14 6" stroke="url(#barkG)" stroke-width="1.4" fill="none"/>
      <use href="#leaf" transform="translate(14 38) rotate(-60)"/><use href="#leaf" transform="translate(28 31) rotate(-150) scale(.8)"/><use href="#leaf" transform="translate(52 26) rotate(-30)"/><use href="#leaf" transform="translate(70 22) rotate(160) scale(.9)"/><use href="#leaf" transform="translate(92 15) rotate(-20) scale(1.1)"/><use href="#leaf" transform="translate(128 12) rotate(190)"/><use href="#leaf" transform="translate(150 14) rotate(-10) scale(.85)"/><use href="#leaf" transform="translate(176 17) rotate(170) scale(.9)"/><use href="#leaf" transform="translate(210 9) rotate(-35) scale(.8)"/>
      <use href="#flower" transform="translate(36 14) scale(1.1)"/><use href="#flower" transform="translate(114 -2)"/><use href="#flower" transform="translate(204 22) scale(.9)"/>
      <g fill="#7a2a9a" stroke="#2a0a3a" stroke-width=".3"><circle cx="82" cy="24" r="1.7"/><circle cx="85" cy="25.5" r="1.5"/><circle cx="83" cy="27.4" r="1.4"/></g>`),
    svg('t-runa o-moss', '0 0 70 16', '<path d="M0 8c4-6 8-6 10-2 2-5 8-6 10 0 3-4 8-4 9 1 3-3 7-2 8 2 4-2 7 0 7 3H0z" fill="#3f8a4a"/><path d="M2 9c3-3 6-4 8-1M14 7c2-3 5-3 6 1M26 8c2-2 5-2 6 1" stroke="#9ad08a" stroke-width=".7" fill="none"/><circle cx="18" cy="6" r="1" fill="#eaff9a"/>'),
    ...[['left:40px;top:-30px', 0], ['left:160px;top:-38px', 2], ['right:30px;bottom:-16px', 3.5]].map(([pos, d]) => `<i class="orn t-runa o-fly" aria-hidden="true" style="${pos};animation-delay:${d}s"></i>`),
    // Obsidiana: bandas bordadas en oro y destello (sin corona)
    BAND('t-obsidiana t'), BAND('t-obsidiana b'),
    svg('t-obsidiana o-glint', '0 0 20 20', STAR('#fff6d0'), 'left:-4px;top:-4px'),
  ],
  mp: [
    svg('t-arcano o-sigil', '0 0 30 30', '<circle cx="15" cy="15" r="13" stroke="#c9a8ff" stroke-width="1" fill="#181126"/><path d="M15 4l9.5 16.5h-19z" stroke="#e6d4ff" stroke-width=".8" fill="none"/><circle cx="15" cy="15" r="4" stroke="#e6d4ff" stroke-width=".8" fill="none"/><circle cx="15" cy="15" r="1.5" fill="#fff"/>'),
    svg('t-arcano o-rune', '0 0 120 120', '<circle cx="60" cy="60" r="56" stroke="#b48cff" stroke-width="1.2" fill="none"/><circle cx="60" cy="60" r="48" stroke="#b48cff" stroke-width=".8" fill="none" stroke-dasharray="3 3"/><path d="M60 14L100 83H20z M60 106L20 37h80z" stroke="#c9a8ff" stroke-width=".8" fill="none"/><g fill="#e6d4ff" font-size="9" font-family="serif"><text x="56" y="10">ᚠ</text><text x="108" y="63">ᚱ</text><text x="56" y="117">ᛟ</text><text x="3" y="63">ᚦ</text><text x="92" y="24">ᛉ</text><text x="18" y="102">ᛗ</text></g>'),
    svg('t-runa o-leafc', '0 0 40 30', '<use href="#leaf" transform="translate(36 26) rotate(-140) scale(1.2)"/><use href="#leaf" transform="translate(36 26) rotate(-100) scale(.9)"/><use href="#flower" transform="translate(30 20) scale(.8)"/>'),
    BAND('t-obsidiana b'),
    DRIPS('M0 2c20 0 30 2 50 1s40 2 70 1 50 2 80 0 60 2 90 1v-3H0z', [[26, 1], [58, .7], [132, 1.25], [196, .8], [248, 1]], [[132, 18, 1.8, .2], [26, 14, 1.4, 1.5], [248, 14, 1.4, .9]]),
    svg('t-infernal o-splat', '0 0 26 22', SPLAT, 'right:-12px;top:-10px;transform:rotate(120deg)'),
  ],
  abil: [
    svg('t-runa o-mush', '0 0 54 24', '<path d="M10 24v-9M24 24v-13M40 24v-7" stroke="#efe3c6" stroke-width="3" stroke-linecap="round"/><path d="M3 16c0-6 4-9 7-9s7 3 7 9z" fill="url(#mushG)" stroke="#4a0a05" stroke-width=".6"/><path d="M15 12c0-8 5-11 9-11s9 3 9 11z" fill="url(#mushG)" stroke="#4a0a05" stroke-width=".6"/><path d="M34 18c0-5 3-7 6-7s6 2 6 7z" fill="#c9a27a" stroke="#4a2a10" stroke-width=".6"/><g fill="#fff6e0"><circle cx="7" cy="12" r="1"/><circle cx="12" cy="10" r=".8"/><circle cx="20" cy="6" r="1.2"/><circle cx="27" cy="4.5" r="1"/><circle cx="29" cy="9" r=".9"/><circle cx="22" cy="10" r=".7"/></g><path d="M0 24c6-3 10-2 14-1 6-3 14-3 20-1 6-2 12-2 20 0" stroke="#3f8a4a" stroke-width="2" fill="none"/>'),
    BAND('t-obsidiana t'),
    DRIPS('M0 2c30 0 50 2 90 1s60 2 100 0 60 2 100 1v-3H0z', [[40, .9], [104, .6], [170, 1.1], [232, .75]], [[170, 16, 1.6, 2]]).replace('class="orn', 'style="bottom:-24px" class="orn'),
    SIDE('right:-4px;top:8px;height:30px'),
  ],
};

// Ojos de la calavera que se encienden con .fx-eyes (una copia propia, encima del símbolo).
const SKULL = '<use href="#skull"/><g class="eye" fill="#c8ff9a"><circle cx="7.9" cy="10.6" r="2"/><circle cx="16.1" cy="10.6" r="2"/></g>';
// Comunes a todos los marcos: Dracónico (garras, cuernos, dragón pequeño en la esquina y una brasa que recorre el borde)
// y Muerte (calaveras en las esquinas y un fuego fatuo que sube de una de ellas). Una sola animación infinita por marco y tema.
const ALL = [
  svg('t-dragon o-claw l', '0 0 28 22', '<use href="#d-claw"/>'), svg('t-dragon o-claw r', '0 0 28 22', '<use href="#d-claw"/>'),
  svg('t-dragon o-demb', '0 0 200 120', '<use href="#d-dragon"/>'),
  '<i class="orn t-dragon o-shim" aria-hidden="true"></i>',
  svg('t-dragon o-spikes', '0 0 120 12', [6, 22, 38, 54, 70, 86, 102].map((x, i) => `<path d="M${x} 12c1-5 3-9 ${i % 2 ? 7 : 8}-12-1 5-1 9 1 12z" fill="url(#horn)" stroke="#1a0802" stroke-width=".5"/>`).join('')),
  svg('t-muerte o-skull l', '0 0 24 26', SKULL), svg('t-muerte o-skull r', '0 0 24 26', SKULL),
  '<i class="orn t-muerte o-wisp" aria-hidden="true"></i>',
];
ORN.hp.push(
  // Dracónico: el dragón grande posado sobre el marco de vida (en lugar de la espada)
  svg('t-dragon o-dragon', '0 0 200 120', '<use href="#d-dragon"/>'),
  // Muerte: guadaña en lugar de la espada
  svg('t-muerte o-scythe', '-6 -4 40 74', '<use href="#scythe"/>'),
);

const CORNERS = ['tl', 'tr', 'bl', 'br'].map(p => `<svg class="cn ${p}" viewBox="0 0 22 22" aria-hidden="true" focusable="false"><use href="#corner"/></svg>`).join('');
const GEM_VB = { round: '10 10', pear: '9 12', emerald: '10 10', trill: '11 10', marq: '14 11' };

// Envuelve un marco (.box) con esquinas labradas, gemas ('pos:forma', pos = tl|tr|bl|br|mid) y los ornamentos de su tipo.
// Devuelve el envoltorio, que es lo que se inserta en la página. Los adornos no reciben toques (pointer-events: none).
export function frame(el, { gems = [], sword = false, kind } = {}) {
  const wrap = document.createElement('div');
  wrap.className = `fr fr-${kind}`;
  const deco = [
    sword ? svg('sword', '0 0 24 64', '<use href="#o-sword"/>') + svg('t-infernal o-swb', '0 0 24 64', '<path d="M10.2 34c.6 4 .2 8 1 12 .6 3 1.6 5 1.2 9l1.2-1V30c-1 1-2.6 2-3.4 4z" fill="url(#bl3)" opacity=".9"/><circle cx="12.6" cy="57" r="1.2" fill="#c3120f"/>') : '',
    ...(ORN[kind] ?? []), ...ALL,
  ].join('');
  wrap.insertAdjacentHTML('afterbegin', deco);
  el.insertAdjacentHTML('afterbegin', CORNERS + gems.map(g => {
    const [pos, shape] = g.split(':');
    return `<svg class="gm ${pos} g-${shape}" viewBox="0 0 ${GEM_VB[shape]}" aria-hidden="true" focusable="false"><use href="#g-${shape}"/></svg>`;
  }).join(''));
  wrap.append(el);
  return wrap;
}

// Inserta las <defs> una sola vez (dentro del <svg> oculto de index.html).
export function injectDefs() {
  const defs = document.querySelector('body > svg defs');
  if (!defs || defs.querySelector('#corner')) return;
  defs.insertAdjacentHTML('beforeend', DEFS);
}

// Capa de ambiente: brasas (Forja), chispas de fuego (Dracónico), partículas mágicas (Arcano), niebla verde (Muerte) o estrellas (Celestial).
// Se crea/destruye solo al cambiar de tema o de efectos; sin efectos o con «reducir movimiento» no existe.
const reduce = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;
let fxKey = null, last = ['', true];
reduce?.addEventListener?.('change', () => ambient(...last));
export function ambient(theme, on) {
  last = [theme, on];
  const kind = !on || reduce?.matches ? '' : { forja: 'ember', arcano: 'spark', celestial: 'star', dragon: 'fire', muerte: 'mist' }[theme] ?? '';
  if (kind === fxKey) return;
  fxKey = kind;
  document.getElementById('fx')?.remove();
  document.getElementById('lurk')?.remove();
  if (!kind) return;
  const layer = document.createElement('div');
  layer.id = 'fx';
  layer.className = 'fx fx-' + kind;
  layer.setAttribute('aria-hidden', 'true');
  const R = Math.random;
  const n = { ember: 7, spark: 6, star: 70, fire: 5, mist: 4 }[kind]; // v1.4: menos capas animadas en los premium
  for (let k = 0; k < n; k++) {
    const i = document.createElement('i');
    if (kind === 'star') {
      const r = R() * 2 + .6;
      i.className = (R() < .12 ? 'b ' : '') + (k < 8 ? 'tw' : '');
      i.style.cssText = `left:${R() * 100}%;top:${R() * 100}%;width:${r}px;height:${r}px;--d:${2 + R() * 4}s;--dl:${-R() * 5}s`;
    } else if (kind === 'mist') {
      const r = 120 + R() * 140; // jirones grandes y lentos (degradado radial, sin filtros)
      i.style.cssText = `left:${R() * 100 - 30}%;top:${30 + R() * 60}%;width:${r}px;height:${r * .45}px;--d:${16 + R() * 14}s;--dl:${-R() * 20}s;--dx:${40 + R() * 70}px`;
    } else {
      const r = R() * 2.4 + 1;
      i.style.cssText = `left:${R() * 100}%;width:${r}px;height:${r}px;--d:${3 + R() * 4}s;--dl:${-R() * 7}s;--dx:${(R() - .5) * 60}px;--h:${180 + R() * 320}px`;
    }
    layer.append(i);
  }
  // Dracónico: ojos rojos que acechan DETRÁS de los recuadros (se ven en los huecos); aparecen, parpadean y se apagan, cada par a su ritmo.
  if (kind === 'fire') {
    const lurk = document.createElement('div');
    lurk.id = 'lurk'; lurk.className = 'lurk'; lurk.setAttribute('aria-hidden', 'true');
    [[38, 'calc(env(safe-area-inset-top) + 84px)'], [8, '36%'], [62, '58%'], [24, '82%']].forEach(([x, y], k) => {
      const e = document.createElementNS(NS, 'svg');
      e.setAttribute('viewBox', '0 0 60 20'); e.setAttribute('class', 'eyes');
      e.style.cssText = `left:${x + R() * 8}%;top:${y};--d:${10 + R() * 5}s;--dl:${-k * 3.5 - R() * 2}s`;
      const u = document.createElementNS(NS, 'use'); u.setAttribute('href', '#d-eyes'); e.append(u);
      lurk.append(e);
    });
    document.body.prepend(lurk);
  }
  document.body.prepend(layer);
}

// ---- v1.4: efectos de un disparo y anillos de foto de los temas premium ----
const PREMIUM = ['dragon', 'muerte'];
const NS = 'http://www.w3.org/2000/svg';
export const fxOn = () => document.documentElement.dataset.fx === 'on' && !reduce?.matches;
const theme = () => document.documentElement.dataset.theme;

// Pone una clase de efecto y la quita al acabar (reiniciándola si llega otra vez antes).
const timers = new WeakMap();
export function flash(el, cls, ms) {
  if (!el || !fxOn()) return;
  const t = timers.get(el) ?? {};
  clearTimeout(t[cls]);
  el.classList.remove(cls); void el.offsetWidth; // reinicia la animación
  el.classList.add(cls);
  t[cls] = setTimeout(() => el.classList.remove(cls), ms);
  timers.set(el, t);
}
// Daño en la tarjeta de vida: aliento de fuego (Dracónico) o goteo tóxico en la barra (Muerte).
export function damageFx(card) {
  if (theme() === 'dragon') flash(card, 'fx-breath', 900);
  else if (theme() === 'muerte') flash(card, 'fx-drip', 1300);
}
// Cambio de pestaña: estela de brasas desde la pestaña (Dracónico) o barrido de niebla verde y hueso agrietado (Muerte).
export function tabFx() {
  if (theme() === 'dragon') flash(document.getElementById('nav'), 'fx-trail', 900);
  else if (theme() === 'muerte') flash(document.getElementById('view'), 'fx-wipe', 750);
}
// Un valor cambió: en Muerte las cuencas de las calaveras brillan un momento.
export function valueFx() { if (theme() === 'muerte') flash(document.documentElement, 'fx-eyes', 900); }

// Anillo decorado sobre el círculo de un personaje premium (null en los temas normales). Va encima, sin tapar la cara.
export function ring(t) {
  if (!PREMIUM.includes(t)) return null;
  const s = document.createElementNS(NS, 'svg');
  s.setAttribute('class', 'pring');
  s.setAttribute('viewBox', '0 0 100 100');
  s.setAttribute('aria-hidden', 'true');
  s.setAttribute('focusable', 'false');
  s.dataset.theme = t;
  const u = document.createElementNS(NS, 'use');
  u.setAttribute('href', '#r-' + t);
  s.append(u);
  if (t === 'muerte') s.insertAdjacentHTML('beforeend', '<g class="eye" fill="#c8ff9a"><circle cx="46.5" cy="4" r="1.6"/><circle cx="53.5" cy="4" r="1.6"/></g>');
  return s;
}
