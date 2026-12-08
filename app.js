const CLAVES = {
  USUARIOS: "galeria_usuarios_guardados",
  OBRAS: "galeria_obras_guardadas",
  BOLSA: "galeria_bolsa_guardada",
  SESION: "galeria_sesion_activa"
};

const OBRAS_INICIALES = [
  { titulo: "Monalisa", autor: "Leonardo da Vinci", fecha: 1503, maytec: "Oleo sobre tabla de alamo", estilo: "Sfumato", precio: 1000000 },
  { titulo: "La noche estrellada", autor: "Vincent Van Gogh", fecha: 1889, maytec: "Oleo sobre lienzo", estilo: "Impasto", precio: 80000 },
  { titulo: "La Creacion de las Aves", autor: "Remedios Varo", fecha: 1957, maytec: "Oleo sobre masonite", estilo: "Oleo", precio: 250000 },
  { titulo: "Vampiros Vegetarianos", autor: "Remedios Varo", fecha: 1962, maytec: "Oleo sobre lienzo", estilo: "Oleo con pincelada fina", precio: 3000000 },
  { titulo: "Visita Inesperada", autor: "Remedios Varo", fecha: 1958, maytec: "Oleo sobre masonite", estilo: "Oleo", precio: 20000 },
  { titulo: "Cazadora de Astros", autor: "Remedios Varo", fecha: 1956, maytec: "Cartulina", estilo: "Gouache y tinta", precio: 1500000 },
  { titulo: "Fenomeno de Ingravidez", autor: "Remedios Varo", fecha: 1963, maytec: "Oleo sobre masonite", estilo: "Oleo", precio: 400000 },
  { titulo: "Retrato de Max Ernst", autor: "Leonora Carrington", fecha: 1939, maytec: "Oleo sobre lienzo", estilo: "Oleo", precio: 40000 },
  { titulo: "Campbell's Soup Cans", autor: "Andy Warhol", fecha: 1962, maytec: "Lienzo", estilo: "Polimero sintetico", precio: 60000 },
  { titulo: "El Violinista", autor: "Georges Braque", fecha: 1912, maytec: "Oleo sobre lienzo", estilo: "Oleo", precio: 500000 }
];

const CANTIDAD_INICIAL = OBRAS_INICIALES.length;

let usuarios = JSON.parse(localStorage.getItem(CLAVES.USUARIOS)) || [
  { user: "admin", pass: "3E", intentos: 0 }
];

let obras = JSON.parse(localStorage.getItem(CLAVES.OBRAS));
if (!Array.isArray(obras) || obras.length === 0) {
  obras = OBRAS_INICIALES.map(o => ({ ...o }));
  localStorage.setItem(CLAVES.OBRAS, JSON.stringify(obras));
}

let bolsa = JSON.parse(localStorage.getItem(CLAVES.BOLSA)) || [];
let usuarioActivo = localStorage.getItem(CLAVES.SESION) || "";

function guardarUsuarios() {
  localStorage.setItem(CLAVES.USUARIOS, JSON.stringify(usuarios));
}

function guardarObras() {
  localStorage.setItem(CLAVES.OBRAS, JSON.stringify(obras));
}

function guardarBolsa() {
  localStorage.setItem(CLAVES.BOLSA, JSON.stringify(bolsa));
  actualizarContadoresBolsa();
}

function actualizarContadoresBolsa() {
  document.querySelectorAll("[data-contador-bolsa]").forEach(el => {
    el.innerText = bolsa.length;
  });
  const infoBolsa = document.getElementById("infoBolsa");
  if (infoBolsa) {
    infoBolsa.innerText = "Obras en la bolsa: " + bolsa.length;
  }
}

function formatearPrecio(monto) {
  const num = Number(monto) || 0;
  return "$" + num.toLocaleString("es-MX") + " MXN";
}

/* ---------------- AUTENTICACIÓN Y USUARIOS ---------------- */

function eliminarUsuario(nombreUsuario) {
  if (nombreUsuario.toLowerCase() === "admin") {
    alert("El usuario 'admin' principal no se puede eliminar.");
    return;
  }
  if (confirm(`¿Seguro que deseas eliminar al usuario '${nombreUsuario}'?`)) {
    usuarios = usuarios.filter(u => u.user.toLowerCase() !== nombreUsuario.toLowerCase());
    guardarUsuarios();
    mostrarUsuariosGuardados();

    const loginInput = document.getElementById("loginUser");
    if (loginInput && loginInput.value.toLowerCase() === nombreUsuario.toLowerCase()) {
      loginInput.value = "";
      actualizarContadorIntentos();
    }

    const msg = document.getElementById("msgRegistro");
    if (msg) {
      msg.style.color = "#ffcc00";
      msg.innerText = `Usuario '${nombreUsuario}' eliminado.`;
    }
  }
}

function mostrarUsuariosGuardados() {
  const contenedor = document.getElementById("contenedorUsuarios");
  if (!contenedor) return;
  contenedor.innerHTML = "";

  usuarios.forEach(u => {
    const tag = document.createElement("span");
    tag.className = "tag-user";

    const nombreSpan = document.createElement("span");
    nombreSpan.className = "tag-user-name";
    nombreSpan.innerText = u.intentos >= 5 ? `🔒 ${u.user} (Bloqueado)` : `👤 ${u.user}`;
    nombreSpan.title = "Seleccionar usuario";
    nombreSpan.onclick = () => {
      const loginInput = document.getElementById("loginUser");
      if (loginInput) {
        loginInput.value = u.user;
        actualizarContadorIntentos();
      }
    };
    tag.appendChild(nombreSpan);

    if (u.user.toLowerCase() !== "admin") {
      const btnDel = document.createElement("button");
      btnDel.type = "button";
      btnDel.className = "btn-del-user";
      btnDel.innerText = "✖";
      btnDel.title = `Eliminar usuario ${u.user}`;
      btnDel.onclick = e => {
        e.stopPropagation();
        eliminarUsuario(u.user);
      };
      tag.appendChild(btnDel);
    }

    contenedor.appendChild(tag);
  });
}

function actualizarContadorIntentos() {
  const span = document.getElementById("intentosRestantes");
  const loginInput = document.getElementById("loginUser");
  if (!span || !loginInput) return;

  const uInput = loginInput.value.trim() || "admin";
  const cuenta = usuarios.find(item => item.user.toLowerCase() === uInput.toLowerCase());
  span.innerText = cuenta ? Math.max(0, 5 - cuenta.intentos) : 5;
}

function generarPassAleatoria() {
  const caracteres = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789@#$!";
  let passGenerada = "";
  for (let i = 0; i < 8; i++) {
    passGenerada += caracteres.charAt(Math.floor(Math.random() * caracteres.length));
  }
  const inputRegPass = document.getElementById("regPass");
  if (inputRegPass) inputRegPass.value = passGenerada;
}

function registrarUsuario() {
  const u = document.getElementById("regUser").value.trim();
  const p = document.getElementById("regPass").value.trim();
  const msg = document.getElementById("msgRegistro");

  if (!u || !p) {
    msg.style.color = "#ffcc00";
    msg.innerText = "Por favor, escribe un usuario y genera una contraseña.";
    return;
  }

  const existe = usuarios.some(item => item.user.toLowerCase() === u.toLowerCase());
  if (existe) {
    msg.style.color = "#ff4d4d";
    msg.innerText = "Ese nombre de usuario ya existe.";
    return;
  }

  usuarios.push({ user: u, pass: p, intentos: 0 });
  guardarUsuarios();
  mostrarUsuariosGuardados();

  msg.style.color = "#4dff88";
  msg.innerText = `¡Usuario '${u}' guardado con éxito! Guarda tu contraseña: ${p}`;

  document.getElementById("loginUser").value = u;
  document.getElementById("regUser").value = "";
  document.getElementById("regPass").value = "";
  actualizarContadorIntentos();
}

function entrar() {
  let uInput = document.getElementById("loginUser").value.trim();
  const pInput = document.getElementById("pass").value;
  const msg = document.getElementById("msgLogin");

  if (uInput === "") uInput = "admin";

  const cuenta = usuarios.find(item => item.user.toLowerCase() === uInput.toLowerCase());

  if (!cuenta) {
    msg.style.color = "#ff4d4d";
    msg.innerText = "Usuario no encontrado.";
    return;
  }

  if (cuenta.intentos >= 5) {
    msg.style.color = "#ff4d4d";
    msg.innerText = `Intentos agotados para '${cuenta.user}', ACCESO DENEGADO.`;
    document.getElementById("intentosRestantes").innerText = 0;
    return;
  }

  if (pInput === cuenta.pass) {
    cuenta.intentos = 0;
    guardarUsuarios();
    mostrarUsuariosGuardados();

    usuarioActivo = cuenta.user;
    localStorage.setItem(CLAVES.SESION, usuarioActivo);
    activarVistaMenu(usuarioActivo);
  } else {
    cuenta.intentos++;
    guardarUsuarios();
    mostrarUsuariosGuardados();

    const restantes = 5 - cuenta.intentos;
    document.getElementById("intentosRestantes").innerText = restantes;
    msg.style.color = "#ff4d4d";
    msg.innerText = cuenta.intentos >= 5
      ? `Intentos agotados para '${cuenta.user}', ACCESO DENEGADO.`
      : `Contraseña Incorrecta. Te quedan ${restantes} intentos.`;
  }
}

function activarVistaMenu(nombre) {
  const loginBox = document.getElementById("login");
  const menuBox = document.getElementById("menu");
  const bienvenida = document.getElementById("bienvenidaUsuario");
  if (loginBox) loginBox.classList.add("hidden");
  if (menuBox) menuBox.classList.remove("hidden");
  if (bienvenida) bienvenida.innerText = `Bienvenido, ${nombre}`;
  actualizarContadoresBolsa();
}

function salir() {
  alert("Saliendo de la galería. ¡Hasta pronto!");
  usuarioActivo = "";
  localStorage.removeItem(CLAVES.SESION);

  ["menu", "agregar", "servicio", "eliminar"].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.classList.add("hidden");
  });

  const loginBox = document.getElementById("login");
  if (loginBox) loginBox.classList.remove("hidden");
  const passInput = document.getElementById("pass");
  if (passInput) passInput.value = "";
  const msgLogin = document.getElementById("msgLogin");
  if (msgLogin) msgLogin.innerText = "";
}

/* ---------------- NAVEGACIÓN EN INDEX Y OBRAS ---------------- */

function mostrar(id) {
  document.getElementById("menu").classList.add("hidden");
  document.getElementById(id).classList.remove("hidden");
  if (id === "eliminar") pintarMisObras();
}

function volver() {
  ["agregar", "servicio", "eliminar"].forEach(x => {
    const el = document.getElementById(x);
    if (el) el.classList.add("hidden");
  });
  const menuEl = document.getElementById("menu");
  if (menuEl) menuEl.classList.remove("hidden");
  actualizarContadoresBolsa();
}

function agregarObra() {
  const msg = document.getElementById("msgAgregar");
  if (obras.length >= 20) {
    alert("La galería está llena.");
    return;
  }

  const autor = document.getElementById("autor").value.trim();
  const titulo = document.getElementById("titulo").value.trim();
  const maytec = document.getElementById("maytec").value.trim();
  const estilo = document.getElementById("estilo").value.trim();
  const fecha = parseInt(document.getElementById("fecha").value, 10);
  const precio = parseInt(document.getElementById("precio").value, 10);

  if (!autor || !titulo || !maytec || !estilo || Number.isNaN(fecha) || Number.isNaN(precio)) {
    msg.style.color = "#ffcc00";
    msg.innerText = "Completa todos los campos de la obra antes de agregar.";
    return;
  }

  const o = { autor, titulo, maytec, estilo, fecha, precio };
  obras.push(o);
  guardarObras();

  msg.style.color = "#4dff88";
  msg.innerText = `Felicitaciones ${o.autor}, tu obra ${o.titulo}, de estilo ${o.estilo}, del año ${o.fecha} ha sido agregada con un precio de $${o.precio} pesos.`;

  ["autor", "titulo", "maytec", "estilo", "fecha", "precio"].forEach(id => {
    document.getElementById(id).value = "";
  });
}

function tabla(arr, inicio = 0) {
  let h = "<table><thead><tr><th>#</th><th>Título</th><th>Autor</th><th>Año</th><th>Material</th><th>Estilo</th><th>Precio</th></tr></thead><tbody>";
  arr.forEach((o, i) => {
    h += `<tr>
      <td>${i + inicio + 1}</td>
      <td><strong>${o.titulo}</strong></td>
      <td>${o.autor}</td>
      <td>${o.fecha}</td>
      <td>${o.maytec}</td>
      <td>${o.estilo}</td>
      <td>${formatearPrecio(o.precio)}</td>
    </tr>`;
  });
  return h + "</tbody></table>";
}

function pintarMisObras() {
  const cont = document.getElementById("tablaMisObras");
  if (!cont) return;
  const mis = obras.slice(CANTIDAD_INICIAL);
  if (mis.length === 0) {
    cont.innerHTML = "<p>No has agregado ninguna obra.</p>";
    return;
  }
  cont.innerHTML = tabla(mis);
}

function eliminarObra() {
  const msg = document.getElementById("msgEliminar");
  const n = parseInt(document.getElementById("numEliminar").value, 10);
  const total = obras.length - CANTIDAD_INICIAL;

  if (Number.isNaN(n) || n < 1 || n > total) {
    msg.style.color = "#ff4d4d";
    msg.innerText = "Número fuera de rango.";
    return;
  }

  const idx = (n - 1) + CANTIDAD_INICIAL;
  const t = obras[idx].titulo;
  obras.splice(idx, 1);
  guardarObras();

  msg.style.color = "#4dff88";
  msg.innerText = `Obra eliminada con éxito: ${t}`;
  document.getElementById("numEliminar").value = "";
  pintarMisObras();
}

function verSolucion() {
  const s = [
    "",
    "Para adquirir una obra, vaya a la sección 'Galería' y haga clic en 'Comprar'.",
    "Para publicar su obra, debe registrarse como artista y usar el formulario 'Subir Obra'.",
    "Puede eliminar una obra desde su 'Perfil de Artista', en la sección 'Mis Obras'. (Opción 4 del menú principal).",
    "Investigue precios de obras similares en la plataforma y considere la calidad y tamaño de su obra.",
    "Revise nuestra 'Guía de Estilos' que tiene ejemplos y descripciones detalladas en el sitio web oficial.",
    "Asegúrese de que su archivo no exceda el límite de tamaño y de que el formato sea JPG o PNG."
  ];
  const prob = parseInt(document.getElementById("prob").value, 10);
  document.getElementById("solucion").innerText = "*** Solución Sugerida ***\n" + (s[prob] || "");
}

/* ---------------- CATÁLOGO Y BOLSA ---------------- */

function pintarGaleria() {
  const cont = document.getElementById("tablaGaleria");
  if (cont) cont.innerHTML = tabla(obras);
}

function agregarBolsa() {
  if (bolsa.length >= 10) {
    alert("La bolsa está llena (Max. 10)");
    return;
  }
  const n = parseInt(document.getElementById("numBolsa").value, 10);
  if (!Number.isNaN(n) && n >= 1 && n <= obras.length) {
    bolsa.push(obras[n - 1]);
    guardarBolsa();
    alert(`'${obras[n - 1].titulo}' añadida a la bolsa.`);
    document.getElementById("numBolsa").value = "";
  } else {
    alert("Número inválido.");
  }
}

function verBolsa() {
  const cont = document.getElementById("tablaBolsa");
  if (!cont) return;
  if (bolsa.length === 0) {
    cont.innerHTML = "<p>Bolsa vacía</p>";
    return;
  }
  cont.innerHTML = "<h3>--- OBRAS EN LA BOLSA ---</h3>" + tabla(bolsa);
}

function renderizarPaginaCarrito() {
  const cont = document.getElementById("listaCarrito");
  const resumen = document.getElementById("resumenCarrito");
  if (!cont || !resumen) return;

  if (bolsa.length === 0) {
    cont.innerHTML = "<p>Tu bolsa está vacía. Agrega obras desde el catálogo.</p>";
    resumen.innerText = "Total de obras: 0 / 10 | Subtotal: $0 MXN";
    return;
  }

  cont.innerHTML = tabla(bolsa);
  const totalPrecio = bolsa.reduce((acc, item) => acc + (Number(item.precio) || 0), 0);
  resumen.innerText = `Total de obras: ${bolsa.length} / 10 | Subtotal: ${formatearPrecio(totalPrecio)}`;
}

function quitarUltimaBolsa() {
  if (bolsa.length === 0) {
    alert("La bolsa ya está vacía.");
    return;
  }
  const quitada = bolsa.pop();
  guardarBolsa();
  renderizarPaginaCarrito();
  alert(`Se quitó '${quitada.titulo}' de la bolsa.`);
}

function vaciarBolsa() {
  if (bolsa.length === 0) return;
  if (confirm("¿Deseas vaciar toda la bolsa?")) {
    bolsa = [];
    guardarBolsa();
    renderizarPaginaCarrito();
  }
}

/* ---------------- INICIALIZACIÓN POR PÁGINA ---------------- */

document.addEventListener("DOMContentLoaded", () => {
  actualizarContadoresBolsa();

  const pagina = document.body.dataset.pagina;
  if (pagina === "index") {
    mostrarUsuariosGuardados();
    actualizarContadorIntentos();
    if (usuarioActivo) {
      activarVistaMenu(usuarioActivo);
    }
  } else if (pagina === "catalogo") {
    pintarGaleria();
  } else if (pagina === "carrito") {
    renderizarPaginaCarrito();
  }
});