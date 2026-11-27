let datos = cargarDatos();

function mostrarResumen() {
  const r = calcular(datos);

  document.getElementById("mesActual").textContent = nombreMes();

  // Cifra principal
  const tarjeta = document.getElementById("tarjetaDisponible");
  document.getElementById("disponible").textContent = pesos(r.disponible);
  tarjeta.classList.toggle("disponible-negativo", r.disponible < 0);
  document.getElementById("notaDisponible").textContent =
    r.disponible < 0 ? "Gastaste más de lo que tenías disponible" : "Luego de pagos pendientes";

  document.getElementById("sCobrados").textContent = pesos(r.cobrados);
  document.getElementById("sGastos").textContent = pesos(r.gastos);
  document.getElementById("sPendiente").textContent = pesos(r.pendiente);

  mostrarAvisos();
  mostrarProximosPagos();
  mostrarProyeccion(r);
}

function mostrarAvisos() {
  const contenedor = document.getElementById("listaAvisos");
  contenedor.innerHTML = "";
  avisosDePresupuesto(datos).forEach(function (a) {
    const caja = el("div", "aviso " + (a.estado === "supero" ? "aviso-rojo" : "aviso-amarillo"));
    caja.innerHTML = icono("aviso");
    const texto = el("div");
    const titulo = el("strong", "", a.estado === "supero"
      ? a.categoria.nombre + " superó su límite"
      : a.categoria.nombre + " está al " + Math.round(a.gastado / a.limite * 100) + "% de su límite");
    texto.appendChild(titulo);
    texto.appendChild(document.createTextNode(pesos(a.gastado) + " de " + pesos(a.limite)));
    caja.appendChild(texto);
    contenedor.appendChild(caja);
  });
}

function mostrarProximosPagos() {
  const lista = document.getElementById("proximosPagos");
  lista.innerHTML = "";
  const pendientes = datos.pagos
    .filter(function (p) { return !p.pagado; })
    .sort(function (a, b) { return a.vence.localeCompare(b.vence); })
    .slice(0, 2);

  if (pendientes.length === 0) {
    const vacio = el("li", "", "No tenés pagos pendientes.");
    lista.appendChild(vacio);
    return;
  }
  pendientes.forEach(function (p) {
    const li = el("li");
    const izquierda = el("div");
    izquierda.appendChild(el("strong", "", p.nombre));
    izquierda.appendChild(el("small", "", textoVence(p.vence)));
    li.appendChild(izquierda);
    li.appendChild(el("strong", "", pesos(p.monto)));
    lista.appendChild(li);
  });
}

function mostrarProyeccion(r) {
  const texto = r.esperados > 0
    ? "Si ingresan " + pesos(r.esperados) + " esperados, quedarían cerca de " + pesos(r.proyeccion) + "."
    : "Con lo registrado hasta hoy, quedarían " + pesos(r.proyeccion) + ".";
  document.getElementById("textoProyeccion").textContent = texto;

  // Barra: parte confirmada y parte esperada (rayada)
  const confirmado = Math.max(r.disponible, 0);
  const total = confirmado + r.esperados;
  const pctConfirmado = total > 0 ? Math.round(confirmado / total * 100) : 0;
  document.getElementById("barraConfirmado").style.width = pctConfirmado + "%";
  document.getElementById("barraEsperado").style.width = (total > 0 ? 100 - pctConfirmado : 0) + "%";
  document.getElementById("proyConfirmado").textContent = pesos(r.disponible);
  document.getElementById("proyEsperado").textContent = pesos(r.esperados);
}

document.getElementById("btnEjemplo").addEventListener("click", function () {
  datos = datosDeEjemplo();
  guardarDatos(datos);
  mostrarResumen();
  mostrarAviso("Se cargaron los datos de ejemplo.");
});

document.getElementById("btnVaciar").addEventListener("click", function () {
  datos = datosVacios();
  guardarDatos(datos);
  mostrarResumen();
  mostrarAviso("Empezaste de cero. Cargá tus ingresos y gastos.");
});

mostrarResumen();
