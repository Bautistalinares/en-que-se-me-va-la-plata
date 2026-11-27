const datos = cargarDatos();

const modalElemento = document.getElementById("modalPago");
const modal = bootstrap.Modal.getOrCreateInstance(modalElemento);
const formulario = document.getElementById("formPago");
const campoId = document.getElementById("pagoId");
const campoNombre = document.getElementById("pagoNombre");
const campoMonto = document.getElementById("pagoMonto");
const campoVence = document.getElementById("pagoVence");

// ---------- Lista ----------
function mostrarPagos() {
  const pendientes = datos.pagos
    .filter(function (p) { return !p.pagado; })
    .sort(function (a, b) { return a.vence.localeCompare(b.vence); });
  const pagados = datos.pagos.filter(function (p) { return p.pagado; });

  document.getElementById("resumenPagos").textContent =
    pendientes.length + (pendientes.length === 1 ? " pago" : " pagos") + " · " + pesos(sumar(pendientes)) + " por pagar";

  const lista = document.getElementById("listaPagos");
  lista.innerHTML = "";
  if (pendientes.length === 0) {
    lista.appendChild(el("li", "texto-apoyo", "No tenés pagos pendientes."));
  }

  pendientes.forEach(function (p) {
    const cat = categoriaPorId(p.categoria);
    const li = el("li", "mov mov-bloque cat-" + cat.id);

    const fila = el("div", "mov-fila");
    const iconoCat = el("span", "mov-icono");
    iconoCat.innerHTML = icono(cat.icono);
    fila.appendChild(iconoCat);

    const texto = el("div", "mov-texto");
    texto.appendChild(el("strong", "", p.nombre));
    texto.appendChild(el("small", "", textoVence(p.vence)));
    fila.appendChild(texto);
    fila.appendChild(el("span", "mov-monto", pesos(p.monto)));
    li.appendChild(fila);

    const acciones = el("div", "mov-acciones");
    if (diasHasta(p.vence) <= 5) {
      acciones.appendChild(insignia("cerca", diasHasta(p.vence) < 0 ? "Vencido" : "Vence pronto"));
    }

    const editar = el("button", "btn btn-outline-primary btn-sm ms-auto");
    editar.type = "button";
    editar.innerHTML = icono("editar") + " Editar";
    editar.setAttribute("aria-label", "Editar el pago " + p.nombre);
    editar.addEventListener("click", function () { abrirFormulario(p); });
    acciones.appendChild(editar);

    const pagar = el("button", "btn btn-primary btn-sm");
    pagar.type = "button";
    pagar.innerHTML = icono("check") + " Marcar pagado";
    pagar.setAttribute("aria-label", "Marcar como pagado " + p.nombre);
    pagar.addEventListener("click", function () { marcarPagado(p); });
    acciones.appendChild(pagar);

    li.appendChild(acciones);
    lista.appendChild(li);
  });

  // Pagos ya hechos
  const listaPagados = document.getElementById("listaPagados");
  listaPagados.innerHTML = "";
  document.getElementById("bloquePagados").hidden = pagados.length === 0;
  pagados.forEach(function (p) {
    const li = el("li", "mov");
    const texto = el("div", "mov-texto");
    texto.appendChild(el("strong", "", p.nombre));
    texto.appendChild(insignia("ok", "Pagado"));
    li.appendChild(texto);
    li.appendChild(el("span", "mov-monto", pesos(p.monto)));
    listaPagados.appendChild(li);
  });
}

// Al marcar un pago como hecho pasa a gastos: el disponible no cambia
function marcarPagado(pago) {
  pago.pagado = true;
  datos.gastos.push({
    id: nuevoId(),
    monto: pago.monto,
    categoria: pago.categoria || "servicios",
    nota: pago.nombre,
    fecha: hoyISO()
  });
  guardarDatos(datos);
  mostrarPagos();
  mostrarAviso("Pago registrado. Tu disponible no cambia: " + pesos(calcular(datos).disponible) + ".");
}

// ---------- Formulario (agregar / editar) ----------
function abrirFormulario(pago) {
  formulario.reset();
  [campoNombre, campoMonto, campoVence].forEach(function (c) { marcarCampo(c, true); });
  if (pago) {
    document.getElementById("tituloModalPago").textContent = "Editar pago";
    campoId.value = pago.id;
    campoNombre.value = pago.nombre;
    campoMonto.value = String(pago.monto);
    campoVence.value = pago.vence;
  } else {
    document.getElementById("tituloModalPago").textContent = "Agregar pago";
    campoId.value = "";
    campoVence.value = fechaEnDias(7);
  }
  modal.show();
}

function validarNombre() {
  if (campoNombre.value.trim().length < 2) return marcarCampo(campoNombre, false, "Escribí el nombre del pago (mínimo 2 letras).");
  return marcarCampo(campoNombre, true);
}

function validarMonto() {
  if (campoMonto.value.trim() === "") return marcarCampo(campoMonto, false, "Ingresá un monto.");
  const monto = leerMonto(campoMonto.value);
  if (isNaN(monto)) return marcarCampo(campoMonto, false, "Usá solo números. Ejemplo: 25000");
  if (monto <= 0 || monto > 99999999) return marcarCampo(campoMonto, false, "Ingresá un monto entre 1 y 99.999.999.");
  return marcarCampo(campoMonto, true);
}

function validarVence() {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(campoVence.value)) return marcarCampo(campoVence, false, "Elegí la fecha de vencimiento.");
  return marcarCampo(campoVence, true);
}

campoNombre.addEventListener("blur", validarNombre);
campoMonto.addEventListener("blur", validarMonto);
campoVence.addEventListener("change", validarVence);

formulario.addEventListener("submit", function (evento) {
  evento.preventDefault();
  const resultados = [validarNombre(), validarMonto(), validarVence()];
  if (resultados.indexOf(false) !== -1) {
    formulario.querySelector("[aria-invalid='true']").focus();
    return;
  }

  const monto = leerMonto(campoMonto.value);
  if (campoId.value) {
    const pago = datos.pagos.find(function (p) { return String(p.id) === campoId.value; });
    pago.nombre = campoNombre.value.trim();
    pago.monto = monto;
    pago.vence = campoVence.value;
    mostrarAviso("Pago actualizado. El disponible se recalculó: " + pesos(calcular(datos).disponible) + ".");
  } else {
    datos.pagos.push({ id: nuevoId(), nombre: campoNombre.value.trim(), monto: monto, vence: campoVence.value, categoria: "servicios", pagado: false });
    mostrarAviso("Pago agregado. El disponible se recalculó: " + pesos(calcular(datos).disponible) + ".");
  }
  guardarDatos(datos);
  modal.hide();
  mostrarPagos();
});

document.getElementById("btnNuevoPago").addEventListener("click", function () { abrirFormulario(null); });

mostrarPagos();
