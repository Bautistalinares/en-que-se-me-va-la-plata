const datos = cargarDatos();

const modalElemento = document.getElementById("modalIngreso");
const modal = bootstrap.Modal.getOrCreateInstance(modalElemento);
const formulario = document.getElementById("formIngreso");
const campoNombre = document.getElementById("ingNombre");
const campoMonto = document.getElementById("ingMonto");

function valorElegido(nombre) {
  const marcado = formulario.querySelector('input[name="' + nombre + '"]:checked');
  return marcado ? marcado.value : "";
}

function mostrarIngresos() {
  const r = calcular(datos);
  document.getElementById("totalConfirmado").textContent = pesos(r.cobrados);
  document.getElementById("totalEsperado").textContent = pesos(r.esperados);
  document.getElementById("mesIngresos").textContent = nombreMes();

  const lista = document.getElementById("listaIngresos");
  lista.innerHTML = "";
  if (datos.ingresos.length === 0) {
    lista.appendChild(el("li", "texto-apoyo", "Todavía no cargaste ingresos."));
  }

  datos.ingresos.forEach(function (ing) {
    const li = el("li", "mov mov-bloque");

    const fila = el("div", "mov-fila");
    const iconoIng = el("span", "mov-icono");
    iconoIng.innerHTML = icono("ingreso");
    fila.appendChild(iconoIng);

    const texto = el("div", "mov-texto");
    texto.appendChild(el("strong", "", ing.nombre));
    texto.appendChild(el("small", "", ing.tipo === "fijo" ? "Ingreso fijo" : "Ingreso variable"));
    fila.appendChild(texto);
    fila.appendChild(el("span", "mov-monto positivo", "+" + pesos(ing.monto)));
    li.appendChild(fila);

    const acciones = el("div", "mov-acciones");
    acciones.appendChild(ing.estado === "cobrado" ? insignia("ok", "Cobrado") : insignia("esperado", "Esperado"));
    if (ing.estado === "esperado") {
      const cobrar = el("button", "btn btn-outline-primary btn-sm ms-auto");
      cobrar.type = "button";
      cobrar.innerHTML = icono("check") + " Marcar como cobrado";
      cobrar.setAttribute("aria-label", "Marcar como cobrado " + ing.nombre);
      cobrar.addEventListener("click", function () {
        ing.estado = "cobrado";
        guardarDatos(datos);
        mostrarIngresos();
        mostrarAviso("Ingreso cobrado. Tu disponible subió a " + pesos(calcular(datos).disponible) + ".");
      });
      acciones.appendChild(cobrar);
    }
    li.appendChild(acciones);
    lista.appendChild(li);
  });
}

function abrirFormulario() {
  formulario.reset();
  [campoNombre, campoMonto].forEach(function (c) { marcarCampo(c, true); });
  marcarError("ingTipoError", "");
  marcarError("ingEstadoError", "");
  modal.show();
}

function validarNombre() {
  if (campoNombre.value.trim().length < 2) return marcarCampo(campoNombre, false, "Escribí un nombre (mínimo 2 letras).");
  return marcarCampo(campoNombre, true);
}

function validarMonto() {
  if (campoMonto.value.trim() === "") return marcarCampo(campoMonto, false, "Ingresá un monto.");
  const monto = leerMonto(campoMonto.value);
  if (isNaN(monto)) return marcarCampo(campoMonto, false, "Usá solo números. Ejemplo: 150000");
  if (monto <= 0 || monto > 99999999) return marcarCampo(campoMonto, false, "Ingresá un monto entre 1 y 99.999.999.");
  return marcarCampo(campoMonto, true);
}

campoNombre.addEventListener("blur", validarNombre);
campoMonto.addEventListener("blur", validarMonto);

formulario.addEventListener("submit", function (evento) {
  evento.preventDefault();
  const resultados = [
    validarNombre(),
    validarMonto(),
    marcarError("ingTipoError", valorElegido("tipo") === "" ? "Elegí si es fijo o variable." : ""),
    marcarError("ingEstadoError", valorElegido("estado") === "" ? "Elegí si ya lo cobraste o es esperado." : "")
  ];
  if (resultados.indexOf(false) !== -1) {
    const primero = formulario.querySelector("[aria-invalid='true']");
    if (primero) primero.focus();
    return;
  }

  datos.ingresos.push({
    id: nuevoId(),
    nombre: campoNombre.value.trim(),
    monto: leerMonto(campoMonto.value),
    tipo: valorElegido("tipo"),
    estado: valorElegido("estado")
  });
  guardarDatos(datos);
  modal.hide();
  mostrarIngresos();
  mostrarAviso("Ingreso guardado. Disponible ahora: " + pesos(calcular(datos).disponible) + ".");
});

document.getElementById("btnNuevoIngreso").addEventListener("click", abrirFormulario);

mostrarIngresos();
