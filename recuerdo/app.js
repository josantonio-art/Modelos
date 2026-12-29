const $ = (selector) => document.querySelector(selector);
const raiz = document.documentElement;
const sinMovimiento = matchMedia("(prefers-reduced-motion: reduce)");
const celular = matchMedia("(max-width: 860px)");

/* ---------- Época según la fecha ---------- */

const SALUDOS = { navidad: "Feliz Navidad", amor: "Feliz Día de los Enamorados", cuaderno: "" };

function temaDeHoy() {
  // ?tema=navidad | amor | cuaderno permite ver una época fuera de su fecha.
  const pedido = new URLSearchParams(location.search).get("tema");
  if (Object.hasOwn(SALUDOS, pedido ?? "")) return pedido;
  return { 11: "navidad", 1: "amor" }[new Date().getMonth()] ?? "cuaderno";
}

let temaActual = null;
let pliegos = PLIEGOS;

function aplicarTema() {
  const tema = temaDeHoy();
  if (tema === temaActual) return;
  temaActual = tema;
  raiz.dataset.tema = tema;
  $("#saludo").textContent = SALUDOS[tema];
  // El recuerdo de la época abre el cuaderno.
  pliegos = [...PLIEGOS].sort((a, b) => (b.epoca === tema) - (a.epoca === tema));
  actual = 0;
  colgarBanderines();
  crearParticulas();
  dibujarCuaderno();
  if (Musica.sonando) Musica.iniciar(tema);
}

/* ---------- Banderines, como los del salón ---------- */

function colgarBanderines() {
  const ancho = innerWidth;
  const cantidad = Math.max(5, Math.round(ancho / 92));
  const paso = ancho / cantidad;
  const hilo = (x) => 5 + 20 * Math.sin((x / ancho) * Math.PI) + 3 * Math.sin(x / 70);
  let camino = `M0 ${hilo(0)}`;
  let telas = "";
  for (let i = 0; i < cantidad; i += 1) {
    const x = i * paso + paso * 0.2;
    const w = paso * 0.58;
    const h = 46 + (i * 7) % 9;
    const y1 = hilo(x);
    const y2 = hilo(x + w);
    telas += `<path class="tela t${(i * 3) % 4}" style="transform-origin:${x + w / 2}px ${y1}px;animation-delay:${-i * 0.7}s"
      d="M${x} ${y1}L${x + w} ${y2}L${x + w - 1} ${y2 + h}L${x + w / 2} ${y1 + h - 13}L${x + 2} ${y1 + h + 1}Z"/>`;
  }
  for (let x = 0; x <= ancho; x += 30) camino += `L${x} ${hilo(x)}`;
  $("#banderines").setAttribute("viewBox", `0 0 ${ancho} 86`);
  $("#banderines").innerHTML = `${telas}<path class="hilo" d="${camino}"/>`;
}

/* ---------- Nieve y pétalos ---------- */

const lienzo = $("#particulas");
const pincel = lienzo.getContext("2d");
let particulas = [];
let cuadro = 0;
let ultimo = 0;

function crearParticulas() {
  const escala = Math.min(devicePixelRatio, 2);
  lienzo.width = innerWidth * escala;
  lienzo.height = innerHeight * escala;
  pincel.setTransform(escala, 0, 0, escala, 0, 0);
  const area = { navidad: 15000, amor: 36000 }[temaActual];
  const cantidad = area && !sinMovimiento.matches ? Math.min(100, Math.round((innerWidth * innerHeight) / area)) : 0;
  particulas = Array.from({ length: cantidad }, () => ({
    x: Math.random() * innerWidth,
    y: Math.random() * innerHeight,
    r: temaActual === "navidad" ? 1 + Math.random() * 2.6 : 4 + Math.random() * 5,
    v: 14 + Math.random() * 26,
    fase: Math.random() * 6.28,
  }));
  cancelAnimationFrame(cuadro);
  if (cantidad) cuadro = requestAnimationFrame(moverParticulas);
}

function moverParticulas(ahora) {
  const dt = Math.min(0.05, (ahora - ultimo) / 1000);
  ultimo = ahora;
  const petalo = temaActual === "amor";
  pincel.clearRect(0, 0, innerWidth, innerHeight);
  pincel.fillStyle = petalo ? "rgb(255 178 196 / .65)" : "rgb(255 255 255 / .8)";
  for (const p of particulas) {
    p.y += p.v * dt;
    p.fase += dt;
    p.x += Math.sin(p.fase) * 12 * dt;
    if (p.y > innerHeight + 10) Object.assign(p, { y: -10, x: Math.random() * innerWidth });
    pincel.beginPath();
    pincel.ellipse(p.x, p.y, p.r, petalo ? p.r * 0.55 : p.r, petalo ? p.fase : 0, 0, 6.29);
    pincel.fill();
  }
  cuadro = requestAnimationFrame(moverParticulas);
}

/* ---------- Piezas pegadas en las páginas ---------- */

const TRAZOS = {
  flecha: "M12 8C16 48 40 74 84 80M66 66 86 81 65 94",
  circulo: "M70 12C32 4 4 24 8 50 12 82 62 94 86 68 104 46 82 10 40 14",
  corazon: "M50 88C10 60 2 32 20 18 36 8 48 24 50 36 54 20 70 8 84 20 100 38 82 64 47 90",
  sombrero: "M4 66C24 50 76 48 96 64 82 82 20 84 4 66M28 56C28 26 38 20 50 24 62 18 72 28 72 55M29 48C44 54 58 54 72 47",
  cuernos: "M40 92C36 60 28 40 10 22M31 58C20 56 10 52 4 44M22 38C24 26 24 18 22 8M58 92C62 60 72 42 90 24M67 60C78 58 90 52 96 46M78 40C76 28 78 18 80 10",
  estrella: "M50 6 62 92 10 34 94 38 28 90 50 6",
};

function crear(etiqueta, clase, texto) {
  const nodo = document.createElement(etiqueta);
  if (clase) nodo.className = clase;
  if (texto) nodo.textContent = texto;
  return nodo;
}

function crearPieza(p) {
  if (p.foto) {
    const nodo = crear("button", `foto ${p.sangre ? "sangre" : ""} ${p.cinta ? `cinta-${p.cinta}` : ""}`);
    nodo.type = "button";
    const img = crear("img");
    img.src = `fotos/${p.foto}.jpg`;
    img.alt = p.alt;
    img.draggable = false;
    if (p.enfoque) img.style.objectPosition = p.enfoque;
    nodo.append(img);
    if (p.hora) nodo.append(crear("span", "hora", p.hora));
    nodo.addEventListener("click", () => ampliar(p));
    return nodo;
  }
  if (p.trazo) {
    const nodo = crear("div", "trazo");
    nodo.setAttribute("aria-hidden", "true");
    nodo.innerHTML = `<svg viewBox="0 0 100 100"><path pathLength="1" d="${TRAZOS[p.trazo]}"/></svg>`;
    return nodo;
  }
  if (p.vacia) return crear("p", "vacia", p.vacia);
  const nodo = crear("div", `nota ${p.chico ? "chico" : ""} ${p.retazo ? "retazo" : ""}`);
  if (p.titulo) nodo.append(crear("h2", "", p.titulo));
  if (p.texto) nodo.append(...p.texto.split("\n\n").map((parrafo) => crear("p", "", parrafo)));
  return nodo;
}

// lado: "izq" o "der" en computadora; sin lado, el pliego completo (celular).
function crearPliego(pliego, lado) {
  const hoja = crear("div", `pliego papel-${pliego.id}`);
  for (const pieza of pliego.piezas) {
    const nodo = crearPieza(pieza);
    const [x, y, w, giro] = pieza.lugar;
    nodo.classList.add("pieza");
    nodo.style.cssText = `--x:${x};--y:${y};--w:${w};--giro:${giro}deg;${pieza.alto ? `--h:${pieza.alto};` : ""}`;
    if (pieza.movil === null) nodo.classList.add("solo-grande");
    else if (pieza.movil) nodo.style.cssText += `--mx:${pieza.movil[0]};--mw:${pieza.movil[1]};`;
    // Cada pieza se dibuja en las dos mitades, pero solo una es la que se lee y se enfoca.
    if (lado && (x + w / 2 < 50 ? "izq" : "der") !== lado) {
      nodo.setAttribute("aria-hidden", "true");
      nodo.tabIndex = -1;
    }
    hoja.append(nodo);
  }
  return hoja;
}

function crearCara(i, lado, clase = "") {
  const cara = crear("div", `cara ${lado} ${clase}`);
  cara.append(crearPliego(pliegos[i], lado));
  return cara;
}

function ampliar({ foto, alt }) {
  const img = $("#lupa img");
  img.src = `fotos/${foto}.jpg`;
  img.alt = alt;
  $("#lupa").showModal();
}

/* ---------- Pasar páginas ---------- */

const libro = $("#libro");
let actual = 0;
let pasando = false;

function dibujarCuaderno() {
  if (celular.matches) {
    libro.replaceChildren(...pliegos.map((p) => crearPliego(p)));
  } else {
    libro.replaceChildren(crearCara(actual, "izq"), crearCara(actual, "der"));
  }
  $("#pestanas").replaceChildren(...pliegos.map(({ id, pestana }, i) => {
    const item = crear("li");
    const boton = crear("button", `papel-${id}`, pestana);
    boton.type = "button";
    boton.addEventListener("click", () => irA(i));
    item.append(boton);
    return item;
  }));
  marcarPestana();
}

function marcarPestana() {
  $("#anterior").disabled = actual === 0;
  $("#siguiente").disabled = actual === pliegos.length - 1;
  document.querySelectorAll("#pestanas button").forEach((boton, i) => {
    if (i === actual) boton.setAttribute("aria-current", "page");
    else boton.removeAttribute("aria-current");
  });
}

// El respaldo evita que algo quede a medias si la pestaña está oculta.
const terminar = (animacion, ms) =>
  Promise.race([animacion.finished, new Promise((listo) => setTimeout(listo, ms + 250))]);

async function irA(destino) {
  if (pasando || destino === actual || !pliegos[destino] || celular.matches) return;
  const origen = actual;
  const avanza = destino > origen;
  actual = destino;
  marcarPestana();

  if (!sinMovimiento.matches) {
    pasando = true;
    libro.classList.add("pasando");
    const hoja = crear("div", `suelta ${avanza ? "adelante" : "atras"}`);
    hoja.setAttribute("aria-hidden", "true");
    if (avanza) {
      libro.replaceChildren(crearCara(origen, "izq"), crearCara(destino, "der"), hoja);
      hoja.append(crearCara(origen, "der", "frente"), crearCara(destino, "izq", "dorso"));
    } else {
      libro.replaceChildren(crearCara(destino, "izq"), crearCara(origen, "der"), hoja);
      hoja.append(crearCara(origen, "izq", "frente"), crearCara(destino, "der", "dorso"));
    }
    const giro = hoja.animate(
      [
        { transform: "rotateY(0) rotateZ(0)" },
        { transform: `rotateY(${avanza ? -80 : 80}deg) rotateZ(${avanza ? -1.4 : 1.4}deg)`, offset: 0.45 },
        { transform: `rotateY(${avanza ? -180 : 180}deg) rotateZ(0)` },
      ],
      { duration: 950, easing: "cubic-bezier(.4,.1,.3,1)", fill: "forwards" },
    );
    await terminar(giro, 950);
    libro.classList.remove("pasando");
    pasando = false;
  }
  if (!celular.matches) libro.replaceChildren(crearCara(actual, "izq"), crearCara(actual, "der"));
}

/* ---------- Apertura y música ---------- */

function rotularMusica() {
  $("#musica").textContent = Musica.sonando ? "apagar la música" : "poner la música";
}

$("#musica").addEventListener("click", () => {
  if (Musica.sonando) Musica.detener();
  else Musica.iniciar(temaActual);
  rotularMusica();
});

$("#camara").addEventListener("click", async () => {
  $("#camara").disabled = true;
  try {
    Musica.obturador();
    Musica.iniciar(temaActual);
  } catch (error) {
    console.warn("Este navegador no pudo reproducir la música:", error);
  }
  const mostrar = () => {
    $("#portada").remove();
    $("#cuaderno").hidden = false;
    $("#musica").hidden = false;
    rotularMusica();
    raiz.classList.add("abierto");
  };
  if (sinMovimiento.matches) {
    mostrar();
    return;
  }
  const flash = $("#flash");
  await terminar(flash.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 110, fill: "forwards" }), 110);
  mostrar();
  flash.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 1300, easing: "ease-out", fill: "forwards" });
  // El cuaderno aparece como una foto que se revela.
  libro.animate(
    [{ filter: "brightness(1.9) saturate(0) blur(5px)" }, { filter: "brightness(1) saturate(1) blur(0)" }],
    { duration: 2200, easing: "ease-out" },
  );
});

$("#anterior").addEventListener("click", () => irA(actual - 1));
$("#siguiente").addEventListener("click", () => irA(actual + 1));

addEventListener("keydown", (e) => {
  if ($("#cuaderno").hidden || $("#lupa").open) return;
  if (e.key === "ArrowRight") irA(actual + 1);
  if (e.key === "ArrowLeft") irA(actual - 1);
});

let toque = null;
libro.addEventListener("touchstart", (e) => { toque = e.touches[0]; }, { passive: true });
libro.addEventListener("touchend", (e) => {
  const dx = e.changedTouches[0].clientX - toque.clientX;
  const dy = e.changedTouches[0].clientY - toque.clientY;
  if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) irA(actual + (dx < 0 ? 1 : -1));
});

let espera;
let anchoPrevio = innerWidth;
addEventListener("resize", () => {
  clearTimeout(espera);
  espera = setTimeout(() => {
    crearParticulas();
    if (innerWidth !== anchoPrevio) colgarBanderines();
    anchoPrevio = innerWidth;
  }, 150);
});
celular.addEventListener("change", dibujarCuaderno);

aplicarTema();
setInterval(aplicarTema, 60_000); // cambia sola aunque la página quede abierta
