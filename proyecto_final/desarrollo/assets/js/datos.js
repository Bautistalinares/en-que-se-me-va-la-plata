const CLAVE_DATOS = "enque_plata_datos";
const PORCENTAJE_AVISO = 0.8; // se avisa al llegar al 80% del límite de una categoría

const CATEGORIAS = [
  { id: "comida", nombre: "Comida", icono: "comida" },
  { id: "transporte", nombre: "Transporte", icono: "transporte" },
  { id: "servicios", nombre: "Servicios", icono: "servicios" },
  { id: "otros", nombre: "Otros", icono: "otros" }
];

const ICONOS = {
  "comida": "<path d=\"M3 4h3l2.5 11h9.5l2-8H7\"/><circle cx=\"9\" cy=\"20\" r=\"1.3\"/><circle cx=\"17\" cy=\"20\" r=\"1.3\"/>",
  "transporte": "<rect x=\"5\" y=\"3\" width=\"14\" height=\"14\" rx=\"3\"/><path d=\"M5 11h14M8 21v-4M16 21v-4\"/>",
  "servicios": "<path d=\"M13 2L4 14h7l-1 8 9-12h-7z\"/>",
  "otros": "<path d=\"M5 12h.01M12 12h.01M19 12h.01\" stroke-width=\"3.2\"/>",
  "check": "<path d=\"M5 12l5 5 9-10\"/>",
  "aviso": "<path d=\"M12 3l10 18H2z\"/><path d=\"M12 10v5M12 18h.01\"/>",
  "reloj": "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 7v5l3 2\"/>",
  "info": "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 11v5M12 8h.01\"/>",
  "basura": "<path d=\"M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13\"/>",
  "editar": "<path d=\"M4 20h4L19 9l-4-4L4 16z\"/>",
  "mas": "<path d=\"M12 5v14M5 12h14\"/>",
  "inicio": "<path d=\"M3 11l9-8 9 8\"/><path d=\"M5 10v10h14V10\"/>",
  "lista": "<path d=\"M8 6h13M8 12h13M8 18h13\"/><path d=\"M3 6h.01M3 12h.01M3 18h.01\"/>",
  "calendario": "<rect x=\"3\" y=\"5\" width=\"18\" height=\"16\" rx=\"2\"/><path d=\"M3 10h18M8 3v4M16 3v4\"/>",
  "ingreso": "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 7v10M8 13l4 4 4-4\"/>",
  "reportes": "<path d=\"M5 20V10M12 20V4M19 20v-7\"/>"
};

function icono(nombre) {
  return '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + (ICONOS[nombre] || "") + "</svg>";
}

function categoriaPorId(id) {
  return CATEGORIAS.find(function (c) { return c.id === id; }) || CATEGORIAS[3];
}

// ---------- Fechas ----------
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

function aISO(fecha) {
  return fecha.getFullYear() + "-" + String(fecha.getMonth() + 1).padStart(2, "0") + "-" + String(fecha.getDate()).padStart(2, "0");
}

function hoyISO() {
  return aISO(new Date());
}

function fechaEnDias(dias) {
  const f = new Date();
  f.setDate(f.getDate() + dias);
  return aISO(f);
}

// Fecha dentro del mes actual, "dias" días antes de hoy (sin salir del mes)
function fechaDelMes(diasAtras) {
  const f = new Date();
  f.setDate(Math.max(1, f.getDate() - diasAtras));
  return aISO(f);
}

function fechaCorta(iso) {
  const partes = iso.split("-").map(Number);
  return String(partes[2]).padStart(2, "0") + " " + MESES[partes[1] - 1].slice(0, 3) + ".";
}

function diasHasta(iso) {
  const p = iso.split("-").map(Number);
  const fecha = new Date(p[0], p[1] - 1, p[2]);
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  return Math.round((fecha - hoy) / 86400000);
}

function textoVence(iso) {
  const n = diasHasta(iso);
  if (n < 0) return "Venció el " + fechaCorta(iso);
  if (n === 0) return "Vence hoy";
  if (n === 1) return "Vence mañana";
  return "Vence " + fechaCorta(iso) + " · en " + n + " días";
}

function nombreMes() {
  return MESES[new Date().getMonth()];
}

// ---------- Formato de dinero ----------
function pesos(numero) {
  const formato = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 0 }).format(Math.abs(numero));
  return (numero < 0 ? "-" : "") + "$\u00A0" + formato; // espacio que no se corta, así el $ no queda solo
}

// Convierte lo que escribió la persona ("85.000", "$ 85000") en un número. Si no es válido devuelve NaN.
function leerMonto(texto) {
  const limpio = String(texto).replace(/[.\s$]/g, "");
  if (!/^\d+$/.test(limpio)) return NaN;
  return Number(limpio);
}

// ---------- Guardado ----------
let contadorId = 0;
function nuevoId() {
  contadorId++;
  return Date.now() * 1000 + contadorId;
}

function datosDeEjemplo() {
  const gasto = function (dias, monto, categoria, nota) {
    return { id: nuevoId(), monto: monto, categoria: categoria, nota: nota, fecha: fechaDelMes(dias) };
  };
  return {
    ingresos: [
      { id: nuevoId(), nombre: "Sueldo", monto: 650000, tipo: "fijo", estado: "cobrado" },
      { id: nuevoId(), nombre: "Diseño freelance", monto: 150000, tipo: "variable", estado: "cobrado" },
      { id: nuevoId(), nombre: "Cliente que paga el 25", monto: 100000, tipo: "variable", estado: "esperado" }
    ],
    gastos: [
      gasto(0, 40000, "transporte", "Carga SUBE"),
      gasto(1, 62000, "comida", "Supermercado"),
      gasto(2, 35000, "otros", "Farmacia"),
      gasto(3, 22000, "servicios", "Abono del celular"),
      gasto(4, 18000, "comida", "Verdulería"),
      gasto(5, 30000, "transporte", "Remís"),
      gasto(6, 24000, "comida", "Delivery"),
      gasto(7, 48000, "servicios", "Luz"),
      gasto(8, 20000, "servicios", "Gas"),
      gasto(9, 31000, "comida", "Almacén"),
      gasto(10, 40000, "otros", "Salida con amigos"),
      gasto(11, 25000, "comida", "Carnicería"),
      gasto(12, 15000, "otros", "Regalo de cumpleaños")
    ],
    pagos: [
      { id: nuevoId(), nombre: "Internet", monto: 25000, vence: fechaEnDias(4), categoria: "servicios", pagado: false },
      { id: nuevoId(), nombre: "Alquiler", monto: 120000, vence: fechaEnDias(15), categoria: "servicios", pagado: false }
    ],
    presupuestos: { comida: 200000, transporte: 100000, servicios: 260000, otros: 80000 }
  };
}

function datosVacios() {
  return { ingresos: [], gastos: [], pagos: [], presupuestos: { comida: 0, transporte: 0, servicios: 0, otros: 0 } };
}

function cargarDatos() {
  try {
    const guardado = localStorage.getItem(CLAVE_DATOS);
    if (guardado) {
      return JSON.parse(guardado);
    }
  } catch (error) {
    // si el navegador no deja usar localStorage, se trabaja en memoria
  }
  const ejemplo = datosDeEjemplo();
  guardarDatos(ejemplo);
  return ejemplo;
}

function guardarDatos(datos) {
  try {
    localStorage.setItem(CLAVE_DATOS, JSON.stringify(datos));
  } catch (error) {
    // sin localStorage los cambios duran hasta recargar la página
  }
}

// ---------- Cálculos ----------
function sumar(lista) {
  return lista.reduce(function (total, x) { return total + x.monto; }, 0);
}

function gastosDelMes(datos) {
  const mes = hoyISO().slice(0, 7);
  return datos.gastos.filter(function (g) { return g.fecha.slice(0, 7) === mes; });
}

// factorEsperado: 1 = se cobra todo lo esperado, 0.5 = la mitad, 0 = nada
function calcular(datos, factorEsperado) {
  const factor = factorEsperado === undefined ? 1 : factorEsperado;
  const cobrados = sumar(datos.ingresos.filter(function (i) { return i.estado === "cobrado"; }));
  const esperados = sumar(datos.ingresos.filter(function (i) { return i.estado === "esperado"; }));
  const gastos = sumar(gastosDelMes(datos));
  const pendiente = sumar(datos.pagos.filter(function (p) { return !p.pagado; }));
  const disponible = cobrados - gastos - pendiente;
  return {
    cobrados: cobrados,
    esperados: esperados,
    gastos: gastos,
    pendiente: pendiente,
    disponible: disponible,
    proyeccion: disponible + esperados * factor
  };
}

function gastoPorCategoria(datos) {
  const total = { comida: 0, transporte: 0, servicios: 0, otros: 0 };
  gastosDelMes(datos).forEach(function (g) {
    total[g.categoria] = (total[g.categoria] || 0) + g.monto;
  });
  return total;
}

// Devuelve "sin" (no hay límite), "ok", "cerca" o "supero"
function estadoLimite(gastado, limite) {
  if (!limite) return "sin";
  if (gastado > limite) return "supero";
  if (gastado >= limite * PORCENTAJE_AVISO) return "cerca";
  return "ok";
}

// ---------- Elementos de pantalla ----------
function el(etiqueta, clase, texto) {
  const e = document.createElement(etiqueta);
  if (clase) e.className = clase;
  if (texto !== undefined) e.textContent = texto;
  return e;
}

function insignia(tipo, texto) {
  const iconos = { ok: "check", cerca: "aviso", supero: "aviso", esperado: "reloj", sin: "info" };
  const s = el("span", "insignia " + tipo);
  s.innerHTML = icono(iconos[tipo] || "check");
  s.appendChild(document.createTextNode(texto));
  return s;
}

function textoEstado(estado) {
  const textos = { ok: "Dentro del plan", cerca: "Cerca del límite", supero: "Superó el límite", sin: "Sin límite" };
  return textos[estado];
}

// Aviso breve que se muestra abajo y desaparece solo
function mostrarAviso(texto) {
  const contenedor = document.getElementById("avisos");
  if (!contenedor) return;
  const aviso = el("div", "aviso-toast", texto);
  contenedor.appendChild(aviso);
  setTimeout(function () { aviso.remove(); }, 5500);
}

// Marca un campo como válido o inválido y escribe el mensaje de error
function marcarCampo(campo, esValido, textoError) {
  const error = document.getElementById(campo.id + "Error");
  const contenedor = campo.closest(".monto-campo") || campo;
  contenedor.classList.toggle("is-invalid", !esValido);
  if (esValido) {
    campo.removeAttribute("aria-invalid");
  } else {
    campo.setAttribute("aria-invalid", "true");
  }
  if (error) error.textContent = esValido ? "" : textoError;
  return esValido;
}

function marcarError(idError, texto) {
  const error = document.getElementById(idError);
  if (error) error.textContent = texto || "";
  return !texto;
}

// Avisos de presupuesto: lista de categorías que están cerca del límite o lo superaron
function avisosDePresupuesto(datos) {
  const gastado = gastoPorCategoria(datos);
  const lista = [];
  CATEGORIAS.forEach(function (c) {
    const estado = estadoLimite(gastado[c.id], datos.presupuestos[c.id]);
    if (estado === "cerca" || estado === "supero") {
      lista.push({ categoria: c, estado: estado, gastado: gastado[c.id], limite: datos.presupuestos[c.id] });
    }
  });
  return lista;
}
