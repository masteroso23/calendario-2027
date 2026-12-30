"use strict";

/* =========================================================
   1. DATOS FIJOS
   ========================================================= */
const ANIO = 2027;

const MESES = [
  "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
  "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre",
];

const DIAS_SEMANA = [
  "Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado",
];

// La hoja 0 es la portada; las hojas 1 a 12 son los meses.
const NOMBRES_HOJAS = ["Portada", ...MESES];

// Tamaño carta en píxeles de pantalla (1 pulgada = 96 píxeles).
const HOJA_ANCHO = 8.5 * 96;
const HOJA_ALTO = 11 * 96;

// La misma condición que usa styles.css para acomodar el celular,
// tanto vertical como acostado.
const PANTALLA_CHICA = window.matchMedia("(max-width: 760px), (max-height: 500px)");

// Lado más largo que puede tener una foto guardada, en píxeles.
const FOTO_MAXIMO = 2400;

// Corazones rosas y rojos, cada uno con una forma distinta.
const ICONOS = ["❤️", "💕", "💞", "💓", "💗", "💖", "💘", "💝", "❣️", "💌", "❤️‍🔥", "❤️‍🩹"];

// Cuántas fotos muestra cada diseño y su dibujo para el botón.
// Las medidas están en styles.css.
const DISENOS = {
  una: { nombre: "Una foto", fotos: 1, dibujo: '<rect width="76" height="42" rx="2"/>' },
  verticales: {
    nombre: "Dos verticales",
    fotos: 2,
    dibujo: '<rect width="37" height="42" rx="2"/><rect x="39" width="37" height="42" rx="2"/>',
  },
  collage: {
    nombre: "Collage",
    fotos: 3,
    dibujo: '<rect width="49" height="42" rx="2"/><rect x="51" width="25" height="20" rx="2"/>' +
      '<rect x="51" y="22" width="25" height="20" rx="2"/>',
  },
  polaroid: {
    nombre: "Polaroid",
    fotos: 3,
    dibujo: '<rect x="3" y="7" width="21" height="28" transform="rotate(-6 13 21)"/>' +
      '<rect x="28" y="8" width="21" height="28" transform="rotate(3 38 22)"/>' +
      '<rect x="52" y="6" width="21" height="28" transform="rotate(6 62 20)"/>',
  },
};
const MAXIMO_FOTOS = 3;

// Stickers. Cada dibujo ocupa 100 de ancho por "alto" (100 si no se dice).
const CORAZON = "M50 88C20 65 8 48 8 31 8 17 19 8 31 8 39 8 46 12 50 20 54 12 61 8 69 8 81 8 92 17 92 31 92 48 80 65 50 88Z";
const STICKERS = {
  corazon: {
    nombre: "Corazón",
    dibujo: `<path fill="#e4365c" d="${CORAZON}"/>` +
      '<path class="trazo" fill="none" stroke="#ffb3c4" stroke-width="6" stroke-linecap="round" d="M21 33Q21 21 32 20"/>',
  },
  corazones: {
    nombre: "Dos corazones",
    dibujo: `<path fill="#f58fab" transform="translate(40 4) rotate(12 28 28) scale(.54)" d="${CORAZON}"/>` +
      `<path fill="#e4365c" transform="translate(3 28) rotate(-10 34 34) scale(.68)" d="${CORAZON}"/>`,
  },
  flor: {
    nombre: "Flor",
    // Centro de cada pétalo, alrededor de (50, 50).
    dibujo: [[50, 26], [72.8, 42.6], [64.1, 69.4], [35.9, 69.4], [27.2, 42.6]]
      .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="18" fill="#f58fab"/>`).join("") +
      '<circle cx="50" cy="50" r="13" fill="#ffd257"/>',
  },
  tulipan: {
    nombre: "Tulipán",
    dibujo: '<path class="trazo" fill="none" stroke="#4f9a68" stroke-width="6" stroke-linecap="round" d="M50 50V90"/>' +
      '<path fill="#6bb583" d="M50 88C30 86 24 72 24 60 40 62 50 72 50 88ZM50 88C70 86 76 72 76 60 60 62 50 72 50 88Z"/>' +
      '<path fill="#ee5a7d" d="M28 12Q40 16 41 26 44 14 50 8 56 14 59 26 60 16 72 12 78 54 50 54 22 54 28 12Z"/>',
  },
  estrella: {
    nombre: "Estrella",
    dibujo: '<path fill="#ffc83d" stroke="#ffc83d" stroke-width="6" stroke-linejoin="round" ' +
      'd="M50 12L61 37 88 40 68 58 74 85 50 71 26 85 32 58 12 40 39 37Z"/>',
  },
  brillos: {
    nombre: "Brillos",
    dibujo: '<path fill="#ffc83d" d="M40 18Q44 52 74 58 44 64 40 94 36 64 6 58 36 52 40 18Z"/>' +
      '<path fill="#ffd97a" d="M76 6Q78 22 94 25 78 28 76 44 74 28 58 25 74 22 76 6Z"/>',
  },
  mono: {
    nombre: "Moño",
    dibujo: '<path fill="#d94a73" d="M46 48L24 90 38 86 46 94 54 56ZM54 48L76 90 62 86 54 94 46 56Z"/>' +
      '<path fill="#f0759a" d="M50 42C34 18 10 16 8 26 5 38 6 52 10 60 16 68 36 60 50 42ZM50 42C66 18 90 16 92 26 95 38 94 52 90 60 84 68 64 60 50 42Z"/>' +
      '<rect x="40" y="32" width="20" height="21" rx="7" fill="#d94a73"/>',
  },
  cinta: {
    nombre: "Cinta adhesiva",
    alto: 32,
    dibujo: '<path fill="#f9b4c6" d="M6 5H94L91 10 94 16 91 22 94 27H6L9 22 6 16 9 10Z"/>' +
      [20, 35, 50, 65, 80].map((x) => `<circle cx="${x}" cy="16" r="4" fill="#fff"/>`).join(""),
  },
  nube: {
    nombre: "Nube",
    alto: 70,
    dibujo: '<path fill="#a8d5f2" d="M26 62A19 19 0 0 1 24 25 24 24 0 0 1 68 20 21 21 0 1 1 74 62Z"/>',
  },
  luna: {
    nombre: "Luna",
    dibujo: '<path fill="#ffd257" d="M58 8A42 42 0 1 0 92 64 36 36 0 0 1 58 8Z"/>',
  },
  sol: {
    nombre: "Sol",
    dibujo: [0, 45, 90, 135, 180, 225, 270, 315]
      .map((giro) => '<path class="trazo" fill="none" stroke="#ffa94d" stroke-width="7" stroke-linecap="round" ' +
        `d="M50 12V20" transform="rotate(${giro} 50 50)"/>`).join("") +
      '<circle cx="50" cy="50" r="22" fill="#ffc83d"/>',
  },
  carta: {
    nombre: "Carta de amor",
    alto: 76,
    dibujo: '<rect x="7" y="7" width="86" height="62" rx="6" fill="#fbd3de"/>' +
      '<path fill="none" stroke="#e58aa5" stroke-width="3" stroke-linejoin="round" d="M9 11L50 44 91 11"/>' +
      `<path fill="#e4365c" transform="translate(35 27) scale(.3)" d="${CORAZON}"/>`,
  },
};

// Medidas en pulgadas. El margen de arriba es el mismo de styles.css;
// los otros evitan la orilla que las impresoras caseras no alcanzan.
const ZONA_STICKERS = { izquierda: 0.35, derecha: 8.15, arriba: 0.75, abajo: 10.65 };
// El tamaño es el del lado más largo.
const TAMANO_STICKER = { minimo: 0.5, inicial: 1.2, maximo: 4 };

// Una imagen propia se guarda a 1000 píxeles: impresa a 4 pulgadas, el
// tamaño máximo, da 250 puntos por pulgada.
const STICKER_MAXIMO = 1000;

// Grosor del borde blanco, respecto al lado de la imagen.
const BORDE_STICKER = 0.045;

// Formas de resaltar un día. "" es un día normal.
const RESALTES = { "": "Normal", color: "Color", corazon: "Corazón" };
const DIBUJO_CORAZON =
  '<svg class="dia-corazon" viewBox="0 0 24 21" aria-hidden="true">' +
  '<path d="M12 20.5C5 15 1 11.3 1 6.8 1 3.4 3.6 1 6.7 1 8.9 1 10.9 2.2 12 4.2 13.1 2.2 15.1 1 17.3 1 20.4 1 23 3.4 23 6.8 23 11.3 19 15 12 20.5Z"/></svg>';

// Con menos puntos por pulgada, una foto impresa empieza a verse borrosa.
const NITIDEZ_MINIMA = 150;

// Los colores y las letras de cada opción están al inicio de styles.css.
const TEMAS = { frambuesa: "Frambuesa", lavanda: "Lavanda", cielo: "Cielo", menta: "Menta" };
const LETRAS = {
  elegante: "Elegante",
  clasica: "Clásica",
  redondeada: "Redondeada",
  cursiva: "Cursiva",
  manuscrita: "Manuscrita",
};

/* =========================================================
   2. LO QUE PERSONALIZAS
   Todo está en este único objeto, que es lo que se guarda solo.
   ========================================================= */
const estado = {
  tema: "frambuesa",
  letra: "elegante",
  portada: { titulo: "", frase: "" },

  // Diseño de cada hoja. La portada siempre lleva una foto.
  disenos: NOMBRES_HOJAS.map(() => "una"),

  // Cada hoja tiene 3 espacios, aunque su diseño muestre menos: así no
  // se pierde ninguna foto al cambiar de diseño.
  // Cada espacio es null, o { archivo, ancho, alto, zoom, x, y }.
  // archivo: los bytes de la imagen JPG ya reducida.
  // zoom: 1 llena el marco; menos de 1 deja ver más foto.
  // x, y: posición de 0 a 1; 0.5 es el centro.
  fotos: NOMBRES_HOJAS.map(() => Array(MAXIMO_FOTOS).fill(null)),

  // Imágenes que subiste: { id, archivo, ancho, alto }.
  // archivo: los bytes de un PNG, que conserva la transparencia.
  misStickers: [],

  // Una lista por hoja. Cada sticker es { tipo, x, y, tamano, giro };
  // x, y es su centro, en pulgadas desde la esquina de la hoja.
  // Si es una imagen tuya, tipo es su id y además lleva { forma, borde }.
  stickers: NOMBRES_HOJAS.map(() => []),

  // Ejemplo: "2027-02-14": { texto: "Cena", icono: "💕", resalte: "corazon" }
  fechas: {},
};

// Cosas de la pantalla que no hace falta guardar.
let hojaActiva = 0;
let espacioActivo = 0; // cuál de las fotos de la hoja se está editando
let stickerActivo = -1; // -1: ninguno
let fechaAbierta = "";
let resalteElegido = "";

/* =========================================================
   3. ATAJOS
   ========================================================= */
const buscar = (id) => document.getElementById(id);

// Crea un elemento HTML con su clase y su texto.
function crear(etiqueta, clase = "", texto = "") {
  const elemento = document.createElement(etiqueta);
  elemento.className = clase;
  elemento.textContent = texto;
  return elemento;
}

const hojaNumero = (numero) => buscar("hojas").children[numero];
const marcoFoto = (numero, espacio) =>
  hojaNumero(numero).querySelectorAll(".foto")[espacio];
const fotosVisibles = (numero) => DISENOS[estado.disenos[numero]].fotos;
const fotoActiva = () => estado.fotos[hojaActiva][espacioActivo];

// Busca la letra más grande con la que el texto cabe en su espacio.
function ajustarTexto(elemento, maximo = 1) {
  const cabe = () => elemento.scrollHeight <= elemento.clientHeight &&
    elemento.scrollWidth <= elemento.clientWidth;

  const probar = (desde, hasta, partirPalabras) => {
    elemento.style.overflowWrap = partirPalabras ? "anywhere" : "normal";
    for (let ajuste = Math.round(desde * 100); ajuste >= hasta * 100; ajuste -= 5) {
      elemento.style.setProperty("--ajuste", ajuste / 100);
      if (cabe()) return true;
    }
    return false;
  };

  // Primero sin partir palabras; si no hay modo, partiéndolas.
  return probar(maximo, 0.85, false) || probar(1, 0.6, true);
}

// Los textos cortos de un día pueden crecer hasta 35 %.
const ajustarTextoDia = (elemento) => ajustarTexto(elemento, 1.35);

function ajustarTodosLosTextos() {
  ajustarTexto(document.querySelector(".portada-textos"));
  document.querySelectorAll(".con-fecha .dia-texto").forEach(ajustarTextoDia);
}

/* =========================================================
   4. FECHAS
   ========================================================= */
// JavaScript cuenta los meses desde 0 (enero = 0) y los días de la
// semana desde el domingo (domingo = 0, viernes = 5).
function datosDelMes(mes) {
  const primerDia = new Date(ANIO, mes, 1).getDay();
  // El "día 0" del mes siguiente es el último día de este mes.
  const totalDias = new Date(ANIO, mes + 1, 0).getDate();
  return { primerDia, totalDias };
}

// Nombre con el que se guarda cada fecha: "2027-02-14".
function claveFecha(mes, dia) {
  const dosCifras = (numero) => String(numero).padStart(2, "0");
  return `${ANIO}-${dosCifras(mes + 1)}-${dosCifras(dia)}`;
}

// De "2027-02-14" a "Domingo 14 de febrero".
function nombreFecha(clave) {
  const [anio, mes, dia] = clave.split("-").map(Number);
  const semana = DIAS_SEMANA[new Date(anio, mes - 1, dia).getDay()];
  return `${semana} ${dia} de ${MESES[mes - 1].toLowerCase()}`;
}

/* =========================================================
   5. CREAR LAS HOJAS (vacías)
   ========================================================= */
function crearZonaFotos(cantidad) {
  const zona = crear("div", "fotos");
  for (let espacio = 0; espacio < cantidad; espacio++) {
    const marco = crear("div", "foto");
    const invitacion = crear("button", "invitacion", "Agregar una foto");
    invitacion.type = "button";
    marco.append(invitacion);
    // Un clic elige la foto que se edita; si está vacía, abre tus archivos.
    marco.addEventListener("click", () => {
      elegirEspacio(espacio);
      if (!fotoActiva()) elegirFoto();
      else if (usandoDedo) marco.classList.add("moviendo");
    });
    marco.addEventListener("pointerdown", (evento) => arrastrarFoto(evento, espacio));
    zona.append(marco);
  }
  return zona;
}

function crearPortada() {
  const hoja = crear("section", "hoja portada");
  const textos = crear("div", "portada-textos");
  const titulo = crear("p", "portada-titulo");
  const frase = crear("p", "portada-frase");
  titulo.addEventListener("click", () => buscar("campo-titulo").focus());
  frase.addEventListener("click", () => buscar("campo-frase").focus());

  textos.append(crear("p", "portada-anio", ANIO), titulo, frase);
  hoja.append(crearZonaFotos(1), textos, crear("div", "stickers"));
  return hoja;
}

function crearMes(mes) {
  const { primerDia, totalDias } = datosDelMes(mes);
  const hoja = crear("section", "hoja mes");

  const encabezado = crear("div", "mes-encabezado");
  encabezado.append(
    crear("h2", "mes-nombre", MESES[mes]),
    crear("p", "mes-anio", ANIO),
  );

  const semana = crear("div", "semana");
  DIAS_SEMANA.forEach((nombre, i) => {
    semana.append(crear("span", i === 0 ? "domingo" : "", nombre));
  });

  const cuadricula = crear("div", "cuadricula");
  for (let dia = 1; dia <= totalDias; dia++) {
    const columna = (primerDia + dia - 1) % 7;
    const clave = claveFecha(mes, dia);

    const casilla = crear("button", columna === 0 ? "dia domingo" : "dia");
    casilla.type = "button";
    casilla.dataset.fecha = clave;
    casilla.addEventListener("click", () => abrirDia(clave));

    const arriba = crear("span", "dia-arriba");
    arriba.append(crear("span", "dia-numero", dia), crear("span", "dia-icono"));
    casilla.append(arriba, crear("span", "dia-texto"));

    // Solo el día 1 necesita posición; los demás lo siguen en orden.
    if (dia === 1) casilla.style.gridColumnStart = columna + 1;
    cuadricula.append(casilla);
  }

  hoja.append(crearZonaFotos(MAXIMO_FOTOS), encabezado, semana, cuadricula, crear("div", "stickers"));
  return hoja;
}

/* =========================================================
   6. DIBUJAR: pasar lo que hay en "estado" a las hojas
   ========================================================= */
function dibujarTodo() {
  dibujarApariencia();
  dibujarPortada();
  estado.fotos.forEach((_, numero) => dibujarFotos(numero));
  estado.stickers.forEach((_, numero) => dibujarStickers(numero));
  dibujarMisStickers();
  document.querySelectorAll(".dia").forEach((casilla) => dibujarFecha(casilla.dataset.fecha));
  actualizarPanel();
}

function dibujarApariencia() {
  document.documentElement.dataset.tema = estado.tema;
  buscar("hojas").dataset.letra = estado.letra;
  marcarOpcion("lista-temas", "tema");
  marcarOpcion("lista-letras", "letra");
  ajustarTodosLosTextos();
}

function marcarOpcion(lista, tipo) {
  [...buscar(lista).children].forEach((boton) => {
    boton.setAttribute("aria-pressed", boton.dataset[tipo] === estado[tipo]);
  });
}

function dibujarPortada() {
  const textos = document.querySelector(".portada-textos");

  // Si el texto está vacío, muestra una invitación que no se imprime.
  const escribir = (clase, texto, invitacion) => {
    const elemento = textos.querySelector(clase);
    elemento.textContent = texto.trim() || invitacion;
    elemento.classList.toggle("invitacion", !texto.trim());
  };
  escribir(".portada-titulo", estado.portada.titulo, "Aquí va tu título");
  escribir(".portada-frase", estado.portada.frase, "Y aquí va tu frase");
  ajustarTexto(textos);
}

function dibujarFecha(clave) {
  const casilla = document.querySelector(`[data-fecha="${clave}"]`);
  const { texto = "", icono = "", resalte = "" } = estado.fechas[clave] ?? {};

  casilla.classList.toggle("con-fecha", clave in estado.fechas);
  casilla.classList.toggle("resalte-color", resalte === "color");
  casilla.classList.toggle("resalte-corazon", resalte === "corazon");
  casilla.querySelector(".dia-corazon")?.remove();
  if (resalte === "corazon") casilla.insertAdjacentHTML("afterbegin", DIBUJO_CORAZON);

  const descripcion = [nombreFecha(clave), icono, texto, resalte && "resaltado"];
  casilla.setAttribute("aria-label", descripcion.filter(Boolean).join(", "));
  casilla.querySelector(".dia-icono").textContent = icono;

  const espacioTexto = casilla.querySelector(".dia-texto");
  espacioTexto.textContent = texto;
  if (texto) ajustarTextoDia(espacioTexto);
}

// Aplica el diseño de una hoja y pone sus fotos.
function dibujarFotos(numero) {
  const zona = hojaNumero(numero).querySelector(".fotos");
  zona.dataset.diseno = estado.disenos[numero];

  [...zona.children].forEach((marco, espacio) => {
    const anterior = marco.querySelector("img");
    if (anterior) {
      URL.revokeObjectURL(anterior.src); // libera memoria
      anterior.remove();
    }

    const foto = estado.fotos[numero][espacio];
    marco.classList.toggle("vacia", !foto);
    marco.querySelector(".invitacion").hidden = Boolean(foto);
    if (!foto || espacio >= fotosVisibles(numero)) return;

    const imagen = crear("img");
    imagen.alt = "";
    // Dirección temporal dentro de tu navegador: la foto no se sube.
    imagen.src = URL.createObjectURL(new Blob([foto.archivo], { type: "image/jpeg" }));
    marco.append(imagen);
    acomodarFoto(numero, espacio);
  });
}

// Tamaño de la foto respecto al marco (1 = mide lo mismo que el marco).
// Ancho y alto crecen juntos, por eso la foto nunca se deforma.
function medidasFoto(numero, espacio) {
  const foto = estado.fotos[numero][espacio];
  const marco = marcoFoto(numero, espacio);
  // Mayor que 1: la foto es más alargada que el marco.
  const proporcion = (foto.ancho / foto.alto) / (marco.clientWidth / marco.clientHeight);
  // Con este zoom se ve la foto completa.
  const zoomMinimo = Math.min(proporcion, 1 / proporcion);
  // Cada diseño tiene su mínimo. El zoom guardado no se cambia, para que
  // la foto quede igual si regresas al diseño anterior.
  const zoom = Math.max(foto.zoom, zoomMinimo);
  return {
    ancho: Math.max(proporcion, 1) * zoom,
    alto: Math.max(1 / proporcion, 1) * zoom,
    zoom,
    zoomMinimo,
  };
}

function acomodarFoto(numero, espacio) {
  const { x, y } = estado.fotos[numero][espacio];
  const { ancho, alto } = medidasFoto(numero, espacio);
  const { style } = marcoFoto(numero, espacio).querySelector("img");

  // Si la foto sobra del marco, se recorre lo que sobra; si es más
  // pequeña, se recorre el hueco. Nunca se sale de más.
  const lugar = (medida, posicion) =>
    `${(1 - medida) * (medida > 1 ? 1 - posicion : posicion) * 100}%`;

  style.width = `${ancho * 100}%`;
  style.height = `${alto * 100}%`;
  style.left = lugar(ancho, x);
  style.top = lugar(alto, y);
}

/* =========================================================
   7. FOTOS
   ========================================================= */
const elegirFoto = () => buscar("campo-foto").click();

// Abre una imagen y la copia en un lienzo, reducida si es muy grande.
async function abrirReducida(archivo, maximo, fondo) {
  const direccion = URL.createObjectURL(archivo);
  try {
    const imagen = new Image();
    imagen.src = direccion;
    await imagen.decode(); // falla si el navegador no puede abrirla

    const { naturalWidth, naturalHeight } = imagen;
    if (!naturalWidth || !naturalHeight) throw new Error("Imagen sin tamaño");
    const reduccion = Math.min(1, maximo / Math.max(naturalWidth, naturalHeight));
    const lienzo = crear("canvas");
    lienzo.width = Math.max(1, Math.round(naturalWidth * reduccion));
    lienzo.height = Math.max(1, Math.round(naturalHeight * reduccion));

    const pincel = lienzo.getContext("2d");
    if (fondo) {
      pincel.fillStyle = fondo;
      pincel.fillRect(0, 0, lienzo.width, lienzo.height);
    }
    pincel.imageSmoothingQuality = "high";
    pincel.drawImage(imagen, 0, 0, lienzo.width, lienzo.height);
    return lienzo;
  } finally {
    URL.revokeObjectURL(direccion);
  }
}

async function lienzoAArchivo(lienzo, tipo, calidad) {
  const archivo = await new Promise((listo) => lienzo.toBlob(listo, tipo, calidad));
  if (!archivo) throw new Error("No se pudo crear la copia");
  return archivo;
}

// Crea una copia JPG de máximo 2400 píxeles por lado. Las fotos llevan
// fondo blanco, porque JPG no tiene transparencia.
async function prepararFoto(archivo) {
  const lienzo = await abrirReducida(archivo, FOTO_MAXIMO, "#fff");
  const copia = await lienzoAArchivo(lienzo, "image/jpeg", 0.92);
  return {
    // Se guardan los bytes sueltos porque Safari, en modo privado, no
    // puede guardar archivos completos.
    archivo: await copia.arrayBuffer(),
    ancho: lienzo.width,
    alto: lienzo.height,
    zoom: 1,
    x: 0.5,
    y: 0.5,
  };
}

function mensajeFotoFallida(archivo) {
  if (/\.hei[cf]$/i.test(archivo.name) || /hei[cf]/i.test(archivo.type)) {
    return `Este navegador no puede abrir «${archivo.name}» porque es HEIC, el formato de iPhone. ` +
      "Guárdala como JPG, por ejemplo con la app Fotos de tu computadora, y elige esa copia.";
  }
  return `No se pudo abrir «${archivo.name}». Puede estar dañada o no ser una imagen. ` +
    "Prueba con una foto JPG o PNG.";
}

async function recibirFoto() {
  const campo = buscar("campo-foto");
  const [archivo] = campo.files;
  if (!archivo) return;

  // Recuerda el lugar, por si cambias de mes mientras se prepara.
  const numero = hojaActiva;
  const espacio = espacioActivo;
  const boton = buscar("btn-foto");
  boton.disabled = campo.disabled = true;
  boton.textContent = "Abriendo…";
  buscar("aviso-foto").textContent = "";

  try {
    estado.fotos[numero][espacio] = await prepararFoto(archivo);
    dibujarFotos(numero);
    programarGuardado();
  } catch {
    // Si ya había una foto, se queda como estaba.
    buscar("aviso-foto").textContent = mensajeFotoFallida(archivo);
  }

  campo.value = ""; // permite volver a elegir el mismo archivo
  boton.disabled = campo.disabled = false;
  actualizarPanel();
}

function quitarFoto() {
  buscar("dialogo-quitar").close();
  estado.fotos[hojaActiva][espacioActivo] = null;
  dibujarFotos(hojaActiva);
  programarGuardado();
  actualizarPanel();
  buscar("btn-foto").focus();
}

function moverFoto() {
  const foto = fotoActiva();
  foto.zoom = Number(buscar("control-zoom").value);
  foto.x = Number(buscar("control-x").value);
  foto.y = Number(buscar("control-y").value);
  acomodarFoto(hojaActiva, espacioActivo);
  programarGuardado();
  actualizarControlesFoto();
}

function arrastrarFoto(evento, espacio) {
  const foto = estado.fotos[hojaActiva][espacio];
  const marco = evento.currentTarget;
  if (!foto) return;
  // Con el dedo hay que tocar antes la foto; si no, se desliza la página.
  if (usandoDedo && !marco.classList.contains("moviendo")) return;

  elegirEspacio(espacio);
  const { ancho, alto } = medidasFoto(hojaActiva, espacio);
  const inicio = { x: foto.x, y: foto.y };
  const limitar = (valor) => Math.min(Math.max(valor, 0), 1);
  // Convierte pulgadas arrastradas en posición de 0 a 1. Si la foto mide
  // lo mismo que el marco, en esa dirección no hay hacia dónde moverla.
  const mover = (posicion, pulgadas, pixelesMarco, medida) => {
    const libre = Math.abs(medida - 1);
    return libre < 0.005 ? posicion : limitar(posicion + pulgadas * 96 / pixelesMarco / libre);
  };

  arrastrar(evento, (punto, origen) => {
    foto.x = mover(inicio.x, punto.x - origen.x, marco.clientWidth, ancho);
    foto.y = mover(inicio.y, punto.y - origen.y, marco.clientHeight, alto);
    acomodarFoto(hojaActiva, espacio);
    actualizarControlesFoto();
  });
}

function dejarDeMoverFoto() {
  document.querySelector(".foto.moviendo")?.classList.remove("moviendo");
}

// --- Diseño de la página ---
function elegirEspacio(espacio) {
  espacioActivo = espacio;
  buscar("aviso-foto").textContent = "";
  actualizarPanel();
}

function elegirDiseno(diseno) {
  estado.disenos[hojaActiva] = diseno;
  dibujarFotos(hojaActiva);
  programarGuardado();
  elegirEspacio(Math.min(espacioActivo, fotosVisibles(hojaActiva) - 1));
}

function crearListaDisenos() {
  Object.entries(DISENOS).forEach(([clave, { nombre, dibujo }]) => {
    const boton = crear("button", "", nombre);
    boton.type = "button";
    boton.dataset.opcion = clave;
    boton.insertAdjacentHTML("afterbegin", `<svg viewBox="0 0 76 42" aria-hidden="true">${dibujo}</svg>`);
    boton.addEventListener("click", () => elegirDiseno(clave));
    buscar("lista-disenos").append(boton);
  });
}

function crearListaEspacios() {
  for (let espacio = 0; espacio < MAXIMO_FOTOS; espacio++) {
    const boton = crear("button", "", `Foto ${espacio + 1}`);
    boton.type = "button";
    boton.addEventListener("click", () => elegirEspacio(espacio));
    buscar("lista-espacios").append(boton);
  }
}

/* =========================================================
   8. FECHAS ESPECIALES
   ========================================================= */
function abrirDia(clave) {
  fechaAbierta = clave;
  const { texto = "", icono = "", resalte = "" } = estado.fechas[clave] ?? {};
  buscar("titulo-dia").textContent = nombreFecha(clave);
  buscar("dia-texto").value = texto;
  buscar("btn-borrar-dia").hidden = !(clave in estado.fechas);
  ponerIcono(icono);
  ponerResalte(resalte);
  contarLetras();
  buscar("dialogo-dia").showModal();
  buscar("dia-texto").focus();
}

function contarLetras() {
  const { value, maxLength } = buscar("dia-texto");
  buscar("dia-contador").textContent = `${value.length} de ${maxLength} caracteres`;
}

function ponerIcono(icono) {
  buscar("dia-icono").value = icono;
  [...buscar("dia-iconos").children].forEach((boton) => {
    boton.setAttribute("aria-pressed", boton.textContent === icono);
  });
}

function ponerResalte(resalte) {
  resalteElegido = resalte;
  [...buscar("dia-resaltes").children].forEach((boton) => {
    boton.setAttribute("aria-pressed", boton.dataset.resalte === resalte);
  });
}

function crearListaResaltes() {
  Object.entries(RESALTES).forEach(([clave, nombre]) => {
    const boton = crear("button", "", nombre);
    boton.type = "button";
    boton.dataset.resalte = clave;
    boton.addEventListener("click", () => ponerResalte(clave));
    buscar("dia-resaltes").append(boton);
  });
}

// Se queda con el último emoji escrito y descarta letras y números.
function ultimoEmoji(texto) {
  const partes = [...new Intl.Segmenter("es", { granularity: "grapheme" }).segment(texto)];
  return partes
    .map((parte) => parte.segment)
    .filter((simbolo) => /\p{Extended_Pictographic}|\p{Regional_Indicator}/u.test(simbolo))
    .at(-1) ?? "";
}

function guardarDia(evento) {
  evento.preventDefault();
  const texto = buscar("dia-texto").value.trim().replace(/\s+/g, " ");
  const icono = ultimoEmoji(buscar("dia-icono").value);

  const resalte = resalteElegido;

  // Sin nada de esto, el día vuelve a quedar en blanco.
  if (texto || icono || resalte) estado.fechas[fechaAbierta] = { texto, icono, resalte };
  else delete estado.fechas[fechaAbierta];
  cerrarDia();
}

function borrarDia() {
  delete estado.fechas[fechaAbierta];
  cerrarDia();
}

function cerrarDia() {
  dibujarFecha(fechaAbierta);
  programarGuardado();
  buscar("dialogo-dia").close();
}

function crearListaIconos() {
  ICONOS.forEach((icono) => {
    const boton = crear("button", "", icono);
    boton.type = "button";
    // Pulsar el que ya está elegido lo quita.
    boton.addEventListener("click", () => {
      ponerIcono(buscar("dia-icono").value === icono ? "" : icono);
    });
    buscar("dia-iconos").append(boton);
  });
}

/* =========================================================
   9. ARRASTRAR Y STICKERS
   ========================================================= */
let usandoDedo = false;   // false: se usa el mouse
let huboArrastre = false; // para no tomar el final de un arrastre como clic

// Lugar del puntero en la hoja, en pulgadas.
function puntoEnHoja({ clientX, clientY }) {
  const hoja = hojaNumero(hojaActiva).getBoundingClientRect();
  return {
    x: (clientX - hoja.left) / hoja.width * 8.5,
    y: (clientY - hoja.top) / hoja.height * 11,
  };
}

// Sigue el puntero hasta que lo sueltas y avisa de cada movimiento.
function arrastrar(evento, alMover) {
  if (evento.button !== 0) return;
  const elemento = evento.currentTarget;
  const { pointerId } = evento;
  const origen = puntoEnHoja(evento);
  elemento.setPointerCapture(pointerId);

  const mover = (movimiento) => {
    if (movimiento.pointerId !== pointerId) return;
    // Ignora el temblor de un clic normal.
    const { clientX, clientY } = movimiento;
    if (!huboArrastre && Math.hypot(clientX - evento.clientX, clientY - evento.clientY) < 4) return;
    huboArrastre = true;
    alMover(puntoEnHoja(movimiento), origen);
    programarGuardado();
  };
  const terminar = (final) => {
    if (final.pointerId !== pointerId) return;
    elemento.removeEventListener("pointermove", mover);
    elemento.removeEventListener("pointerup", terminar);
    elemento.removeEventListener("pointercancel", terminar);
  };
  elemento.addEventListener("pointermove", mover);
  elemento.addEventListener("pointerup", terminar);
  elemento.addEventListener("pointercancel", terminar);
}

const dibujoSticker = ({ dibujo, alto = 100 }) =>
  `<svg viewBox="0 0 100 ${alto}" aria-hidden="true"><g class="contorno">${dibujo}</g>${dibujo}</svg>`;

const capaStickers = (numero) => hojaNumero(numero).querySelector(".stickers");
const datosStickerActivo = () => estado.stickers[hojaActiva][stickerActivo];

const buscarPropio = (tipo) => estado.misStickers.find(({ id }) => id === tipo);

// Ancho y alto del sticker en la hoja, en pulgadas y sin girar.
function medidasSticker(sticker) {
  const propio = buscarPropio(sticker.tipo);
  let ancho = 100;
  let alto = 100;
  if (!propio) {
    alto = STICKERS[sticker.tipo].alto ?? 100;
  } else if (sticker.forma === "original") {
    const borde = sticker.borde ? 2 * BORDE_STICKER * Math.max(propio.ancho, propio.alto) : 0;
    ancho = propio.ancho + borde;
    alto = propio.alto + borde;
  }
  const escala = sticker.tamano / Math.max(ancho, alto);
  return { ancho: ancho * escala, alto: alto * escala };
}

// Mantiene el sticker completo dentro de su zona, también si está girado.
function limitarSticker(sticker) {
  const { minimo, maximo } = TAMANO_STICKER;
  const { izquierda, derecha, arriba, abajo } = ZONA_STICKERS;
  const entre = (valor, desde, hasta) => Math.min(Math.max(valor, desde), hasta);
  sticker.tamano = entre(sticker.tamano, minimo, maximo);

  // Mitad del ancho y del alto que ocupa ya girado.
  const { ancho, alto } = medidasSticker(sticker);
  const giro = sticker.giro * Math.PI / 180;
  const [seno, coseno] = [Math.abs(Math.sin(giro)), Math.abs(Math.cos(giro))];
  const mitadX = (ancho * coseno + alto * seno) / 2;
  const mitadY = (ancho * seno + alto * coseno) / 2;
  sticker.x = entre(sticker.x, izquierda + mitadX, derecha - mitadX);
  sticker.y = entre(sticker.y, arriba + mitadY, abajo - mitadY);
}

function colocarSticker(elemento, sticker) {
  limitarSticker(sticker);
  const { ancho, alto } = medidasSticker(sticker);
  elemento.style.width = `${ancho}in`;
  elemento.style.height = `${alto}in`;
  elemento.style.left = `${sticker.x - ancho / 2}in`;
  elemento.style.top = `${sticker.y - alto / 2}in`;
  elemento.style.transform = `rotate(${sticker.giro}deg)`;
}

function dibujarStickers(numero) {
  capaStickers(numero).replaceChildren(...estado.stickers[numero].map((sticker, i) => {
    const elemento = crear("button", "sticker");
    elemento.type = "button";
    const propio = buscarPropio(sticker.tipo);
    elemento.setAttribute("aria-label", `Sticker: ${propio ? "imagen propia" : STICKERS[sticker.tipo].nombre}`);
    if (propio) elemento.append(imagenPropia(propio, sticker.forma, sticker.borde));
    else elemento.innerHTML = dibujoSticker(STICKERS[sticker.tipo]);
    const asa = crear("span", "sticker-asa");
    elemento.append(asa);
    colocarSticker(elemento, sticker);

    elemento.addEventListener("click", () => elegirSticker(i));
    elemento.addEventListener("pointerdown", (evento) => arrastrarSticker(evento, i));
    elemento.addEventListener("keydown", (evento) => teclaEnSticker(evento));
    asa.addEventListener("pointerdown", (evento) => arrastrarAsa(evento, elemento, sticker));
    return elemento;
  }));
}

function elegirSticker(indice) {
  stickerActivo = indice;
  [...capaStickers(hojaActiva).children].forEach((elemento, i) => {
    elemento.classList.toggle("elegido", i === indice);
  });
  buscar("controles-sticker").hidden = indice < 0;
  if (indice >= 0) actualizarControlesSticker();
}

function actualizarControlesSticker() {
  const { tipo, tamano, giro, forma, borde } = datosStickerActivo();
  buscar("sticker-tamano").value = tamano;
  buscar("sticker-giro").value = giro;

  buscar("opciones-propio").hidden = !buscarPropio(tipo);
  buscar("opciones-propio").querySelectorAll("[data-forma]").forEach((boton) => {
    boton.setAttribute("aria-pressed", boton.dataset.forma === forma);
  });
  buscar("sticker-borde").checked = Boolean(borde);
}

// Se llama después de cambiar los datos del sticker elegido.
function refrescarSticker() {
  colocarSticker(capaStickers(hojaActiva).children[stickerActivo], datosStickerActivo());
  actualizarControlesSticker();
}

function agregarSticker(tipo) {
  const lista = estado.stickers[hojaActiva];
  // Un poco corrido cada vez, para que no caigan uno encima del otro.
  lista.push({
    tipo,
    x: 4.25 + (lista.length % 5 - 2) * 0.6,
    y: 2.6 + (lista.length % 3) * 0.4,
    tamano: TAMANO_STICKER.inicial,
    giro: 0,
    ...(buscarPropio(tipo) && { forma: "original", borde: true }),
  });
  dibujarStickers(hojaActiva);
  elegirSticker(lista.length - 1);
  programarGuardado();
  // En celular la lista queda lejos de la hoja: sube para verlo.
  if (PANTALLA_CHICA.matches) buscar("escenario").scrollIntoView({ block: "start" });
}

function borrarSticker() {
  estado.stickers[hojaActiva].splice(stickerActivo, 1);
  dibujarStickers(hojaActiva);
  elegirSticker(-1);
  programarGuardado();
}

function arrastrarSticker(evento, indice) {
  // Con el dedo hay que elegirlo antes; si no, se desliza la página.
  if (usandoDedo && indice !== stickerActivo) return;
  elegirSticker(indice);
  const sticker = datosStickerActivo();
  const inicio = { x: sticker.x, y: sticker.y };
  arrastrar(evento, (punto, origen) => {
    sticker.x = inicio.x + punto.x - origen.x;
    sticker.y = inicio.y + punto.y - origen.y;
    refrescarSticker();
  });
}

// El círculo gira el sticker y cambia su tamaño al mismo tiempo.
function arrastrarAsa(evento, elemento, sticker) {
  evento.stopPropagation(); // que no se mueva también el sticker
  const { tamano, giro } = sticker;
  const desdeCentro = ({ x, y }) => ({
    distancia: Math.hypot(x - sticker.x, y - sticker.y),
    angulo: Math.atan2(y - sticker.y, x - sticker.x) * 180 / Math.PI,
  });
  const inicio = desdeCentro(puntoEnHoja(evento));
  arrastrar(evento, (punto) => {
    const { distancia, angulo } = desdeCentro(punto);
    sticker.tamano = tamano * distancia / inicio.distancia;
    // Deja el giro siempre entre -180 y 180.
    sticker.giro = ((giro + angulo - inicio.angulo + 540) % 360 + 360) % 360 - 180;
    refrescarSticker();
  });
}

function teclaEnSticker(evento) {
  const paso = { ArrowLeft: [-0.1, 0], ArrowRight: [0.1, 0], ArrowUp: [0, -0.1], ArrowDown: [0, 0.1] }[evento.key];
  if (stickerActivo < 0) return;
  if (evento.key === "Delete") {
    borrarSticker();
  } else if (paso) {
    evento.preventDefault(); // que no se deslice la página
    datosStickerActivo().x += paso[0];
    datosStickerActivo().y += paso[1];
    refrescarSticker();
    programarGuardado();
  }
}

function crearListaStickers() {
  Object.entries(STICKERS).forEach(([tipo, sticker]) => {
    const boton = crear("button");
    boton.type = "button";
    boton.setAttribute("aria-label", `Agregar ${sticker.nombre.toLowerCase()}`);
    boton.innerHTML = dibujoSticker(sticker);
    boton.addEventListener("click", () => agregarSticker(tipo));
    buscar("lista-stickers").append(boton);
  });
}

// --- Mis stickers: imágenes que subes ---
let stickerPorBorrar = "";

// Imágenes ya preparadas con su forma y su borde. Se crean una vez y se
// comparten entre todas las hojas, para gastar menos memoria.
const variantes = new Map();

function imagenPropia(propio, forma, borde) {
  const clave = `${propio.id}|${forma}|${Boolean(borde)}`;
  if (!variantes.has(clave)) variantes.set(clave, crearVariante(propio, forma, borde));
  const imagen = crear("img");
  imagen.alt = "";
  variantes.get(clave).then((direccion) => { imagen.src = direccion; }, () => {});
  return imagen;
}

// El borde y el círculo se dibujan en la propia imagen, y no con efectos
// de CSS, para que en el PDF salgan nítidos e iguales a la pantalla.
async function crearVariante({ archivo, ancho, alto }, forma, borde) {
  const original = new Blob([archivo], { type: "image/png" });
  if (forma === "original" && !borde) return URL.createObjectURL(original);

  const imagen = await abrirReducida(original, STICKER_MAXIMO);
  const lienzo = crear("canvas");
  const pincel = lienzo.getContext("2d");

  if (forma === "circulo") {
    // Se usa el cuadrado del centro de la imagen.
    const lado = Math.min(ancho, alto);
    const orilla = borde ? BORDE_STICKER * lado : 0;
    lienzo.width = lienzo.height = Math.round(lado + 2 * orilla);
    const centro = lienzo.width / 2;
    if (borde) {
      pincel.fillStyle = "#fff";
      pincel.arc(centro, centro, centro, 0, 2 * Math.PI);
      pincel.fill();
      pincel.beginPath();
    }
    pincel.arc(centro, centro, centro - orilla, 0, 2 * Math.PI);
    pincel.clip();
    pincel.drawImage(imagen, centro - ancho / 2, centro - alto / 2);
  } else {
    const orilla = BORDE_STICKER * Math.max(ancho, alto);
    lienzo.width = Math.round(ancho + 2 * orilla);
    lienzo.height = Math.round(alto + 2 * orilla);

    // Silueta blanca de la imagen, repetida alrededor: así el borde
    // sigue el contorno aunque el fondo sea transparente.
    const silueta = crear("canvas");
    silueta.width = ancho;
    silueta.height = alto;
    const pincelSilueta = silueta.getContext("2d");
    pincelSilueta.drawImage(imagen, 0, 0);
    pincelSilueta.globalCompositeOperation = "source-in";
    pincelSilueta.fillStyle = "#fff";
    pincelSilueta.fillRect(0, 0, ancho, alto);
    const vueltas = 48;
    for (let i = 0; i < vueltas; i++) {
      const angulo = i / vueltas * 2 * Math.PI;
      pincel.drawImage(silueta, orilla + orilla * Math.cos(angulo), orilla + orilla * Math.sin(angulo));
    }
    pincel.drawImage(silueta, orilla, orilla);
    pincel.drawImage(imagen, orilla, orilla);
  }
  return URL.createObjectURL(await lienzoAArchivo(lienzo, "image/png"));
}

function dibujarMisStickers() {
  buscar("mis-stickers").replaceChildren(...estado.misStickers.map((propio, i) => {
    const caja = crear("div", "mi-sticker");
    const poner = crear("button", "poner-sticker");
    poner.type = "button";
    poner.setAttribute("aria-label", `Agregar mi sticker ${i + 1}`);
    poner.append(imagenPropia(propio, "original", false));
    poner.addEventListener("click", () => agregarSticker(propio.id));

    const quitar = crear("button", "quitar-sticker", "×");
    quitar.type = "button";
    quitar.setAttribute("aria-label", `Borrar mi sticker ${i + 1}`);
    quitar.addEventListener("click", () => preguntarBorrarPropio(propio.id));
    caja.append(poner, quitar);
    return caja;
  }));
}

async function recibirStickers() {
  const campo = buscar("campo-sticker");
  const boton = buscar("btn-subir-sticker");
  const archivos = [...campo.files];
  if (!archivos.length) return;
  boton.disabled = campo.disabled = true;
  boton.textContent = "Abriendo…";
  buscar("aviso-sticker").textContent = "";

  // De una en una, para no llenar la memoria.
  const fallas = [];
  for (const archivo of archivos) {
    try {
      const lienzo = await abrirReducida(archivo, STICKER_MAXIMO);
      const copia = await lienzoAArchivo(lienzo, "image/png");
      estado.misStickers.push({
        id: `propio-${Date.now()}-${estado.misStickers.length}`,
        archivo: await copia.arrayBuffer(),
        ancho: lienzo.width,
        alto: lienzo.height,
      });
      dibujarMisStickers();
      programarGuardado();
    } catch {
      fallas.push(mensajeFotoFallida(archivo));
    }
  }

  buscar("aviso-sticker").textContent = fallas.join(" ");
  campo.value = "";
  boton.disabled = campo.disabled = false;
  boton.textContent = "Subir imágenes";
}

function preguntarBorrarPropio(id) {
  stickerPorBorrar = id;
  const hojas = NOMBRES_HOJAS.filter((_, numero) =>
    estado.stickers[numero].some(({ tipo }) => tipo === id));
  buscar("texto-borrar-sticker").textContent = hojas.length
    ? `También se quitará de donde lo usaste: ${hojas.join(", ")}. No se puede deshacer.`
    : "No lo usaste en ninguna hoja. No se puede deshacer.";
  buscar("dialogo-sticker").showModal();
}

function borrarPropio() {
  const id = stickerPorBorrar;
  buscar("dialogo-sticker").close();
  estado.misStickers = estado.misStickers.filter((propio) => propio.id !== id);
  estado.stickers = estado.stickers.map((lista) => lista.filter(({ tipo }) => tipo !== id));

  elegirSticker(-1);
  estado.stickers.forEach((_, numero) => dibujarStickers(numero));
  dibujarMisStickers();
  programarGuardado();

  // Libera la memoria de sus imágenes ya preparadas.
  [...variantes.keys()].filter((clave) => clave.startsWith(`${id}|`)).forEach((clave) => {
    variantes.get(clave).then(URL.revokeObjectURL, () => {});
    variantes.delete(clave);
  });
}

// Cambia la forma o el borde del sticker elegido.
function cambiarPropio(cambio) {
  Object.assign(datosStickerActivo(), cambio);
  dibujarStickers(hojaActiva);
  elegirSticker(stickerActivo);
  programarGuardado();
}

/* =========================================================
   10. COLORES Y LETRAS
   ========================================================= */
function crearOpciones(lista, tipo, opciones) {
  Object.entries(opciones).forEach(([clave, nombre]) => {
    const boton = crear("button", "", nombre);
    boton.type = "button";
    boton.dataset[tipo] = clave;
    boton.addEventListener("click", () => {
      estado[tipo] = clave;
      dibujarApariencia();
      programarGuardado();
    });
    buscar(lista).append(boton);
  });
}

/* =========================================================
   11. AUTOGUARDADO en IndexedDB, un almacén dentro de tu navegador
   ========================================================= */
const ESPERA_GUARDADO = 500; // milisegundos sin cambios antes de guardar

let base = null;         // el almacén ya abierto
let relojGuardado = 0;   // cuenta regresiva para guardar
let fotosGuardadas = []; // para no volver a escribir fotos que no cambiaron
let propiosGuardados = []; // lo mismo, con los id de Mis stickers

function abrirBase() {
  return new Promise((listo, fallo) => {
    const pedido = indexedDB.open("calendario-2027", 1);
    pedido.onupgradeneeded = () => pedido.result.createObjectStore("calendario");
    pedido.onsuccess = () => listo(pedido.result);
    pedido.onerror = () => fallo(pedido.error);
  });
}

// Nombre de cada foto en el almacén: "foto-5" es la primera de mayo y
// "foto-5-1" la segunda.
const CLAVES_FOTOS = NOMBRES_HOJAS.flatMap((_, numero) =>
  Array.from({ length: MAXIMO_FOTOS }, (_, espacio) =>
    (espacio ? `foto-${numero}-${espacio}` : `foto-${numero}`)));

const archivosDeFotos = () => estado.fotos.flat().map((foto) => foto?.archivo ?? null);

async function leerGuardado() {
  const leer = (clave) => new Promise((listo, fallo) => {
    const pedido = base.transaction("calendario").objectStore("calendario").get(clave);
    pedido.onsuccess = () => listo(pedido.result);
    pedido.onerror = () => fallo(pedido.error);
  });

  const [datos, ...archivos] = await Promise.all([
    leer("datos"),
    ...CLAVES_FOTOS.map(leer),
  ]);
  if (!datos) return; // primera visita: todo en blanco

  // Las primeras versiones guardaban un archivo (Blob) y no sus bytes.
  const fotos = await Promise.all(
    archivos.map((archivo) => (archivo instanceof Blob ? archivo.arrayBuffer() : archivo)),
  );

  // Vuelve a unir cada foto con su zoom y su posición.
  Object.assign(estado, datos);
  estado.fotos = datos.fotos.map((guardadas, numero) => {
    // Antes de los diseños había una sola foto por hoja, sin lista.
    const lista = Array.isArray(guardadas) ? guardadas : [guardadas];
    return Array.from({ length: MAXIMO_FOTOS }, (_, espacio) => {
      const archivo = fotos[numero * MAXIMO_FOTOS + espacio];
      return lista[espacio] && archivo ? { ...lista[espacio], archivo } : null;
    });
  });
  fotosGuardadas = archivosDeFotos();

  const propios = await Promise.all(estado.misStickers.map(async (propio) =>
    ({ ...propio, archivo: await leer(propio.id) })));
  estado.misStickers = propios.filter(({ archivo }) => archivo);
  propiosGuardados = estado.misStickers.map(({ id }) => id);
  // Si faltara alguna imagen, se quitan los stickers que la usaban.
  estado.stickers = estado.stickers.map((lista) =>
    lista.filter(({ tipo }) => tipo in STICKERS || buscarPropio(tipo)));
}

// Se llama después de cada cambio. Espera un momento para no guardar
// con cada letra que escribes.
function programarGuardado() {
  if (!base) return; // no se pudo abrir; el aviso ya está a la vista
  buscar("estado-guardado").textContent = "Guardando…";
  clearTimeout(relojGuardado);
  relojGuardado = setTimeout(() => guardar(), ESPERA_GUARDADO);
}

async function guardar(cerrando = false) {
  clearTimeout(relojGuardado);
  relojGuardado = 0;

  // Las fotos pesan mucho: se guardan aparte de todo lo demás.
  const archivos = archivosDeFotos();
  const propios = estado.misStickers;
  const idPropios = propios.map(({ id }) => id);
  const datos = {
    ...estado,
    misStickers: propios.map((propio) => ({ ...propio, archivo: null })),
    fotos: estado.fotos.map((lista) => lista.map((foto) => foto && { ...foto, archivo: null })),
  };

  try {
    await new Promise((listo, fallo) => {
      // Se guarda todo o nada: nunca queda a medias.
      const operacion = base.transaction("calendario", "readwrite");
      operacion.oncomplete = listo;
      operacion.onabort = () => fallo(operacion.error);
      operacion.onerror = (evento) => fallo(evento.target.error);

      const almacen = operacion.objectStore("calendario");
      almacen.put(datos, "datos");
      archivos.forEach((archivo, i) => {
        if (archivo === (fotosGuardadas[i] ?? null)) return;
        if (archivo) almacen.put(archivo, CLAVES_FOTOS[i]);
        else almacen.delete(CLAVES_FOTOS[i]);
      });
      propios.forEach(({ id, archivo }) => {
        if (!propiosGuardados.includes(id)) almacen.put(archivo, id);
      });
      propiosGuardados.forEach((id) => {
        if (!idPropios.includes(id)) almacen.delete(id);
      });
      // Al cerrar la página no hay tiempo de esperar: termina ya.
      if (cerrando) operacion.commit?.();
    });
    fotosGuardadas = archivos;
    propiosGuardados = idPropios;
    buscar("aviso-guardado").textContent = "";
    // Si hubo otro cambio mientras guardaba, aún falta guardar ese.
    if (!relojGuardado) buscar("estado-guardado").textContent = "Guardado";
  } catch (error) {
    buscar("estado-guardado").textContent = "";
    buscar("aviso-guardado").textContent = error?.name === "QuotaExceededError"
      ? "No se pudo guardar: ya no hay espacio en este equipo. Libera espacio y haz otro cambio, o descarga un respaldo antes de cerrar la página."
      : "No se pudieron guardar tus últimos cambios. Haz otro cambio para reintentar, o descarga un respaldo antes de cerrar la página.";
  }
}

// Si cierras o cambias de pestaña con algo pendiente, lo guarda ya.
function guardarPendiente() {
  if (relojGuardado) guardar(true);
}

/* =========================================================
   12. RESPALDO: un solo archivo con todo, fotos incluidas
   =========================================================
   El archivo lleva, en este orden: la marca, el largo de los datos,
   los datos en JSON y los bytes de cada imagen, uno tras otro. */
const MARCA_RESPALDO = "calendario-2027 respaldo 1\n";
let respaldoPendiente = null; // el que espera tu confirmación

function descargarRespaldo() {
  const imagenes = [];
  // Quita los bytes de los datos y apunta cuánto mide cada imagen.
  const separar = (cosa) => {
    if (!cosa) return null;
    imagenes.push(cosa.archivo);
    return { ...cosa, archivo: cosa.archivo.byteLength };
  };
  const datos = new TextEncoder().encode(JSON.stringify({
    ...estado,
    fotos: estado.fotos.map((lista) => lista.map(separar)),
    misStickers: estado.misStickers.map(separar),
  }));
  const largo = String(datos.length).padStart(10, "0");

  const enlace = crear("a");
  enlace.href = URL.createObjectURL(
    new Blob([MARCA_RESPALDO, largo, datos, ...imagenes], { type: "application/octet-stream" }),
  );
  const hoy = new Date();
  const fecha = [hoy.getFullYear(), hoy.getMonth() + 1, hoy.getDate()]
    .map((parte) => String(parte).padStart(2, "0")).join("-");
  enlace.download = `respaldo-${fecha}.calendario`;
  enlace.click();
  setTimeout(() => URL.revokeObjectURL(enlace.href), 60000);
}

// Primero revisa el archivo completo. Si algo falla, no toca tu calendario.
async function abrirRespaldo() {
  const campo = buscar("campo-respaldo");
  const boton = buscar("btn-cargar");
  const [archivo] = campo.files;
  if (!archivo) return;
  boton.disabled = true;
  boton.textContent = "Abriendo…";
  buscar("aviso-respaldo").textContent = "";

  try {
    respaldoPendiente = await leerRespaldo(archivo);
    if (estaEnBlanco()) {
      aplicarRespaldo();
    } else {
      buscar("resumen-respaldo").textContent =
        `Ahora tienes ${contar(estado)}. El respaldo tiene ${contar(respaldoPendiente)}.`;
      buscar("dialogo-respaldo").showModal();
    }
  } catch {
    buscar("aviso-respaldo").textContent =
      `«${archivo.name}» no es un respaldo de este calendario o está dañado. Tu calendario no cambió.`;
  }
  campo.value = "";
  boton.disabled = false;
  boton.textContent = "Abrir respaldo";
}

// Revisa cada valor, para que un archivo alterado no descomponga nada.
async function leerRespaldo(archivo) {
  let lugar = 0;
  const siguiente = async (largo) => {
    if (!Number.isInteger(largo) || largo < 0 || lugar + largo > archivo.size) {
      throw new Error("Archivo incompleto");
    }
    return archivo.slice(lugar, lugar += largo).arrayBuffer();
  };
  const siguienteTexto = async (largo) => new TextDecoder().decode(await siguiente(largo));
  if (await siguienteTexto(MARCA_RESPALDO.length) !== MARCA_RESPALDO) throw new Error("No es un respaldo");
  const datos = JSON.parse(await siguienteTexto(Number(await siguienteTexto(10))));

  // Lee una imagen y comprueba que se pueda abrir. El ancho y el alto
  // salen de la propia imagen, no de lo que diga el archivo.
  const imagen = async (largo, type, maximo) => {
    const bytes = await siguiente(largo);
    const direccion = URL.createObjectURL(new Blob([bytes], { type }));
    try {
      const prueba = new Image();
      prueba.src = direccion;
      await prueba.decode();
      const { naturalWidth: ancho, naturalHeight: alto } = prueba;
      if (!ancho || !alto || Math.max(ancho, alto) > maximo) throw new Error("Imagen no válida");
      return { archivo: bytes, ancho, alto };
    } finally {
      URL.revokeObjectURL(direccion);
    }
  };
  const texto = (valor, maximo) => (typeof valor === "string" ? valor.slice(0, maximo) : "");
  const opcion = (valor, lista, inicial) => (Object.hasOwn(lista, valor) ? valor : inicial);
  const numero = (valor, minimo, maximo, inicial) =>
    (Number.isFinite(valor) ? Math.min(Math.max(valor, minimo), maximo) : inicial);

  // Las imágenes van una por una y en el mismo orden en que se guardaron.
  const fotos = [];
  for (const numeroHoja of NOMBRES_HOJAS.keys()) {
    fotos.push([]);
    for (let espacio = 0; espacio < MAXIMO_FOTOS; espacio++) {
      const foto = datos.fotos[numeroHoja][espacio];
      fotos[numeroHoja].push(foto && {
        ...await imagen(foto.archivo, "image/jpeg", FOTO_MAXIMO),
        zoom: numero(foto.zoom, 0, 3, 1),
        x: numero(foto.x, 0, 1, 0.5),
        y: numero(foto.y, 0, 1, 0.5),
      });
    }
  }
  const misStickers = [];
  for (const { id, archivo: largo } of datos.misStickers) {
    if (!/^propio-\d+-\d+$/.test(id)) throw new Error("Sticker no válido");
    misStickers.push({ id, ...await imagen(largo, "image/png", STICKER_MAXIMO) });
  }

  const stickers = NOMBRES_HOJAS.map((_, i) => datos.stickers[i].flatMap((sticker) => {
    const { tipo, forma, borde } = sticker;
    const esPropio = misStickers.some(({ id }) => id === tipo);
    if (!esPropio && !Object.hasOwn(STICKERS, tipo)) return [];
    return {
      tipo,
      x: numero(sticker.x, 0, 8.5, 4.25),
      y: numero(sticker.y, 0, 11, 5.5),
      tamano: numero(sticker.tamano, TAMANO_STICKER.minimo, TAMANO_STICKER.maximo, TAMANO_STICKER.inicial),
      giro: numero(sticker.giro, -180, 180, 0),
      ...(esPropio && { forma: forma === "circulo" ? forma : "original", borde: Boolean(borde) }),
    };
  }));

  const fechas = {};
  document.querySelectorAll(".dia").forEach(({ dataset: { fecha } }) => {
    const guardada = datos.fechas[fecha];
    if (!guardada) return;
    const limpia = {
      texto: texto(guardada.texto, buscar("dia-texto").maxLength),
      icono: ultimoEmoji(texto(guardada.icono, 50)),
      resalte: opcion(guardada.resalte, RESALTES, ""),
    };
    if (limpia.texto || limpia.icono || limpia.resalte) fechas[fecha] = limpia;
  });

  return {
    tema: opcion(datos.tema, TEMAS, "frambuesa"),
    letra: opcion(datos.letra, LETRAS, "elegante"),
    portada: {
      titulo: texto(datos.portada.titulo, buscar("campo-titulo").maxLength),
      frase: texto(datos.portada.frase, buscar("campo-frase").maxLength),
    },
    disenos: NOMBRES_HOJAS.map((_, i) => (i ? opcion(datos.disenos[i], DISENOS, "una") : "una")),
    fotos,
    misStickers,
    stickers,
    fechas,
  };
}

function contar({ fotos, fechas, stickers }) {
  const cantidad = (total, uno, varios) => `${total} ${total === 1 ? uno : varios}`;
  return `${cantidad(fotos.flat().filter(Boolean).length, "foto", "fotos")}, ` +
    `${cantidad(Object.keys(fechas).length, "fecha especial", "fechas especiales")} y ` +
    cantidad(stickers.flat().length, "sticker", "stickers");
}

function estaEnBlanco() {
  const { portada, fotos, fechas, stickers, misStickers } = estado;
  return !portada.titulo && !portada.frase && !fotos.flat().some(Boolean) &&
    !Object.keys(fechas).length && !stickers.flat().length && !misStickers.length;
}

function aplicarRespaldo() {
  buscar("dialogo-respaldo").close();
  elegirSticker(-1);
  Object.assign(estado, respaldoPendiente);
  respaldoPendiente = null;
  // Las imágenes ya preparadas eran de los stickers anteriores.
  variantes.forEach((variante) => variante.then(URL.revokeObjectURL, () => {}));
  variantes.clear();
  dibujarTodo();
  programarGuardado();
}

/* =========================================================
   13. PANEL Y VISTA PREVIA
   ========================================================= */
function crearListaHojas() {
  NOMBRES_HOJAS.forEach((nombre, i) => {
    const boton = crear("button", "", nombre);
    boton.type = "button";
    boton.addEventListener("click", () => mostrarHoja(i));
    buscar("lista-hojas").append(boton);
  });
}

// Muestra solo los controles que sirven para la hoja elegida.
function actualizarPanel() {
  const esPortada = hojaActiva === 0;
  const hayFoto = Boolean(fotoActiva());

  buscar("editor-portada").hidden = !esPortada;
  buscar("ayuda-fechas").hidden = esPortada;
  buscar("campo-titulo").value = estado.portada.titulo;
  buscar("campo-frase").value = estado.portada.frase;

  buscar("editor-diseno").hidden = esPortada;
  actualizarDiseno();

  if (!buscar("btn-foto").disabled) {
    buscar("btn-foto").textContent = hayFoto ? "Cambiar foto" : "Elegir foto";
  }
  buscar("btn-quitar-foto").hidden = !hayFoto;
  buscar("controles-foto").hidden = !hayFoto;
  if (hayFoto) actualizarControlesFoto();
  else buscar("aviso-borrosa").textContent = "";
}

function actualizarDiseno() {
  const visibles = fotosVisibles(hojaActiva);

  [...buscar("lista-disenos").children].forEach((boton) => {
    boton.setAttribute("aria-pressed", boton.dataset.opcion === estado.disenos[hojaActiva]);
  });
  [...buscar("lista-espacios").children].forEach((boton, espacio) => {
    boton.hidden = espacio >= visibles;
    boton.setAttribute("aria-pressed", espacio === espacioActivo);
  });
  buscar("lista-espacios").hidden = visibles === 1;
  hojaNumero(hojaActiva).querySelectorAll(".foto").forEach((marco, espacio) => {
    marco.classList.toggle("elegida", espacio === espacioActivo);
  });

  const ocultas = estado.fotos[hojaActiva].slice(visibles).filter(Boolean).length;
  buscar("nota-ocultas").textContent = ocultas
    ? `Este diseño no muestra ${ocultas === 1 ? "1 foto" : `${ocultas} fotos`} de esta hoja. ` +
      "No se borran: vuelven a salir si cambias de diseño."
    : "";
}

function actualizarControlesFoto() {
  const { x, y } = fotoActiva();
  const { ancho, alto, zoom, zoomMinimo } = medidasFoto(hojaActiva, espacioActivo);
  buscar("control-zoom").min = zoomMinimo;
  buscar("control-zoom").value = zoom;
  buscar("control-x").value = x;
  buscar("control-y").value = y;
  // Si la foto mide justo lo que el marco, no hay hacia dónde moverla.
  buscar("control-x").disabled = Math.abs(ancho - 1) < 0.005;
  buscar("control-y").disabled = Math.abs(alto - 1) < 0.005;

  // Puntos de la foto que tocan en cada pulgada de papel (96 px = 1 in).
  const marco = marcoFoto(hojaActiva, espacioActivo);
  const nitidez = fotoActiva().ancho / (marco.clientWidth / 96 * ancho);
  buscar("aviso-borrosa").textContent = nitidez < NITIDEZ_MINIMA
    ? "A este tamaño la foto puede imprimirse borrosa. Baja el zoom o usa una foto más grande."
    : "";
}

function mostrarHoja(numero) {
  hojaActiva = numero;
  espacioActivo = 0;
  dejarDeMoverFoto();
  elegirSticker(-1);

  [...buscar("hojas").children].forEach((hoja, i) => {
    hoja.classList.toggle("activa", i === numero);
  });
  [...buscar("lista-hojas").children].forEach((boton, i) => {
    boton.setAttribute("aria-current", i === numero);
  });

  // En celular la lista es una tira: deja a la vista la hoja elegida.
  const lista = buscar("lista-hojas");
  const elegido = lista.children[numero];
  lista.scrollLeft = elegido.offsetLeft - (lista.clientWidth - elegido.offsetWidth) / 2;

  buscar("hoja-actual").textContent =
    `${NOMBRES_HOJAS[numero]} (${numero + 1} de ${NOMBRES_HOJAS.length})`;
  buscar("btn-anterior").disabled = numero === 0;
  buscar("btn-siguiente").disabled = numero === NOMBRES_HOJAS.length - 1;

  buscar("aviso-foto").textContent = "";
  actualizarPanel();
}

// Reduce la hoja para que quepa completa en la pantalla.
function ajustarEscala() {
  const { clientWidth, clientHeight } = buscar("escenario");
  if (!clientWidth) return;

  let escala = clientWidth / HOJA_ANCHO;
  // En celular se puede deslizar hacia abajo, así que basta con el ancho.
  if (!PANTALLA_CHICA.matches) escala = Math.min(escala, clientHeight / HOJA_ALTO);

  document.documentElement.style.setProperty("--escala", Math.min(escala, 1));
}

/* =========================================================
   14. CREAR EL PDF
   ========================================================= */
// Espera a que estén listas las letras y las fotos. Si algo tarda más
// de 10 segundos (por ejemplo, sin internet), continúa de todos modos.
async function esperarContenido() {
  await Promise.allSettled(variantes.values());
  const fotos = [...document.querySelectorAll(".hoja img")].map((foto) => foto.decode());
  const limite = new Promise((listo) => setTimeout(listo, 10000));
  await Promise.race([Promise.allSettled([document.fonts.ready, ...fotos]), limite]);
}

// Muestra las instrucciones y prepara todo mientras las lees.
async function abrirInstrucciones() {
  const boton = buscar("btn-imprimir");
  boton.disabled = true;
  boton.textContent = "Preparando…";
  buscar("dialogo-pdf").showModal();

  await esperarContenido();
  ajustarTodosLosTextos();

  boton.disabled = false;
  boton.textContent = "Abrir impresión";
}

// Safari puede bloquear la impresión si no ocurre justo al tocar el
// botón. Por eso aquí ya no se espera nada.
function imprimir() {
  buscar("dialogo-pdf").close();
  window.print();
}

/* =========================================================
   15. TIPO DE EQUIPO
   ========================================================= */
function tipoDeEquipo() {
  const { userAgent, maxTouchPoints } = navigator;
  if (/Android/.test(userAgent)) return "android";
  // El iPad se presenta como Mac, pero con pantalla táctil.
  const esIpad = /Macintosh/.test(userAgent) && maxTouchPoints > 1;
  return /iPhone|iPad|iPod/.test(userAgent) || esIpad ? "iphone" : "compu";
}

// WhatsApp, Instagram y otras apps abren los enlaces en un navegador
// propio, donde guardar e imprimir puede fallar.
function estaDentroDeOtraApp(equipo) {
  const { userAgent, standalone } = navigator;
  if (/WhatsApp|Instagram|FBAN|FBAV|FB_IAB/.test(userAgent)) return true;
  if (equipo === "android") return /; wv\)/.test(userAgent);
  return equipo === "iphone" && !standalone && !/Safari\//.test(userAgent);
}

function adaptarTextos() {
  const equipo = tipoDeEquipo();
  document.querySelectorAll("[data-para]").forEach((elemento) => {
    elemento.hidden = !elemento.dataset.para.split(" ").includes(equipo);
  });

  if (equipo !== "compu" && estaDentroDeOtraApp(equipo)) {
    const navegador = equipo === "iphone" ? "Safari" : "Chrome";
    buscar("aviso-navegador").textContent =
      `Abriste el calendario dentro de otra app. Para guardar tus cambios y crear el PDF, ábrelo en ${navegador}: ` +
      "busca el menú de la app y elige la opción de abrir en el navegador.";
  }
}

/* =========================================================
   16. INICIO
   ========================================================= */
buscar("hojas").append(crearPortada(), ...MESES.map((_, mes) => crearMes(mes)));
crearListaHojas();
crearListaIconos();
crearListaResaltes();
crearListaDisenos();
crearListaEspacios();
crearListaStickers();
crearOpciones("lista-temas", "tema", TEMAS);
crearOpciones("lista-letras", "letra", LETRAS);
mostrarHoja(0);
adaptarTextos();

// Las letras de internet pueden llegar después: se mide otra vez.
document.fonts.addEventListener("loadingdone", ajustarTodosLosTextos);

new ResizeObserver(() => requestAnimationFrame(ajustarEscala)).observe(buscar("escenario"));

buscar("btn-anterior").addEventListener("click", () => mostrarHoja(hojaActiva - 1));
buscar("btn-siguiente").addEventListener("click", () => mostrarHoja(hojaActiva + 1));
buscar("btn-pdf").addEventListener("click", abrirInstrucciones);
buscar("btn-cancelar").addEventListener("click", () => buscar("dialogo-pdf").close());
buscar("btn-imprimir").addEventListener("click", imprimir);

buscar("campo-titulo").addEventListener("input", (evento) => {
  estado.portada.titulo = evento.target.value;
  dibujarPortada();
  programarGuardado();
});
buscar("campo-frase").addEventListener("input", (evento) => {
  estado.portada.frase = evento.target.value;
  dibujarPortada();
  programarGuardado();
});

buscar("btn-foto").addEventListener("click", elegirFoto);
buscar("campo-foto").addEventListener("change", recibirFoto);
buscar("btn-quitar-foto").addEventListener("click", () => buscar("dialogo-quitar").showModal());
buscar("btn-cancelar-quitar").addEventListener("click", () => buscar("dialogo-quitar").close());
buscar("btn-confirmar-quitar").addEventListener("click", quitarFoto);
["control-zoom", "control-x", "control-y"].forEach((id) => {
  buscar(id).addEventListener("input", moverFoto);
});

const { minimo, maximo } = TAMANO_STICKER;
Object.assign(buscar("sticker-tamano"), { min: minimo, max: maximo });
buscar("sticker-tamano").addEventListener("input", (evento) => {
  datosStickerActivo().tamano = Number(evento.target.value);
  refrescarSticker();
  programarGuardado();
});
buscar("sticker-giro").addEventListener("input", (evento) => {
  datosStickerActivo().giro = Number(evento.target.value);
  refrescarSticker();
  programarGuardado();
});
buscar("btn-descargar").addEventListener("click", descargarRespaldo);
buscar("btn-cargar").addEventListener("click", () => buscar("campo-respaldo").click());
buscar("campo-respaldo").addEventListener("change", abrirRespaldo);
buscar("btn-reemplazar").addEventListener("click", aplicarRespaldo);
buscar("btn-cancelar-respaldo").addEventListener("click", () => buscar("dialogo-respaldo").close());

buscar("btn-subir-sticker").addEventListener("click", () => buscar("campo-sticker").click());
buscar("campo-sticker").addEventListener("change", recibirStickers);
buscar("btn-cancelar-sticker").addEventListener("click", () => buscar("dialogo-sticker").close());
buscar("btn-confirmar-sticker").addEventListener("click", borrarPropio);
buscar("opciones-propio").querySelectorAll("[data-forma]").forEach((boton) => {
  boton.addEventListener("click", () => cambiarPropio({ forma: boton.dataset.forma }));
});
buscar("sticker-borde").addEventListener("change", (evento) => {
  cambiarPropio({ borde: evento.target.checked });
});
buscar("btn-borrar-sticker").addEventListener("click", borrarSticker);
buscar("btn-listo-sticker").addEventListener("click", () => elegirSticker(-1));

// "true" al final: esto se revisa antes que los clics de cada elemento.
document.addEventListener("pointerdown", (evento) => {
  usandoDedo = evento.pointerType !== "mouse";
  huboArrastre = false;
}, true);
document.addEventListener("click", (evento) => {
  // detail es 0 cuando el clic viene del teclado.
  if (huboArrastre && evento.detail) {
    evento.stopPropagation();
    huboArrastre = false;
    return;
  }
  // Un clic en otra parte suelta lo que estaba elegido.
  if (!evento.target.closest(".sticker, #lista-stickers, #mis-stickers, #controles-sticker")) elegirSticker(-1);
  if (!evento.target.closest(".foto.moviendo")) dejarDeMoverFoto();
}, true);

buscar("form-dia").addEventListener("submit", guardarDia);
buscar("btn-borrar-dia").addEventListener("click", borrarDia);
buscar("btn-cancelar-dia").addEventListener("click", () => buscar("dialogo-dia").close());
buscar("dia-texto").addEventListener("input", contarLetras);
buscar("dia-icono").addEventListener("input", (evento) => {
  // Mientras un emoji se está componiendo no se toca el campo.
  if (!evento.isComposing) ponerIcono(ultimoEmoji(evento.target.value));
});

document.addEventListener("visibilitychange", guardarPendiente);
window.addEventListener("pagehide", guardarPendiente);

// Recupera lo guardado y lo dibuja. Mientras tanto la página no
// responde a clics, para que ningún cambio se pierda.
async function iniciar() {
  document.body.inert = true;
  try {
    base = await abrirBase();
    await leerGuardado();
  } catch {
    // Sin base no se guarda nada: así no se pisa lo que ya había.
    base = null;
    buscar("aviso-guardado").textContent =
      "No se pudo abrir lo guardado, así que tus cambios no se guardarán. Recarga la página; " +
      "si sigue igual, crea tu PDF antes de cerrar.";
  }
  dibujarTodo();
  document.body.inert = false;
}

iniciar();
