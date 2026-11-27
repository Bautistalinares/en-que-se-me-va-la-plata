const datos = cargarDatos();
let factorEsperado = 1; // 1 = todo, 0.5 = la mitad, 0 = nada

function mostrarReporte() {
  const r = calcular(datos, factorEsperado);
  const esperadoCobrado = r.esperados * factorEsperado;

  document.getElementById("mesReporte").textContent = nombreMes();
  document.getElementById("repCobrados").textContent = "+" + pesos(r.cobrados);
  document.getElementById("repEsperados").textContent = "+" + pesos(esperadoCobrado);
  document.getElementById("repGastos").textContent = "-" + pesos(r.gastos);
  document.getElementById("repPendiente").textContent = "-" + pesos(r.pendiente);
  document.getElementById("repFinal").textContent = pesos(r.proyeccion);

  // Gasto por categoría, de mayor a menor
  const gastado = gastoPorCategoria(datos);
  const total = r.gastos;
  const lista = document.getElementById("listaCategorias");
  lista.innerHTML = "";

  CATEGORIAS.slice()
    .sort(function (a, b) { return gastado[b.id] - gastado[a.id]; })
    .forEach(function (cat) {
      const porcentaje = total > 0 ? Math.round(gastado[cat.id] / total * 100) : 0;
      const li = el("li", "cat-" + cat.id);
      li.style.display = "block";

      const fila = el("div", "mov-fila");
      const iconoCat = el("span", "mov-icono");
      iconoCat.innerHTML = icono(cat.icono);
      fila.appendChild(iconoCat);
      fila.appendChild(el("strong", "mov-texto", cat.nombre));
      fila.appendChild(el("span", "mov-monto", pesos(gastado[cat.id]) + " · " + porcentaje + "%"));
      li.appendChild(fila);

      const barra = el("div", "barra mt-2");
      barra.setAttribute("role", "progressbar");
      barra.setAttribute("aria-label", "Parte del gasto en " + cat.nombre);
      barra.setAttribute("aria-valuemin", "0");
      barra.setAttribute("aria-valuemax", "100");
      barra.setAttribute("aria-valuenow", String(porcentaje));
      const relleno = el("span");
      relleno.style.width = porcentaje + "%";
      relleno.style.background = "var(--cat)";
      barra.appendChild(relleno);
      li.appendChild(barra);

      lista.appendChild(li);
    });
}

document.querySelectorAll("#supuestos button").forEach(function (boton) {
  boton.addEventListener("click", function () {
    factorEsperado = Number(boton.dataset.factor);
    document.querySelectorAll("#supuestos button").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b === boton));
    });
    mostrarReporte();
  });
});

mostrarReporte();
