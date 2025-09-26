// Lista de Tareas 
const readline = require("readline");
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function ask(prompt) {
  return new Promise((resolve) => {
    rl.question(prompt, (answer) => resolve(answer));
  });
}

// -----------------------------
// Constantes y mapeos
// -----------------------------
const ESTADOS = {
  1: "Pendiente",
  2: "En curso",
  3: "Terminada",
  4: "Cancelada",
};
const ESTADOS_KEYS = ["Pendiente", "En curso", "Terminada", "Cancelada"];

const DIFICULTADES_NUM = {
  1: "Fácil",
  2: "Medio",
  3: "Difícil",
};
const DIFICULTADES_STARS = {
  1: "⭐",
  2: "⭐⭐",
  3: "⭐⭐⭐",
};

// -----------------------------
// Modelo Tarea
// -----------------------------
class Tarea {
  constructor(titulo, descripcion = "", estado = "Pendiente", vencimiento = null, dificultad = 1) {
    this.titulo = titulo;
    this.descripcion = descripcion;
    this.estado = estado; // string: Pendiente / En curso / Terminada / Cancelada
    this.creacion = new Date();
    this.ultimaEdicion = new Date(this.creacion.getTime()); // por defecto igual a creacion
    this.vencimiento = vencimiento ? new Date(vencimiento) : null;
    this.dificultad = Number(dificultad) || 1; // 1,2,3
  }

  mostrarResumen(indexLabel = "") {
    const vencTxt = this.vencimiento ? formatDate(this.vencimiento) : "Sin datos";
    const difTxt = DIFICULTADES_NUM[this.dificultad] ? `${DIFICULTADES_NUM[this.dificultad]} ${DIFICULTADES_STARS[this.dificultad] || ""}` : "+--";
    console.log(`${indexLabel}${this.titulo} - ${this.estado} - ${difTxt} - Venc: ${vencTxt}`);
  }

  mostrarDetalle() {
    const vencTxt = this.vencimiento ? formatDate(this.vencimiento) : "Sin datos";
    const difTxt = DIFICULTADES_NUM[this.dificultad] ? `${DIFICULTADES_NUM[this.dificultad]} ${DIFICULTADES_STARS[this.dificultad] || ""}` : "+--";
    console.log("\n===== DETALLE DE TAREA =====\n");
    console.log("Título:      " + this.titulo);
    console.log("Descripción: " + (this.descripcion && this.descripcion.trim() !== "" ? this.descripcion : "(sin descripción)"));
    console.log("Estado:      " + (this.estado || "(sin datos)"));
    console.log("Dificultad:  " + difTxt);
    console.log("Vencimiento: " + vencTxt);
    console.log("Creación:    " + formatDateTime(this.creacion));
    console.log("Últ. Edición:" + (this.ultimaEdicion ? " " + formatDateTime(this.ultimaEdicion) : " (igual que creación)"));
    console.log("\n[E] Editar | [0] Volver");
  }

  actualizarUltimaEdicion() {
    this.ultimaEdicion = new Date();
  }
}

// -----------------------------
// Utiles de formato
// -----------------------------
function pad2(n) {
  return n < 10 ? "0" + n : "" + n;
}
function formatDate(date) {
  return pad2(date.getDate()) + "/" + pad2(date.getMonth() + 1) + "/" + date.getFullYear();
}
function formatDateTime(date) {
  return formatDate(date) + " " + pad2(date.getHours()) + ":" + pad2(date.getMinutes());
}
function parseDateInput(input) {
  // espera YYYY-MM-DD o dd/mm/YYYY, intenta parsear con Date
  if (!input) return null;
  input = input.trim();
  if (input === "") return null;
  // si tiene guiones YYYY-MM-DD
  if (/^\d{4}-\d{2}-\d{2}$/.test(input)) {
    const d = new Date(input + "T00:00:00");
    if (!isNaN(d)) return d;
  }
  // si tiene formato dd/mm/YYYY
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(input)) {
    const parts = input.split("/");
    const d = new Date(parts[2], Number(parts[1]) - 1, parts[0]);
    if (!isNaN(d)) return d;
  }
  const d = new Date(input);
  if (!isNaN(d)) return d;
  return null;
}

let tareas = [];
let cantidadTareas = 0;

// Para demo, pre cargo algunas tareas
(function precargar() {
  const a1 = new Tarea("Aprender HTML", "Es el primer paso para ser web dev.", "Pendiente", "2023-06-30", 1);
  const a2 = new Tarea("Aprender CSS", "Estilos y layout.", "En curso", "2023-07-10", 2);
  const a3 = new Tarea("Aprender JavaScript", "Lógica y DOM.", "Pendiente", null, 2);
  const a4 = new Tarea("Aprender React", "SPA y componentes.", "Terminada", null, 3);

  tareas[cantidadTareas] = a1; cantidadTareas++;
  tareas[cantidadTareas] = a2; cantidadTareas++;
  tareas[cantidadTareas] = a3; cantidadTareas++;
  tareas[cantidadTareas] = a4; cantidadTareas++;
})();

async function main() {
  console.clear();
  console.log("=== ToDo CLI — ChatGPT Edición ===\n");
  let salir = false;
  while (!salir) {
    console.log("\n¡Hola Olivia!\n");
    console.log("¿Qué deseas hacer?\n");
    console.log("[1] Ver Mis Tareas.");
    console.log("[2] Buscar una Tarea.");
    console.log("[3] Agregar una Tarea.");
    console.log("[0] Salir.\n");

    const opcion = (await ask("> ")).trim();

    switch (opcion) {
      case "1":
        await menuVerTareas();
        break;
      case "2":
        await menuBuscar();
        break;
      case "3":
        await menuAgregar();
        break;
      case "0":
        salir = true;
        break;
      default:
        console.log("Opción inválida. Ingresá una opción del menú.");
    }
  }

  console.log("Hasta luego!");
  rl.close();
  process.exit(0);
}

// -----------------------------
// Menu: Ver Mis Tareas (submenú)
// -----------------------------
async function menuVerTareas() {
  let volver = false;
  while (!volver) {
    console.log("\n¿Qué tareas deseas ver?\n");
    console.log("[1] Todas");
    console.log("[2] Pendientes");
    console.log("[3] En curso");
    console.log("[4] Terminadas");
    console.log("[0] Volver\n");

    const op = (await ask("> ")).trim();
    switch (op) {
      case "1":
        await listadoYSeleccion("Todas");
        break;
      case "2":
        await listadoYSeleccion("Pendiente");
        break;
      case "3":
        await listadoYSeleccion("En curso");
        break;
      case "4":
        await listadoYSeleccion("Terminada");
        break;
      case "0":
        volver = true;
        break;
      default:
        console.log("Opción inválida. Elegí una opción del submenú.");
    }
  }
}

// -----------------------------
// Muestra listado según filtro y permite seleccionar para ver detalle
// filtro: "Todas" o nombre de estado exacto (Pendiente, En curso, Terminada, Cancelada)
// -----------------------------
async function listadoYSeleccion(filtro) {
  console.log("\nEstas son tus tareas:\n");
  let indices = [];
  let cntIdx = 0;
  for (let i = 0; i < cantidadTareas; i++) {
    if (filtro === "Todas" || tareas[i].estado === filtro) {
      indices[cntIdx] = i;
      cntIdx++;
    }
  }

  if (cntIdx === 0) {
    console.log("No hay tareas que coincidan con el filtro.");
    return;
  }

  // Mostrar en orden de indices construidos:
  for (let j = 0; j < cntIdx; j++) {
    const realIdx = indices[j];
    const label = "[" + (j + 1) + "] ";
    tareas[realIdx].mostrarResumen(label);
  }

  console.log("\n¿Deseas ver los detalles de alguna?");
  console.log("Introduce el número para verla o 0 para volver.");

  while (true) {
    const entrada = (await ask("> ")).trim();
    if (entrada === "0") return;
    const num = Number(entrada);
    if (!Number.isInteger(num) || num < 1 || num > cntIdx) {
      console.log("Opción inválida. Ingresá un número de la lista o 0 para volver.");
      continue;
    }
    const seleccionadoRealIdx = indices[num - 1];
    await menuDetalleTarea(seleccionadoRealIdx);
    // una vez que vuelve del detalle, regresar al listado (según spec)
    console.log("\nVolviendo al listado...");
    // reimprimir el listado para que la persona pueda elegir otra o 0.
    for (let j = 0; j < cntIdx; j++) {
      const realIdx = indices[j];
      const label = "[" + (j + 1) + "] ";
      tareas[realIdx].mostrarResumen(label);
    }
    console.log("\nIntroduce el número para verla o 0 para volver.");
  }
}

// -----------------------------
// Menu Detalle de una tarea
// idx: indice real en tareas[]
// -----------------------------
async function menuDetalleTarea(idx) {
  if (idx < 0 || idx >= cantidadTareas) {
    console.log("Tarea inválida.");
    return;
  }
  const tarea = tareas[idx];
  tarea.mostrarDetalle();

  while (true) {
    const entrada = (await ask("> ")).trim().toUpperCase();
    if (entrada === "0") return;
    if (entrada === "E") {
      await menuEditarTarea(idx);
      console.log("\n¡Datos guardados!");
      // mostrar detalle actualizado
      tarea.mostrarDetalle();
      // seguir en detalle hasta que el usuario presione 0
      continue;
    }
    console.log("Opción inválida. Presiona E para editar o 0 para volver.");
  }
}

// -----------------------------
// Menu Edición de tarea
// - No se puede editar fecha de creación
// - Dejar en blanco => mantiene valor
// - Escribir un espacio (" ") => borra el valor (lo deja vacío/null)
// - Actualiza ultimaEdicion
// -----------------------------
async function menuEditarTarea(idx) {
  const tarea = tareas[idx];
  console.log(`\nEstas editando la tarea: ${tarea.titulo}\n`);
  console.log("- Si deseas mantener los valores de un atributo, simplemente dejalo en blanco.");
  console.log("- Si deseas dejar en blanco un atributo, escribe un espacio (un solo espacio) para borrarlo.");
  console.log("");

  // 1) Título (obligatorio no vacío al final)
  let nuevoTitulo = await ask("1. Título (Enter = mantener): ");
  if (nuevoTitulo === "") {
    // mantener
  } else if (nuevoTitulo === " ") {
    // borrar: no permitimos título vacío final - avisamos y mantenemos
    console.log("No es posible dejar el título vacío. Se mantiene el anterior.");
  } else {
    // validar máximo 100 caracteres
    if (nuevoTitulo.length > 100) {
      console.log("El título tiene > 100 caracteres. Se truncará a 100.");
      nuevoTitulo = nuevoTitulo.slice(0, 100);
    }
    tarea.titulo = nuevoTitulo;
  }

  // 2) Descripción
  let nuevaDesc = await ask("2. Descripción (Enter = mantener / espacio = borrar): ");
  if (nuevaDesc === "") {
    // mantener
  } else if (nuevaDesc === " ") {
    tarea.descripcion = "";
  } else {
    if (nuevaDesc.length > 500) {
      console.log("La descripción tiene > 500 caracteres. Se truncará a 500.");
      nuevaDesc = nuevaDesc.slice(0, 500);
    }
    tarea.descripcion = nuevaDesc;
  }

  // 3) Estado -> mostrar opciones
  console.log("3. Estado ([1] Pendiente / [2] En curso / [3] Terminada / [4] Cancelada) (Enter = mantener)");
  let entradaEstado = (await ask("Ingrese número de estado: ")).trim();
  if (entradaEstado === "") {
    // mantener
  } else if (["1", "2", "3", "4"].indexOf(entradaEstado) !== -1) {
    tarea.estado = ESTADOS[entradaEstado];
  } else if (entradaEstado === " ") {
    // borrar estado (no recomendado), lo dejamos como Pendiente por defecto
    tarea.estado = "Pendiente";
  } else {
    console.log("Entrada de estado inválida. Se mantiene el valor anterior.");
  }

  // 4) Dificultad -> [1]/[2]/[3]
  console.log("4. Dificultad ([1] Fácil / [2] Medio / [3] Difícil) (Enter = mantener)");
  let entradaDif = (await ask("Ingrese número de dificultad: ")).trim();
  if (entradaDif === "") {
    // mantener
  } else if (["1", "2", "3"].indexOf(entradaDif) !== -1) {
    tarea.dificultad = Number(entradaDif);
  } else if (entradaDif === " ") {
    // borrar -> dejamos default 1
    tarea.dificultad = 1;
  } else {
    console.log("Entrada de dificultad inválida. Se mantiene el valor anterior.");
  }

  // 5) Vencimiento (puede ser vacío)
  console.log("5. Vencimiento (formatos: YYYY-MM-DD o DD/MM/YYYY) (Enter = mantener / espacio = borrar)");
  let entradaVenc = (await ask("Vencimiento: ")).trim();
  if (entradaVenc === "") {
    // mantener
  } else if (entradaVenc === " ") {
    tarea.vencimiento = null;
  } else {
    const pd = parseDateInput(entradaVenc);
    if (pd) {
      tarea.vencimiento = pd;
    } else {
      console.log("Formato de fecha inválido. Se mantiene el valor anterior.");
    }
  }

  // Actualizar última edición
  tarea.actualizarUltimaEdicion();
  console.log("\n¡Datos guardados!");
  await ask("Presiona Enter para continuar...");
  return;
}

async function menuBuscar() {
  console.log("\nBuscar una tarea por título (ingresa palabra o frase).");
  const texto = (await ask("> ")).trim();
  if (texto === "") {
    console.log("Búsqueda vacía. Volviendo al menú principal...");
    return;
  }

  // construir indices de matches sin push
  let indices = [];
  let cntIdx = 0;
  for (let i = 0; i < cantidadTareas; i++) {
    if (tareas[i].titulo.toLowerCase().includes(texto.toLowerCase())) {
      indices[cntIdx] = i;
      cntIdx++;
    }
  }

  if (cntIdx === 0) {
    console.log("No se encontraron tareas que coincidan con la búsqueda.");
    return;
  }

  console.log("\nResultados:");
  for (let j = 0; j < cntIdx; j++) {
    const realIdx = indices[j];
    const label = "[" + (j + 1) + "] ";
    tareas[realIdx].mostrarResumen(label);
  }

  console.log("\nIntroduce el número para ver detalle o 0 para volver.");

  while (true) {
    const entrada = (await ask("> ")).trim();
    if (entrada === "0") return;
    const num = Number(entrada);
    if (!Number.isInteger(num) || num < 1 || num > cntIdx) {
      console.log("Opción inválida. Ingresá un número de la lista o 0 para volver.");
      continue;
    }
    const seleccionadoRealIdx = indices[num - 1];
    await menuDetalleTarea(seleccionadoRealIdx);
    // Al volver del detalle, regresar al resultado de búsqueda
    console.log("\nVolviendo a resultados de búsqueda...");
    for (let j = 0; j < cntIdx; j++) {
      const realIdx = indices[j];
      const label = "[" + (j + 1) + "] ";
      tareas[realIdx].mostrarResumen(label);
    }
    console.log("\nIntroduce el número para ver detalle o 0 para volver.");
  }
}

// -----------------------------
// Menu Agregar tarea (formulario)
// - Debe permitir ingresar cada atributo por separado
// - Para estado y dificultad, dar opciones acotadas
// - Fecha de vencimiento opcional
// -----------------------------
async function menuAgregar() {
  console.log("\n=== Agregar nueva tarea ===\n");
  let titulo = (await ask("Título (obligatorio): ")).trim();
  while (titulo === "") {
    console.log("El título no puede estar vacío.");
    titulo = (await ask("Título (obligatorio): ")).trim();
  }
  if (titulo.length > 100) {
    console.log("El título excede 100 caracteres. Se truncará.");
    titulo = titulo.slice(0, 100);
  }

  let descripcion = await ask("Descripción (opcional): ");
  if (descripcion.length > 500) {
    console.log("La descripción excede 500 caracteres. Se truncará.");
    descripcion = descripcion.slice(0, 500);
  }

  console.log("Estado: [1] Pendiente / [2] En curso / [3] Terminada / [4] Cancelada (Enter = Pendiente)");
  let entradaEstado = (await ask("Ingrese número de estado: ")).trim();
  let estado = "Pendiente";
  if (entradaEstado === "") {
    estado = "Pendiente";
  } else if (["1", "2", "3", "4"].indexOf(entradaEstado) !== -1) {
    estado = ESTADOS[entradaEstado];
  } else {
    console.log("Estado inválido. Se usará 'Pendiente' por defecto.");
    estado = "Pendiente";
  }

  console.log("Dificultad: [1] Fácil / [2] Medio / [3] Difícil (Enter = 1)");
  let entradaDif = (await ask("Ingrese número de dificultad: ")).trim();
  let dificultad = 1;
  if (entradaDif === "") {
    dificultad = 1;
  } else if (["1", "2", "3"].indexOf(entradaDif) !== -1) {
    dificultad = Number(entradaDif);
  } else {
    console.log("Dificultad inválida. Se usará 'Fácil' por defecto.");
    dificultad = 1;
  }

  let entradaVenc = (await ask("Vencimiento (YYYY-MM-DD o DD/MM/YYYY) (opcional): ")).trim();
  let venc = null;
  if (entradaVenc === "") {
    venc = null;
  } else {
    const pd = parseDateInput(entradaVenc);
    if (pd) venc = pd;
    else {
      console.log("Fecha inválida. Se guardará sin vencimiento.");
      venc = null;
    }
  }

  const nueva = new Tarea(titulo, descripcion, estado, venc, dificultad);
  tareas[cantidadTareas] = nueva;
  cantidadTareas++;
  console.log("\nTarea guardada con éxito.");
  await ask("Presiona Enter para volver al menú principal...");
}

// -----------------------------
// Iniciar aplicación
// -----------------------------
main();
