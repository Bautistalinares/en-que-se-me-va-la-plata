// Formulario de gastos: validación, feedback visual, alta en el historial y filtros por categoría.

const formulario = document.getElementById("formGasto");
const campoMonto = document.getElementById("monto");
const campoNota = document.getElementById("nota");
const mensaje = document.getElementById("mensajeGasto");
const listaGastos = document.getElementById("listaGastos");
const contenedorMonto = campoMonto.closest(".monto-campo");
const botonesFiltro = document.querySelectorAll(".filtros button");

const ICONOS = { Comida: "🍽", Transporte: "🚌", Servicios: "⚡", Otros: "•" };
let filtroActivo = "Todos";

// Cambia el texto y el color del mensaje: "rojo" para error, "ok" para éxito.
function mostrarMensaje(texto, tipo) {
  mensaje.textContent = texto;
  mensaje.className = "aviso aviso-" + tipo + " mt-3 mb-0";
}

// Marca o desmarca el campo de monto como inválido (borde rojo + aria-invalid).
function marcarMonto(esValido) {
  contenedorMonto.classList.toggle("is-invalid", !esValido);
  if (esValido) {
    campoMonto.removeAttribute("aria-invalid");
  } else {
    campoMonto.setAttribute("aria-invalid", "true");
  }
}

// Muestra solo los gastos de la categoría elegida.
function aplicarFiltro() {
  listaGastos.querySelectorAll("li").forEach(function (li) {
    li.hidden = filtroActivo !== "Todos" && li.dataset.categoria !== filtroActivo;
  });
  botonesFiltro.forEach(function (boton) {
    boton.setAttribute("aria-pressed", String(boton.dataset.filtro === filtroActivo));
  });
}

botonesFiltro.forEach(function (boton) {
  boton.addEventListener("click", function () {
    filtroActivo = boton.dataset.filtro;
    aplicarFiltro();
  });
});

// Si la persona corrige el monto, se quita el error enseguida.
campoMonto.addEventListener("input", function () {
  if (Number(campoMonto.value) > 0) marcarMonto(true);
});

formulario.addEventListener("submit", function (evento) {
  evento.preventDefault();

  const categoriaElegida = document.querySelector('input[name="categoria"]:checked');
  const monto = Number(campoMonto.value);
  const montoValido = campoMonto.value.trim() !== "" && monto > 0;
  marcarMonto(montoValido);

  if (!montoValido || categoriaElegida === null) {
    if (!montoValido && categoriaElegida === null) {
      mostrarMensaje("Ingresá un monto mayor a cero y elegí una categoría.", "rojo");
    } else if (!montoValido) {
      mostrarMensaje("Ingresá un monto mayor a cero.", "rojo");
    } else {
      mostrarMensaje("Elegí una categoría.", "rojo");
    }
    (montoValido ? document.getElementById("comida") : campoMonto).focus();
    return;
  }

  const categoria = categoriaElegida.value;
  const fecha = new Date().toLocaleDateString("es-AR", { day: "2-digit", month: "2-digit", year: "numeric" });

  const nuevoGasto = document.createElement("li");
  nuevoGasto.className = "mov";
  nuevoGasto.dataset.categoria = categoria;

  const icono = document.createElement("span");
  icono.className = "mov-icono";
  icono.setAttribute("aria-hidden", "true");
  icono.textContent = ICONOS[categoria];

  const texto = document.createElement("span");
  texto.className = "mov-texto";
  const titulo = document.createElement("strong");
  titulo.textContent = campoNota.value.trim() || "Nuevo gasto";
  const detalle = document.createElement("small");
  detalle.textContent = categoria + " · " + fecha;
  texto.appendChild(titulo);
  texto.appendChild(detalle);

  const montoTexto = document.createElement("span");
  montoTexto.className = "mov-monto";
  montoTexto.textContent = "$ " + monto.toLocaleString("es-AR");

  nuevoGasto.appendChild(icono);
  nuevoGasto.appendChild(texto);
  nuevoGasto.appendChild(montoTexto);
  listaGastos.prepend(nuevoGasto);
  aplicarFiltro();

  mostrarMensaje("Gasto agregado al historial de esta página.", "ok");
  formulario.reset();
});
