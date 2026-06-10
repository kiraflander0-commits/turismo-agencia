// Datos iniciales
let paquetes = [
    { id: 1, nombre: "Aventura Machu Picchu", destino: "Machu Picchu", duracion: 4, precio: 450, imagen: "https://images.pexels.com/photos/417074/pexels-photo-417074.jpeg?auto=compress&cs=tinysrgb&w=400" },
    { id: 2, nombre: "Premium Inca", destino: "Machu Picchu", duracion: 6, precio: 680, imagen: "https://images.pexels.com/photos/1658967/pexels-photo-1658967.jpeg?auto=compress&cs=tinysrgb&w=400" },
    { id: 3, nombre: "Todo Incluido Cancún", destino: "Cancún", duracion: 5, precio: 520, imagen: "https://images.pexels.com/photos/1450353/pexels-photo-1450353.jpeg?auto=compress&cs=tinysrgb&w=400" },
    { id: 4, nombre: "Romance en París", destino: "París", duracion: 7, precio: 890, imagen: "https://images.pexels.com/photos/338515/pexels-photo-338515.jpeg?auto=compress&cs=tinysrgb&w=400" }
];

// Inicializar localStorage
function initData() {
    if (!localStorage.getItem("clientes")) {
        // Cliente de ejemplo
        const clientes = [
            { id: 1, nombre: "Juan Pérez", email: "juan@example.com", telefono: "987654321", password: "123456", reservas: [] }
        ];
        localStorage.setItem("clientes", JSON.stringify(clientes));
    }
    if (!localStorage.getItem("paquetes")) {
        localStorage.setItem("paquetes", JSON.stringify(paquetes));
    }
    // Admin por defecto (solo front)
    if (!localStorage.getItem("admin")) {
        localStorage.setItem("admin", JSON.stringify({ user: "admin", pass: "admin123" }));
    }
}

// Helper: obtener cliente logueado
function getLoggedCliente() {
    const logged = sessionStorage.getItem("cliente_logueado");
    return logged ? JSON.parse(logged) : null;
}

// Mostrar dashboard
function cargarDashboard() {
    const cliente = getLoggedCliente();
    if (!cliente) {
        window.location.href = "login.html";
        return;
    }
    document.getElementById("clienteNombre").innerHTML = `Bienvenido, ${cliente.nombre}`;
    
    // Verificar deudas (simulación: si alguna reserva tiene estado "pendiente")
    const tieneDeuda = cliente.reservas.some(r => r.estado === "pendiente");
    document.getElementById("deudaAlert").style.display = tieneDeuda ? "flex" : "none";
    
    // Mostrar paquetes
    const paquetesData = JSON.parse(localStorage.getItem("paquetes"));
    const grid = document.getElementById("paquetesGrid");
    grid.innerHTML = "";
    paquetesData.forEach(p => {
        const card = document.createElement("div");
        card.className = "paquete-card";
        card.innerHTML = `
            <img src="${p.imagen}" alt="${p.nombre}">
            <div class="paquete-info">
                <h3>${p.nombre}</h3>
                <p class="destino">${p.destino} • ${p.duracion} días</p>
                <p class="precio">S/ ${p.precio.toFixed(2)} <span>/ persona</span></p>
                <button class="btn-reservar" data-id="${p.id}" data-nombre="${p.nombre}" data-precio="${p.precio}">Reservar ahora</button>
            </div>
        `;
        grid.appendChild(card);
    });
    
    // Mostrar historial de reservas
    const historial = cliente.reservas || [];
    const tabla = document.getElementById("historialTable");
    if (historial.length === 0) {
        tabla.innerHTML = "<p>No tienes reservas aún.</p>";
    } else {
        let html = `<table><thead><tr><th>Paquete</th><th>Destino</th><th>Fecha viaje</th><th>Personas</th><th>Costo total</th><th>Estado</th></tr></thead><tbody>`;
        historial.forEach(r => {
            const paq = paquetesData.find(p => p.id === r.paquete_id);
            html += `<tr>
                        <td>${paq.nombre}</td>
                        <td>${paq.destino}</td>
                        <td>${r.fecha_viaje}</td>
                        <td>${r.num_personas}</td>
                        <td>S/ ${r.costo_total.toFixed(2)}</td>
                        <td>${r.estado}</td>
                     </tr>`;
        });
        html += `</tbody>`;
        tabla.innerHTML = html;
    }
    
    // Configurar modal
    setupModal();
}

function setupModal() {
    const modal = document.getElementById("modalReserva");
    const closeBtn = document.querySelector(".close");
    const reservarBtns = document.querySelectorAll(".btn-reservar");
    const form = document.getElementById("formReservaModal");
    const numPersonas = document.getElementById("num_personas");
    const resumenDiv = document.getElementById("resumenModal");
    let currentPrecio = 0;
    
    function actualizarResumen() {
        let personas = parseInt(numPersonas.value);
        let total = currentPrecio * personas;
        resumenDiv.innerHTML = `<div class="cost-summary">Total a pagar: S/ ${total.toFixed(2)}</div>`;
    }
    
    reservarBtns.forEach(btn => {
        btn.addEventListener("click", function() {
            const id = this.getAttribute("data-id");
            const nombre = this.getAttribute("data-nombre");
            const precio = parseFloat(this.getAttribute("data-precio"));
            document.getElementById("paquete_id").value = id;
            document.getElementById("paquete_nombre").value = nombre;
            currentPrecio = precio;
            actualizarResumen();
            modal.style.display = "flex";
        });
    });
    
    closeBtn.onclick = () => modal.style.display = "none";
    window.onclick = (e) => { if (e.target == modal) modal.style.display = "none"; };
    numPersonas.addEventListener("input", actualizarResumen);
    
    form.onsubmit = function(e) {
        e.preventDefault();
        const cliente = getLoggedCliente();
        const paqueteId = parseInt(document.getElementById("paquete_id").value);
        const fechaViaje = document.getElementById("fecha_viaje").value;
        const personas = parseInt(numPersonas.value);
        const tipoPago = document.getElementById("tipo_pago").value;
        const paquete = JSON.parse(localStorage.getItem("paquetes")).find(p => p.id === paqueteId);
        const costoTotal = paquete.precio * personas;
        
        const nuevaReserva = {
            id: Date.now(),
            paquete_id: paqueteId,
            fecha_reserva: new Date().toISOString().split("T")[0],
            fecha_viaje: fechaViaje,
            num_personas: personas,
            costo_total: costoTotal,
            estado: "confirmada"
        };
        
        cliente.reservas.push(nuevaReserva);
        // Actualizar en localStorage
        const clientes = JSON.parse(localStorage.getItem("clientes"));
        const index = clientes.findIndex(c => c.id === cliente.id);
        clientes[index] = cliente;
        localStorage.setItem("clientes", JSON.stringify(clientes));
        sessionStorage.setItem("cliente_logueado", JSON.stringify(cliente));
        
        alert("Reserva confirmada. ¡Disfruta tu viaje!");
        modal.style.display = "none";
        cargarDashboard(); // refrescar
    };
}

// Login
if (document.getElementById("loginForm")) {
    initData();
    document.getElementById("loginForm").addEventListener("submit", function(e) {
        e.preventDefault();
        const email = document.getElementById("email").value;
        const password = document.getElementById("password").value;
        const clientes = JSON.parse(localStorage.getItem("clientes"));
        const cliente = clientes.find(c => c.email === email && c.password === password);
        if (cliente) {
            sessionStorage.setItem("cliente_logueado", JSON.stringify(cliente));
            window.location.href = "dashboard.html";
        } else {
            const errorDiv = document.getElementById("errorMsg");
            errorDiv.innerText = "Email o contraseña incorrectos.";
            errorDiv.style.display = "block";
        }
    });
}

// Registro
if (document.getElementById("registerForm")) {
    initData();
    document.getElementById("registerForm").addEventListener("submit", function(e) {
        e.preventDefault();
        const nombre = document.getElementById("nombre").value;
        const email = document.getElementById("email").value;
        const telefono = document.getElementById("telefono").value;
        const password = document.getElementById("password").value;
        const clientes = JSON.parse(localStorage.getItem("clientes"));
        if (clientes.find(c => c.email === email)) {
            const errorDiv = document.getElementById("errorMsg");
            errorDiv.innerText = "El email ya está registrado.";
            errorDiv.style.display = "block";
            return;
        }
        const newId = clientes.length ? Math.max(...clientes.map(c => c.id)) + 1 : 2;
        const nuevoCliente = { id: newId, nombre, email, telefono, password, reservas: [] };
        clientes.push(nuevoCliente);
        localStorage.setItem("clientes", JSON.stringify(clientes));
        sessionStorage.setItem("cliente_logueado", JSON.stringify(nuevoCliente));
        window.location.href = "dashboard.html";
    });
}

// Dashboard
if (window.location.pathname.includes("dashboard.html")) {
    initData();
    cargarDashboard();
    document.getElementById("logoutBtn").addEventListener("click", function() {
        sessionStorage.removeItem("cliente_logueado");
        window.location.href = "login.html";
    });
}

// Admin
if (window.location.pathname.includes("admin.html")) {
    initData();
    // Verificar admin (simple)
    const adminSession = sessionStorage.getItem("admin_logueado");
    if (!adminSession) {
        const pass = prompt("Ingrese contraseña de administrador:");
        if (pass === "admin123") {
            sessionStorage.setItem("admin_logueado", "true");
        } else {
            alert("Acceso denegado");
            window.location.href = "login.html";
        }
    }
    // Cargar estadísticas
    const clientes = JSON.parse(localStorage.getItem("clientes"));
    const totalClientes = clientes.length;
    let totalReservas = 0;
    let totalIngresos = 0;
    clientes.forEach(c => {
        totalReservas += c.reservas.length;
        totalIngresos += c.reservas.reduce((sum, r) => sum + r.costo_total, 0);
    });
    document.getElementById("totalClientes").innerText = totalClientes;
    document.getElementById("totalReservas").innerText = totalReservas;
    document.getElementById("totalIngresos").innerHTML = `S/ ${totalIngresos.toFixed(2)}`;
    
    // Mostrar todas las reservas
    const paquetesData = JSON.parse(localStorage.getItem("paquetes"));
    let html = `<tr><thead><tr><th>Cliente</th><th>Paquete</th><th>Fecha viaje</th><th>Personas</th><th>Costo</th><th>Estado</th></tr></thead><tbody>`;
    clientes.forEach(c => {
        c.reservas.forEach(r => {
            const paq = paquetesData.find(p => p.id === r.paquete_id);
            html += `<tr>
                        <td>${c.nombre}</td>
                        <td>${paq.nombre}</td>
                        <td>${r.fecha_viaje}</td>
                        <td>${r.num_personas}</td>
                        <td>S/ ${r.costo_total.toFixed(2)}</td>
                        <td>${r.estado}</td>
                     </tr>`;
        });
    });
    html += `</tbody>`;
    document.getElementById("adminReservasTable").innerHTML = html;
    
    document.getElementById("adminLogoutBtn").addEventListener("click", function() {
        sessionStorage.removeItem("admin_logueado");
        window.location.href = "login.html";
    });
}