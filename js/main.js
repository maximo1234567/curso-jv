// ============================================================
// Simulador de Pedidos - Burgerland
// Entregable 1 - Alumno: Máximo Rodríguez
// Interacción por CONSOLE + prompt/confirm/alert
// ============================================================

// ------------ Configuración (constantes) --------------------
const TAX_RATE = 0.21; // IVA 21%
const DESCUENTO_CANTIDAD = 0.1; // 10% si compra >= 3 ítems
const DESCUENTO_CUPON = 0.15; // 15% si aplica cupón válido
const CUPONES_VALIDOS = ["BURGER10", "MAXI15", "UNAJ2025"]; // array de cupones

// ------------ Datos del catálogo (arrays de objetos) -------
const catalogo = [
  { id: 1, nombre: "Clásica", categoria: "Hamburguesas", precio: 4200 },
  { id: 2, nombre: "Bacon", categoria: "Hamburguesas", precio: 5200 },
  { id: 3, nombre: "Doble", categoria: "Hamburguesas", precio: 6100 },
  { id: 4, nombre: "Papas", categoria: "Acompañamientos", precio: 2200 },
  {
    id: 5,
    nombre: "Aros de cebolla",
    categoria: "Acompañamientos",
    precio: 2600,
  },
  { id: 6, nombre: "Gaseosa", categoria: "Bebidas", precio: 1800 },
  { id: 7, nombre: "Licuado", categoria: "Bebidas", precio: 2400 },
];

// ------------ Estado (variables) ----------------------------
let carrito = []; // array de ítems {id, nombre, precio, cantidad}
let cliente = { nombre: "", quiereFacturaA: false, cupon: null };

// ============================================================
// Funciones de ENTRADA (input): obtienen datos del usuario
// ============================================================

/**
 * Solicita nombre del cliente y si desea Factura A (confirm).
 * Retorna un objeto actualizado de cliente.
 */
function solicitarDatosCliente() {
  let nombreOk = false;
  let nombre = "";

  while (!nombreOk) {
    nombre = prompt("Ingresá tu nombre para la orden:");
    if (nombre === null) {
      alert("Operación cancelada. No se creó la orden.");
      throw new Error("Usuario canceló la carga de nombre");
    }
    nombre = nombre.trim();
    if (nombre.length >= 2) {
      nombreOk = true;
    } else {
      alert("El nombre es demasiado corto. Probá nuevamente.");
    }
  }

  const quiereA = confirm("¿Querés Factura A? Aceptar = Sí / Cancelar = No");

  console.log(`Cliente: ${nombre} | Factura A: ${quiereA ? "Sí" : "No"}`);
  return { nombre, quiereFacturaA: quiereA, cupon: null };
}

/**
 * Muestra el catálogo y permite seleccionar productos.
 * Usa bucle while para seguir agregando hasta que el usuario cancele.
 */
function seleccionarProductos() {
  const ayuda = catalogo
    .map((p) => `${p.id}. ${p.nombre} ($${p.precio})`)
    .join("\n");
  let seguir = true;
  const seleccion = [];

  while (seguir) {
    const entrada = prompt(
      "Catálogo Burgerland:\n" +
        ayuda +
        "\n\nIngresá el ID del producto a agregar (o Cancelar para finalizar):"
    );

    if (entrada === null) {
      seguir = false;
      break;
    }

    const id = Number(entrada);
    const producto = catalogo.find((p) => p.id === id);

    if (!producto) {
      alert("ID inválido. Por favor, elegí un ID del listado.");
      continue;
    }

    let cantidad = Number(
      prompt(`¿Cuántas unidades de "${producto.nombre}" querés?`)
    );
    if (!Number.isFinite(cantidad) || cantidad <= 0) {
      alert("Cantidad inválida. Se omitió el agregado.");
      continue;
    }

    // Si el producto ya está en la selección, acumular
    const existente = seleccion.find((item) => item.id === producto.id);
    if (existente) {
      existente.cantidad += cantidad;
    } else {
      seleccion.push({
        id: producto.id,
        nombre: producto.nombre,
        precio: producto.precio,
        cantidad,
      });
    }

    seguir = confirm(
      "¿Querés agregar otro producto? Aceptar = Sí / Cancelar = No"
    );
  }

  return seleccion;
}

/**
 * Permite ingresar un cupón opcional.
 */
function solicitarCupon() {
  const usar = confirm(
    "¿Tenés un cupón de descuento? Aceptar = Sí / Cancelar = No"
  );
  if (!usar) return null;

  const codigo = prompt("Ingresá el código de cupón (Ej: MAXI15):");
  if (codigo === null) return null;

  const limpio = codigo.trim().toUpperCase();
  const valido = CUPONES_VALIDOS.includes(limpio);
  if (valido) {
    alert("✔ Cupón aplicado correctamente.");
    return limpio;
  } else {
    alert("✖ Cupón inválido. Continuamos sin cupón.");
    return null;
  }
}

// ============================================================
// Funciones de PROCESAMIENTO (processing)
// ============================================================

/**
 * Calcula el subtotal del carrito.
 */
function calcularSubtotal(items) {
  let subtotal = 0;
  for (let i = 0; i < items.length; i++) {
    subtotal += items[i].precio * items[i].cantidad;
  }
  return subtotal;
}

/**
 * Aplica descuentos por cantidad y cupón.
 * Retorna objeto con desgloses.
 */
function aplicarDescuentos(subtotal, cantidadTotal, cuponUsado) {
  let descCantidad = 0;
  let descCupon = 0;

  if (cantidadTotal >= 3) {
    descCantidad = subtotal * DESCUENTO_CANTIDAD;
  }
  if (cuponUsado) {
    descCupon = subtotal * DESCUENTO_CUPON;
  }
  const totalDesc = descCantidad + descCupon;
  return { descCantidad, descCupon, totalDesc };
}

/**
 * Calcula impuestos y total final.
 */
function calcularTotales(subtotal, totalDesc) {
  const baseImponible = Math.max(0, subtotal - totalDesc);
  const impuestos = baseImponible * TAX_RATE;
  const total = baseImponible + impuestos;
  return { baseImponible, impuestos, total };
}

// ============================================================
// Funciones de SALIDA (output): muestran resultados
// ============================================================

/**
 * Imprime un resumen detallado en consola y dispara un alert con el total.
 */
function mostrarResumen(items, cliente, desglose) {
  console.group("🧾 Resumen de compra");
  console.log(
    "Cliente:",
    cliente.nombre,
    "| Factura A:",
    cliente.quiereFacturaA ? "Sí" : "No"
  );
  console.table(
    items.map((i) => ({
      Producto: i.nombre,
      PrecioUnit: "$" + i.precio,
      Cantidad: i.cantidad,
      Subtotal: "$" + i.precio * i.cantidad,
    }))
  );

  console.log("Subtotal:", "$" + desglose.subtotal);
  console.log("Desc. por cantidad:", "-$" + desglose.descCantidad);
  console.log(
    "Desc. por cupón:",
    "-$" + desglose.descCupon,
    cliente.cupon ? `(Cupón: ${cliente.cupon})` : ""
  );
  console.log("Base imponible:", "$" + desglose.baseImponible);
  console.log("Impuestos (IVA):", "$" + desglose.impuestos);
  console.log("TOTAL:", "$" + desglose.total);
  console.groupEnd();

  const mensaje =
    "¡Gracias, " +
    cliente.nombre +
    "!\n" +
    "Resumen de tu compra:\n" +
    "- Ítems: " +
    items.length +
    "\n" +
    "- Subtotal: $" +
    desglose.subtotal +
    "\n" +
    "- Descuentos: $" +
    (desglose.descCantidad + desglose.descCupon) +
    "\n" +
    "- IVA: $" +
    desglose.impuestos +
    "\n" +
    "TOTAL FINAL: $" +
    desglose.total;

  alert(mensaje);
}

// ============================================================
// Función principal: orquesta todas las etapas
// ============================================================
function runSimulador() {
  try {
    console.clear();
    console.info("Bienvenido/a al Simulador de Pedidos - Burgerland");
    console.info(
      "Segu\u00ed las ventanas de diálogo y mir\u00e1 los detalles por consola.\n"
    );

    // Entrada
    cliente = solicitarDatosCliente();
    carrito = seleccionarProductos();

    if (carrito.length === 0) {
      alert("No agregaste productos. La orden se canceló.");
      return;
    }

    cliente.cupon = solicitarCupon();

    // Procesamiento
    const subtotal = calcularSubtotal(carrito);
    const cantidadTotal = carrito.reduce((acc, it) => acc + it.cantidad, 0);
    const { descCantidad, descCupon, totalDesc } = aplicarDescuentos(
      subtotal,
      cantidadTotal,
      cliente.cupon
    );
    const { baseImponible, impuestos, total } = calcularTotales(
      subtotal,
      totalDesc
    );

    // Salida
    mostrarResumen(carrito, cliente, {
      subtotal,
      descCantidad,
      descCupon,
      baseImponible,
      impuestos,
      total,
    });

    // Ejemplo de invocación adicional a funciones dinámicas:
    // Filtrar por categoría y mostrar por consola (demuestra uso de funciones auxiliares)
    const quiereVerBebidas = confirm(
      "¿Querés ver por consola solo los productos de la categoría 'Bebidas'?"
    );
    if (quiereVerBebidas) {
      const bebidas = filtrarPorCategoria("Bebidas");
      console.log("Productos en 'Bebidas':", bebidas);
    }
  } catch (error) {
    console.error("Ocurrió un error en el simulador:", error.message);
    alert(
      "Ocurrió un error y se interrumpió el simulador. Revisá la consola para más detalles."
    );
  }
}

// ============================================================
// Funciones auxiliares (muestran manejo de arrays / condicionales)
// ============================================================

/**
 * Devuelve productos de una categoría dada (case-insensitive).
 */
function filtrarPorCategoria(categoriaBuscada) {
  const cat = String(categoriaBuscada || "").toLowerCase();
  const resultado = [];
  for (let i = 0; i < catalogo.length; i++) {
    if (catalogo[i].categoria.toLowerCase() === cat) {
      resultado.push(catalogo[i]);
    }
  }
  return resultado;
}

/**
 * Busca un producto por nombre (parcial). Devuelve array con coincidencias.
 */
function buscarProductoPorNombre(texto) {
  const q = String(texto || "").toLowerCase();
  return catalogo.filter((p) => p.nombre.toLowerCase().includes(q));
}

// ============================================================
// Invocación automática al cargar el script
// ============================================================
runSimulador();

// Nota para corrección:
// - Se emplean prompts/alerts/confirms con mensajes claros y saltos de línea.
// - Se usan variables, constantes, arrays, condicionales (if) y ciclos (for/while).
// - Hay al menos 3 funciones con patrón E->P->S e invocaciones explícitas.
// - La salida principal se realiza por consola con tabla y alert de total.
// ============================================================
