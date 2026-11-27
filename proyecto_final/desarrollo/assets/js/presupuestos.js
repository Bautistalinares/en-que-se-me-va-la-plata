const datos = cargarDatos();

const modalElemento = document.getElementById("modalLimite");
const modal = bootstrap.Modal.getOrCreateInstance(modalElemento);
const formulario = document.getElementById("formLimite");
const campoCategoria = document.getElementById("limiteCategoria");
const campoMonto = document.getElementById("limiteMonto");

function mostrarPresupuestos() {
  const gastado = gastoPorCategoria(datos);
  const lista = document.getElementById("listaPresupuestos");
  lista.innerHTML = "";

  CATEGORIAS.forEach(function (cat) {
    const limite = datos.presupuestos[cat.id];
    const estado = estadoLimite(gastado[cat.id], limite);
    const porcentaje = limite ? Math.round(gastado[cat.id] / limite * 100) : 0;

    const li = el("li", "mov mov-bloque cat-" + cat.id);
    li.classList.toggle("borde-rojo", estado === "supero");

    const fila = el("div", "mov-fila");
    const iconoCat = el("span", "mov-icono");
    iconoCat.innerHTML = icono(cat.icono);
    fila.appendChild(iconoCat);

    const texto = el("div", "mov-texto");
    texto.appendChild(el("strong", "", cat.nombre));
    texto.appendChild(el("small", "", limite
      ? pesos(gastado[cat.id]) + " de " + pesos(limite) + " · " + porcentaje + "%"
      : pesos(gastado[cat.id]) + " gastados · sin límite definido"));
    fila.appendChild(texto);
    li.appendChild(fila);

    // Barra con marca en el 80%. Siempre va acompañada del porcentaje y de una insignia con texto.
    const barra = el("div", "barra con-marca " + (estado === "cerca" || estado === "supero" ? estado : ""));
    barra.setAttribute("role", "progressbar");
    barra.setAttribute("aria-label", "Gastado en " + cat.nombre);
    barra.setAttribute("aria-valuemin", "0");
    barra.setAttribute("aria-valuemax", "100");
    barra.setAttribute("aria-valuenow", String(Math.min(porcentaje, 100)));
    const relleno = el("span");
    relleno.style.width = Math.min(porcentaje, 100) + "%";
    barra.appendChild(relleno);
    li.appendChild(barra);

    const acciones = el("div", "mov-acciones");
    acciones.appendChild(insignia(estado, textoEstado(estado)));
    const editar = el("button", "btn btn-outline-primary btn-sm ms-auto");
    editar.type = "button";
    editar.innerHTML = icono("editar") + " Editar límite";
    editar.setAttribute("aria-label", "Editar el límite de " + cat.nombre);
    editar.addEventListener("click", function () { abrirFormulario(cat); });
    acciones.appendChild(editar);
    li.appendChild(acciones);

    lista.appendChild(li);
  });
}

function abrirFormulario(cat) {
  formulario.reset();
  marcarCampo(campoMonto, true);
  campoCategoria.value = cat.id;
  document.getElementById("tituloModalLimite").textContent = "Límite de " + cat.nombre;
  const actual = datos.presupuestos[cat.id];
  campoMonto.value = actual ? String(actual) : "";
  modal.show();
}

function validarMonto() {
  if (campoMonto.value.trim() === "") return marcarCampo(campoMonto, false, "Ingresá el límite mensual.");
  const monto = leerMonto(campoMonto.value);
  if (isNaN(monto)) return marcarCampo(campoMonto, false, "Usá solo números. Ejemplo: 200000");
  if (monto <= 0 || monto > 99999999) return marcarCampo(campoMonto, false, "Ingresá un monto entre 1 y 99.999.999.");
  return marcarCampo(campoMonto, true);
}

campoMonto.addEventListener("blur", validarMonto);

formulario.addEventListener("submit", function (evento) {
  evento.preventDefault();
  if (!validarMonto()) {
    campoMonto.focus();
    return;
  }
  datos.presupuestos[campoCategoria.value] = leerMonto(campoMonto.value);
  guardarDatos(datos);
  modal.hide();
  mostrarPresupuestos();
  mostrarAviso("Límite guardado.");
});

mostrarPresupuestos();
