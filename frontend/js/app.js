const API_URL = "http://localhost:3000/api";

const state = {
    token: null,
    usuario: null,
    productos: [],
    categorias: [],
    movimientos: [],
    usuarios: [],
    comercios: []
};

const $ = (id) => document.getElementById(id);

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

function formatMoney(value) {
    return new Intl.NumberFormat("es-AR", {
        style: "currency",
        currency: "ARS"
    }).format(Number(value) || 0);
}

function formatDate(value) {
    if (!value) return "-";

    const date = new Date(value);

    return Number.isNaN(date.getTime())
        ? "-"
        : date.toLocaleString("es-AR");
}

function showMessage(element, message, type = "error") {
    element.textContent = message;
    element.className = `message ${type}`;

    if (element.id === "global-message") {
        setTimeout(() => {
            element.textContent = "";
            element.className = "message";
        }, 5000);
    }
}

function isAdmin() {
    return state.usuario?.rol === "administrador";
}

function isSuperAdmin() {
    return state.usuario?.rol === "superadministrador";
}

function setSession(token, usuario) {
    state.token = token;
    state.usuario = usuario;

    sessionStorage.setItem("mendostock_token", token);
    sessionStorage.setItem("mendostock_usuario", JSON.stringify(usuario));
}

function clearSession() {
    state.token = null;
    state.usuario = null;
    state.usuarios = [];
    state.comercios = [];

    sessionStorage.removeItem("mendostock_token");
    sessionStorage.removeItem("mendostock_usuario");
}

async function apiRequest(endpoint, options = {}) {
    const headers = new Headers(options.headers);
    headers.set("Content-Type", "application/json");

    if (state.token) {
        headers.set("Authorization", `Bearer ${state.token}`);
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers
    });

    const contentType = response.headers.get("content-type") || "";

    const data = contentType.includes("application/json")
        ? await response.json()
        : null;

    if (response.status === 401 && state.token) {
        logout("Tu sesión expiró. Iniciá sesión nuevamente.");
        throw new Error(data?.mensaje || "Sesión expirada.");
    }

    if (!response.ok) {
        throw new Error(data?.mensaje || `Error HTTP ${response.status}`);
    }

    return data;
}

// LOGIN

$("login-form").addEventListener("submit", async (event) => {
    event.preventDefault();

    const message = $("login-message");
    message.textContent = "";

    const comercioValue = $("login-comercio").value.trim();
    const email = $("login-email").value.trim();
    const password = $("login-password").value;

    const credentials = { email, password };

    // El superadministrador inicia sesión sin indicar un comercio.
    if (comercioValue !== "") {
        const comercio_id = Number(comercioValue);

        if (!Number.isInteger(comercio_id) || comercio_id <= 0) {
            showMessage(message, "Ingresá un ID de comercio válido.");
            return;
        }

        credentials.comercio_id = comercio_id;
    }

    try {
        const result = await apiRequest("/auth/login", {
            method: "POST",
            body: JSON.stringify(credentials)
        });

        setSession(result.token, result.usuario);
        $("login-password").value = "";

        await openApplication();

    } catch (error) {
        showMessage(message, error.message);
    }
});

// INICIO Y CIERRE DE SESIÓN

async function refreshProfile() {
    // Obtiene el perfil y el rol vigentes desde la base de datos.
    const usuarioActual = await apiRequest("/auth/perfil");

    state.usuario = usuarioActual;

    sessionStorage.setItem(
        "mendostock_usuario",
        JSON.stringify(usuarioActual)
    );

    return usuarioActual;
}

function applyRolePermissions() {
    $("user-name").textContent = state.usuario.nombre;
    $("user-role").textContent = state.usuario.rol;
    $("user-avatar").textContent =
        state.usuario.nombre.charAt(0).toUpperCase();

    document.querySelectorAll(".admin-only").forEach(element => {
        element.classList.toggle("hidden", !isAdmin());
    });

    document.querySelectorAll(".superadmin-only").forEach(element => {
        element.classList.toggle("hidden", !isSuperAdmin());
    });

    // El superadministrador administra comercios, no inventarios.
   // Solo el superadministrador puede ver el apartado Comercios.
// No modifica los permisos de los demás botones del menú.
document.querySelectorAll(
    '.navigation .nav-link[data-section="comercios"]'
).forEach(element => {
    element.classList.toggle("hidden", !isSuperAdmin());
});

    if (!isAdmin() && $("movement-type").value === "ajuste") {
        $("movement-type").value = "entrada";
    }

    // Si perdió el rol de administrador, sale de la sección Usuarios.
    if (isSuperAdmin()) {
        navigate("comercios");
    } else if (
        !$("section-comercios").classList.contains("hidden") ||
        (!$("section-usuarios").classList.contains("hidden") && !isAdmin())
    ) {
        navigate("dashboard");
    }
}

async function openApplication() {
    // No confiamos en el rol guardado en sessionStorage.
    // Primero consultamos el perfil real en el backend.
    try {
        await refreshProfile();
    } catch (error) {
        logout("No se pudo validar la sesión. Iniciá sesión nuevamente.");
        throw error;
    }

    $("login-view").classList.add("hidden");
    $("app-view").classList.remove("hidden");

    applyRolePermissions();

    await checkConnection();

    if (isSuperAdmin()) {
        navigate("comercios");
        return;
    }

    await loadAllData();
    navigate("dashboard");
}

function logout(message = "") {
    clearSession();

    $("app-view").classList.add("hidden");
    $("login-view").classList.remove("hidden");

    $("global-message").textContent = "";

    if (message) {
        showMessage($("login-message"), message);
    }
}

$("logout-button").addEventListener("click", () => logout());

// CONEXIÓN API

async function checkConnection() {
    const indicator = $("connection-indicator");
    const text = $("connection-text");

    try {
        const response = await fetch(`${API_URL}/estado`);
        const data = await response.json();

        if (!response.ok || data.baseDeDatos !== "Conectada") {
            throw new Error("Base de datos desconectada");
        }

        indicator.className = "connected";
        text.textContent = "API conectada";

    } catch {
        indicator.className = "disconnected";
        text.textContent = "API desconectada";
    }
}

// NAVEGACIÓN

const sectionTitles = {
    dashboard: ["Dashboard", "Resumen de tu inventario"],
    productos: ["Productos", "Gestión del inventario"],
    categorias: ["Categorías", "Organización de productos"],
    movimientos: ["Movimientos", "Entradas, salidas y ajustes"],
    historial: ["Historial", "Registro de movimientos"],
    usuarios: ["Usuarios", "Administración de usuarios"],
    comercios: ["Comercios", "Administración de comercios"]
};

function navigate(section) {
    if (section === "usuarios" && !isAdmin()) return;
    if (section === "comercios" && !isSuperAdmin()) return;
    if (isSuperAdmin() && section !== "comercios") return;

    document.querySelectorAll(".content-section").forEach(element => {
        element.classList.add("hidden");
    });

    document.querySelectorAll(".nav-link").forEach(element => {
        element.classList.toggle(
            "active",
            element.dataset.section === section
        );
    });

    const target = $(`section-${section}`);

    if (!target) return;

    target.classList.remove("hidden");

    $("page-title").textContent = sectionTitles[section][0];
    $("page-subtitle").textContent = sectionTitles[section][1];

    if (section === "productos") renderProducts();
    if (section === "categorias") renderCategories();
    if (section === "historial") renderHistory();
    if (section === "usuarios") void loadUsers();
    if (section === "comercios") void loadComercios();
}

document.querySelectorAll(".nav-link").forEach(button => {
    button.addEventListener("click", () => {
        navigate(button.dataset.section);
    });
});

document.querySelectorAll("[data-go]").forEach(button => {
    button.addEventListener("click", () => navigate(button.dataset.go));
});

// CARGA DE DATOS

async function loadAllData() {
    try {
        const [productos, categorias, movimientos] = await Promise.all([
            apiRequest("/productos"),
            apiRequest("/categorias"),
            apiRequest("/movimientos")
        ]);

        state.productos = productos;
        state.categorias = categorias;
        state.movimientos = movimientos;

        renderDashboard();
        renderProducts();
        renderCategories();
        renderHistory();
        fillSelects();

    } catch (error) {
        showMessage($("global-message"), error.message);
    }
}

// DASHBOARD

function renderDashboard() {
    const totalStock = state.productos.reduce(
        (total, producto) => total + Number(producto.stock || 0),
        0
    );

    const lowStock = state.productos.filter(
        producto => Number(producto.stock) <= Number(producto.stock_minimo)
    ).length;

    $("stat-products").textContent = state.productos.length;
    $("stat-stock").textContent = totalStock;
    $("stat-low-stock").textContent = lowStock;
    $("stat-categories").textContent = state.categorias.length;

    const recent = state.productos.slice(0, 5);

    $("dashboard-products").innerHTML = recent.length
        ? recent.map(product => `
            <tr>
                <td>${escapeHTML(product.nombre)}</td>
                <td>${escapeHTML(product.codigo || "-")}</td>
                <td>${formatMoney(product.precio)}</td>
                <td>${Number(product.stock)}</td>
            </tr>
        `).join("")
        : `<tr><td colspan="4" class="empty-state">No hay productos registrados.</td></tr>`;
}

// PRODUCTOS

function renderProducts() {
    const search = $("product-search").value.toLowerCase();

    const filtered = state.productos.filter(product => {
        return `${product.nombre} ${product.codigo || ""}`
            .toLowerCase().includes(search);
    });

    $("products-table").innerHTML = filtered.length
        ? filtered.map(product => {
            const low = Number(product.stock) <= Number(product.stock_minimo);

            return `
                <tr>
                    <td>${escapeHTML(product.nombre)}</td>
                    <td>${escapeHTML(product.codigo || "-")}</td>
                    <td>${escapeHTML(product.categoria || "-")}</td>
                    <td>${formatMoney(product.precio)}</td>
                    <td>
                        <span class="badge-stock ${low ? "badge-low" : "badge-ok"}">
                            ${Number(product.stock)}
                        </span>
                    </td>
                    <td>
                        <button class="btn btn-secondary"
                            data-edit-product="${Number(product.id)}">Editar</button>
                        ${isAdmin() ? `
                            <button class="btn btn-danger"
                                data-delete-product="${Number(product.id)}">Eliminar</button>
                        ` : ""}
                    </td>
                </tr>
            `;
        }).join("")
        : `<tr><td colspan="6" class="empty-state">No se encontraron productos.</td></tr>`;
}

$("product-search").addEventListener("input", renderProducts);

function fillSelects() {
    $("product-category").innerHTML =
        `<option value="">Sin categoría</option>` +
        state.categorias.map(category => `
            <option value="${Number(category.id)}">
                ${escapeHTML(category.nombre)}
            </option>
        `).join("");

    $("movement-product").innerHTML =
        `<option value="">Seleccionar producto</option>` +
        state.productos.map(product => `
            <option value="${Number(product.id)}">
                ${escapeHTML(product.nombre)} (Stock: ${Number(product.stock)})
            </option>
        `).join("");
}

$("new-product-button").addEventListener("click", () => {
    $("product-form").reset();
    $("product-id").value = "";
    $("product-form-title").textContent = "Nuevo producto";
    $("product-form-panel").classList.remove("hidden");
});

$("cancel-product").addEventListener("click", () => {
    $("product-form-panel").classList.add("hidden");
});

$("products-table").addEventListener("click", async event => {
    const editId = event.target.dataset.editProduct;
    const deleteId = event.target.dataset.deleteProduct;

    if (editId) {
        const product = state.productos.find(
            item => item.id === Number(editId)
        );

        if (!product) return;

        $("product-id").value = product.id;
        $("product-name").value = product.nombre;
        $("product-code").value = product.codigo || "";
        $("product-description").value = product.descripcion || "";
        $("product-price").value = product.precio;
        $("product-min-stock").value = product.stock_minimo;
        $("product-category").value = product.categoria_id || "";

        $("product-form-title").textContent = "Modificar producto";
        $("product-form-panel").classList.remove("hidden");
    }

    if (deleteId && isAdmin()) {
        if (!confirm("¿Seguro que querés eliminar este producto?")) return;

        try {
            await apiRequest(`/productos/${deleteId}`, {
                method: "DELETE"
            });

            await loadAllData();

            showMessage($("global-message"), "Producto eliminado.", "success");

        } catch (error) {
            showMessage($("global-message"), error.message);
        }
    }
});

$("product-form").addEventListener("submit", async event => {
    event.preventDefault();

    const id = $("product-id").value;

    const product = {
        nombre: $("product-name").value.trim(),
        descripcion: $("product-description").value.trim() || null,
        categoria_id: $("product-category").value
            ? Number($("product-category").value)
            : null,
        codigo: $("product-code").value.trim() || null,
        precio: Number($("product-price").value),
        stock_minimo: Number($("product-min-stock").value)
    };

    if (!id) {
        product.stock = Number($("product-stock").value);
    }

    try {
        await apiRequest(id ? `/productos/${id}` : "/productos", {
            method: id ? "PUT" : "POST",
            body: JSON.stringify(product)
        });

        $("product-form-panel").classList.add("hidden");
        await loadAllData();

        showMessage(
            $("global-message"),
            "Producto guardado correctamente.",
            "success"
        );

    } catch (error) {
        showMessage($("global-message"), error.message);
    }
});

// CATEGORÍAS

function renderCategories() {
    $("categories-list").innerHTML = state.categorias.length
        ? state.categorias.map(category => `
            <article class="category-card">
                <h4>${escapeHTML(category.nombre)}</h4>
                <div class="category-actions">
                    <button class="btn btn-secondary"
                        data-edit-category="${Number(category.id)}">Editar</button>
                    ${isAdmin() ? `
                        <button class="btn btn-danger"
                            data-delete-category="${Number(category.id)}">Eliminar</button>
                    ` : ""}
                </div>
            </article>
        `).join("")
        : `<div class="empty-state">Todavía no hay categorías registradas.</div>`;
}

$("new-category-button").addEventListener("click", () => {
    $("category-form").reset();
    $("category-id").value = "";
    $("category-form-title").textContent = "Nueva categoría";
    $("category-form-panel").classList.remove("hidden");
});

$("cancel-category").addEventListener("click", () => {
    $("category-form-panel").classList.add("hidden");
});

$("categories-list").addEventListener("click", async event => {
    const editId = event.target.dataset.editCategory;
    const deleteId = event.target.dataset.deleteCategory;

    if (editId) {
        const category = state.categorias.find(
            item => item.id === Number(editId)
        );

        if (!category) return;

        $("category-id").value = category.id;
        $("category-name").value = category.nombre;
        $("category-form-title").textContent = "Modificar categoría";
        $("category-form-panel").classList.remove("hidden");
    }

    if (deleteId && isAdmin()) {
        if (!confirm("¿Eliminar esta categoría?")) return;

        try {
            await apiRequest(`/categorias/${deleteId}`, {
                method: "DELETE"
            });

            await loadAllData();

            showMessage(
                $("global-message"),
                "Categoría eliminada.",
                "success"
            );

        } catch (error) {
            showMessage($("global-message"), error.message);
        }
    }
});

$("category-form").addEventListener("submit", async event => {
    event.preventDefault();

    const id = $("category-id").value;
    const nombre = $("category-name").value.trim();

    try {
        await apiRequest(id ? `/categorias/${id}` : "/categorias", {
            method: id ? "PUT" : "POST",
            body: JSON.stringify({ nombre })
        });

        $("category-form-panel").classList.add("hidden");
        await loadAllData();

        showMessage(
            $("global-message"),
            "Categoría guardada correctamente.",
            "success"
        );

    } catch (error) {
        showMessage($("global-message"), error.message);
    }
});

// MOVIMIENTOS

$("movement-type").addEventListener("change", () => {
    $("movement-quantity").min = "1";
});

$("movement-form").addEventListener("submit", async event => {
    event.preventDefault();

    const tipo = $("movement-type").value;

    if (tipo === "ajuste" && !isAdmin()) {
        showMessage(
            $("global-message"),
            "No tenés permiso para realizar ajustes."
        );
        return;
    }

    const movement = {
        producto_id: Number($("movement-product").value),
        tipo,
        cantidad: Number($("movement-quantity").value),
        observacion: $("movement-observation").value.trim() || null
    };

    try {
        const result = await apiRequest("/movimientos", {
            method: "POST",
            body: JSON.stringify(movement)
        });

        $("movement-form").reset();

        await loadAllData();

        showMessage(
            $("global-message"),
            result.mensaje || "Movimiento registrado.",
            "success"
        );

    } catch (error) {
        showMessage($("global-message"), error.message);
    }
});

// HISTORIAL

function renderHistory() {
    $("history-table").innerHTML = state.movimientos.length
        ? state.movimientos.map(movement => `
            <tr>
                <td>${escapeHTML(formatDate(movement.creado_en))}</td>
                <td>${escapeHTML(movement.producto)}</td>
                <td>${escapeHTML(movement.usuario)}</td>
                <td>${escapeHTML(movement.tipo)}</td>
                <td>${Number(movement.cantidad)}</td>
                <td>${escapeHTML(movement.observacion || "-")}</td>
            </tr>
        `).join("")
        : `<tr><td colspan="6" class="empty-state">No hay movimientos registrados.</td></tr>`;
}

$("refresh-history").addEventListener("click", async () => {
    try {
        state.movimientos = await apiRequest("/movimientos");
        renderHistory();

    } catch (error) {
        showMessage($("global-message"), error.message);
    }
});

// USUARIOS

async function loadUsers() {
    if (!isAdmin()) return;

    try {
        state.usuarios = await apiRequest("/auth/usuarios");
        renderUsers();

    } catch (error) {
        showMessage($("global-message"), error.message);
    }
}

function renderUsers() {
    const table = $("users-table");

    if (!state.usuarios.length) {
        table.innerHTML = `
            <tr>
                <td colspan="4" class="empty-state">
                    No hay usuarios registrados.
                </td>
            </tr>
        `;
        return;
    }

    table.innerHTML = state.usuarios.map(user => {
        const esUsuarioActual =
            Number(user.id) === Number(state.usuario.id);

        const rolActual = user.rol === "administrador"
            ? "administrador"
            : "operador";

        // Preparamos los textos y opciones fuera del HTML.
        const etiquetaRol = rolActual === "administrador"
            ? "Administrador"
            : "Operador";

        const opcionOperador = rolActual === "operador"
            ? "selected"
            : "";

        const opcionAdministrador = rolActual === "administrador"
            ? "selected"
            : "";

        const columnaRol = esUsuarioActual
            ? `
                <span class="badge-stock badge-ok">
                    ${etiquetaRol}
                </span>
            `
            : `
                <select
                    class="user-role-select"
                    data-role-user="${Number(user.id)}"
                    aria-label="Cambiar rol de ${escapeHTML(user.nombre)}">

                    <option value="operador" ${opcionOperador}>
                        Operador
                    </option>

                    <option value="administrador" ${opcionAdministrador}>
                        Administrador
                    </option>
                </select>
            `;

        const columnaAcciones = esUsuarioActual
            ? `
                <span class="badge-stock badge-ok">
                    Sesión actual
                </span>
            `
            : `
                <button
                    class="btn btn-danger"
                    data-delete-user="${Number(user.id)}">
                    Eliminar
                </button>
            `;

        return `
            <tr>
                <td>${escapeHTML(user.nombre)}</td>
                <td>${escapeHTML(user.email)}</td>
                <td>${columnaRol}</td>
                <td>${columnaAcciones}</td>
            </tr>
        `;
    }).join("");
}
$("users-table").addEventListener("change", async event => {
    const selector = event.target.closest("[data-role-user]");

    if (!selector || !isAdmin()) return;

    const usuarioId = Number(selector.dataset.roleUser);
    const nuevoRol = selector.value;

    if (!Number.isInteger(usuarioId) || usuarioId <= 0) return;

    const usuario = state.usuarios.find(
        item => Number(item.id) === usuarioId
    );

    if (!usuario || usuarioId === Number(state.usuario.id)) {
        await loadUsers();
        return;
    }

    if (usuario.rol === nuevoRol) return;

    selector.disabled = true;

    try {
        const result = await apiRequest(`/auth/usuarios/${usuarioId}/rol`, {
            method: "PUT",
            body: JSON.stringify({ rol: nuevoRol })
        });

        await loadUsers();

        showMessage(
            $("global-message"),
            result.mensaje || "Rol actualizado correctamente.",
            "success"
        );

    } catch (error) {
        await loadUsers();
        showMessage($("global-message"), error.message);
    }
});

$("users-table").addEventListener("click", async event => {
    const button = event.target.closest("[data-delete-user]");

    if (!button || !isAdmin()) return;

    const usuarioId = Number(button.dataset.deleteUser);

    if (!Number.isInteger(usuarioId) || usuarioId <= 0) return;

    if (usuarioId === Number(state.usuario.id)) {
        showMessage(
            $("global-message"),
            "No podés eliminar tu propia cuenta."
        );
        return;
    }

    const usuario = state.usuarios.find(
        item => item.id === usuarioId
    );

    if (!usuario) return;

    const confirmar = confirm(
        `¿Seguro que querés eliminar al usuario "${usuario.nombre}"?\n\nEsta acción no se puede deshacer.`
    );

    if (!confirmar) return;

    try {
        await apiRequest(`/auth/usuarios/${usuarioId}`, {
            method: "DELETE"
        });

        await loadUsers();

        showMessage(
            $("global-message"),
            "Usuario eliminado correctamente.",
            "success"
        );

    } catch (error) {
        showMessage($("global-message"), error.message);
    }
});

// REGISTRO DE USUARIOS

$("user-form").addEventListener("submit", async event => {
    event.preventDefault();

    if (!isAdmin()) return;

    const user = {
        nombre: $("new-user-name").value.trim(),
        email: $("new-user-email").value.trim(),
        password: $("new-user-password").value,
        rol: $("new-user-role").value
    };

    try {
        const result = await apiRequest("/auth/registrar", {
            method: "POST",
            body: JSON.stringify(user)
        });

        $("user-form").reset();

        await loadUsers();

        showMessage(
            $("global-message"),
            result.mensaje || "Usuario registrado.",
            "success"
        );

    } catch (error) {
        showMessage($("global-message"), error.message);
    }
});

// ADMINISTRACIÓN DE COMERCIOS (SOLO SUPERADMINISTRADOR)

async function loadComercios() {
    if (!isSuperAdmin()) return;

    const table = $("commerces-table");
    table.innerHTML = `
        <tr>
            <td colspan="6" class="empty-state">Cargando comercios...</td>
        </tr>
    `;

    try {
        state.comercios = await apiRequest("/comercios");
        renderComercios();
    } catch (error) {
        table.innerHTML = `
            <tr>
                <td colspan="6" class="empty-state">
                    No se pudieron cargar los comercios.
                </td>
            </tr>
        `;
        showMessage($("global-message"), error.message);
    }
}

function renderComercios() {
    const table = $("commerces-table");

    if (!state.comercios.length) {
        table.innerHTML = `
            <tr>
                <td colspan="6" class="empty-state">
                    Todavía no hay comercios registrados.
                </td>
            </tr>
        `;
        return;
    }

    table.innerHTML = state.comercios.map(comercio => {
        const estado = String(comercio.estado || "").toLowerCase();
        const activo = estado === "activo";
        const accion = activo ? "suspendido" : "activo";
        const textoAccion = activo ? "Suspender" : "Reactivar";

        return `
            <tr>
                <td>${Number(comercio.id)}</td>
                <td>${escapeHTML(comercio.nombre)}</td>
                <td>
                    <span class="badge-stock ${activo ? "badge-ok" : "badge-low"}">
                        ${escapeHTML(comercio.estado || "Sin estado")}
                    </span>
                </td>
                <td>${Number(comercio.cantidad_usuarios || 0)}</td>
                <td>${escapeHTML(formatDate(comercio.creado_en))}</td>
                <td>
                    <button
                        class="btn ${activo ? "btn-danger" : "btn-secondary"}"
                        data-commerce-id="${Number(comercio.id)}"
                        data-commerce-state="${accion}">
                        ${textoAccion}
                    </button>
                </td>
            </tr>
        `;
    }).join("");
}

$("refresh-commerces").addEventListener("click", () => {
    void loadComercios();
});

$("commerce-form").addEventListener("submit", async event => {
    event.preventDefault();

    if (!isSuperAdmin()) return;

    const comercio = {
        nombre: $("commerce-name").value.trim(),
        nombreAdmin: $("commerce-admin-name").value.trim(),
        email: $("commerce-admin-email").value.trim(),
        password: $("commerce-admin-password").value
    };

    try {
        const result = await apiRequest("/comercios", {
            method: "POST",
            body: JSON.stringify(comercio)
        });

        $("commerce-form").reset();
        await loadComercios();

        showMessage(
            $("global-message"),
            result?.mensaje || "Comercio creado correctamente.",
            "success"
        );
    } catch (error) {
        showMessage($("global-message"), error.message);
    }
});

$("commerces-table").addEventListener("click", async event => {
    const button = event.target.closest("[data-commerce-id]");

    if (!button || !isSuperAdmin()) return;

    const comercioId = Number(button.dataset.commerceId);
    const nuevoEstado = button.dataset.commerceState;

    if (!Number.isInteger(comercioId) || comercioId <= 0) return;

    const accion = nuevoEstado === "suspendido" ? "suspender" : "reactivar";
    const confirmar = confirm(
        `¿Seguro que querés ${accion} este comercio?`
    );

    if (!confirmar) return;

    button.disabled = true;

    try {
        const result = await apiRequest(`/comercios/${comercioId}/estado`, {
            method: "PATCH",
            body: JSON.stringify({ estado: nuevoEstado })
        });

        await loadComercios();

        showMessage(
            $("global-message"),
            result?.mensaje || `Comercio ${nuevoEstado} correctamente.`,
            "success"
        );
    } catch (error) {
        button.disabled = false;
        showMessage($("global-message"), error.message);
    }
});

// RECUPERAR SESIÓN

async function restoreSession() {
    const token = sessionStorage.getItem("mendostock_token");
    const usuario = sessionStorage.getItem("mendostock_usuario");

    if (!token || !usuario) return;

    try {
        state.token = token;
        state.usuario = JSON.parse(usuario);

        await openApplication();

    } catch {
        logout("No se pudo recuperar la sesión. Iniciá sesión nuevamente.");
    }
}

void restoreSession();