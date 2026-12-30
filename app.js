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

  // Ejemplo: "2027-02-14": { texto: "Cena", icono: "💕", resalte: "corazon" }
  fechas: {},
};

// Cosas de la pantalla que no hace falta guardar.
let hojaActiva = 0;
let espacioActivo = 0; // cuál de las fotos de la hoja se está editando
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
    });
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
  hoja.append(crearZonaFotos(1), textos);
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

  hoja.append(crearZonaFotos(MAXIMO_FOTOS), encabezado, semana, cuadricula);
  return hoja;
}

/* =========================================================
   6. DIBUJAR: pasar lo que hay en "estado" a las hojas
   ========================================================= */
function dibujarTodo() {
  dibujarApariencia();
  dibujarPortada();
  estado.fotos.forEach((_, numero) => dibujarFotos(numero));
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

// Abre la foto y crea una copia JPG de máximo 2400 píxeles por lado.
async function prepararFoto(archivo) {
  const direccion = URL.createObjectURL(archivo);
  try {
    const imagen = new Image();
    imagen.src = direccion;
    await imagen.decode(); // falla si el navegador no puede abrirla

    const { naturalWidth, naturalHeight } = imagen;
    const reduccion = Math.min(1, FOTO_MAXIMO / Math.max(naturalWidth, naturalHeight));
    const lienzo = crear("canvas");
    lienzo.width = Math.max(1, Math.round(naturalWidth * reduccion));
    lienzo.height = Math.max(1, Math.round(naturalHeight * reduccion));

    const pincel = lienzo.getContext("2d");
    pincel.fillStyle = "#fff"; // fondo para imágenes transparentes
    pincel.fillRect(0, 0, lienzo.width, lienzo.height);
    pincel.imageSmoothingQuality = "high";
    pincel.drawImage(imagen, 0, 0, lienzo.width, lienzo.height);

    const copia = await new Promise((listo) => lienzo.toBlob(listo, "image/jpeg", 0.92));
    if (!copia) throw new Error("No se pudo crear la copia");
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
  } finally {
    URL.revokeObjectURL(direccion);
  }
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
   9. COLORES Y LETRAS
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
   10. AUTOGUARDADO en IndexedDB, un almacén dentro de tu navegador
   ========================================================= */
const ESPERA_GUARDADO = 500; // milisegundos sin cambios antes de guardar

let base = null;         // el almacén ya abierto
let relojGuardado = 0;   // cuenta regresiva para guardar
let fotosGuardadas = []; // para no volver a escribir fotos que no cambiaron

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
  const almacen = base.transaction("calendario").objectStore("calendario");
  const leer = (clave) => new Promise((listo, fallo) => {
    const pedido = almacen.get(clave);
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
  const datos = {
    ...estado,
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
      // Al cerrar la página no hay tiempo de esperar: termina ya.
      if (cerrando) operacion.commit?.();
    });
    fotosGuardadas = archivos;
    buscar("aviso-guardado").textContent = "";
    // Si hubo otro cambio mientras guardaba, aún falta guardar ese.
    if (!relojGuardado) buscar("estado-guardado").textContent = "Guardado";
  } catch (error) {
    buscar("estado-guardado").textContent = "";
    buscar("aviso-guardado").textContent = error?.name === "QuotaExceededError"
      ? "No se pudo guardar: ya no hay espacio en este equipo. Libera espacio y haz otro cambio, o crea tu PDF antes de cerrar la página."
      : "No se pudieron guardar tus últimos cambios. Haz otro cambio para reintentar, o crea tu PDF antes de cerrar la página.";
  }
}

// Si cierras o cambias de pestaña con algo pendiente, lo guarda ya.
function guardarPendiente() {
  if (relojGuardado) guardar(true);
}

/* =========================================================
   11. PANEL Y VISTA PREVIA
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
   12. CREAR EL PDF
   ========================================================= */
// Espera a que estén listas las letras y las fotos. Si algo tarda más
// de 10 segundos (por ejemplo, sin internet), continúa de todos modos.
async function esperarContenido() {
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
   13. TIPO DE EQUIPO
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
   14. INICIO
   ========================================================= */
buscar("hojas").append(crearPortada(), ...MESES.map((_, mes) => crearMes(mes)));
crearListaHojas();
crearListaIconos();
crearListaResaltes();
crearListaDisenos();
crearListaEspacios();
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
