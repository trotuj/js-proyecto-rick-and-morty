const API_PERSONAJES = "https://rickandmortyapi.com/api/character";
const API_EPISODIOS = "https://rickandmortyapi.com/api/episode";

const listaPersonajes = document.getElementById("listaPersonajes");
const estadoCarga = document.getElementById("estadoCarga");
const paginaTexto = document.getElementById("paginaTexto");
const paginaAnterior = document.getElementById("paginaAnterior");
const paginaSiguiente = document.getElementById("paginaSiguiente");
const paginacion = document.getElementById("paginacion");
const formBusqueda = document.getElementById("formBusqueda");
const nombre = document.getElementById("nombre");
const estado = document.getElementById("estado");
const especie = document.getElementById("especie");
const limpiarBusqueda = document.getElementById("limpiarBusqueda");
const verPersonajes = document.getElementById("verPersonajes");
const verFavoritos = document.getElementById("verFavoritos");
const contadorFavoritos = document.getElementById("contadorFavoritos");
const modoActual = document.getElementById("modoActual");
const tituloResultados = document.getElementById("tituloResultados");
const modal = document.getElementById("modal");
const modalContenido = document.getElementById("modalContenido");
const cerrarModal = document.getElementById("cerrarModal");

let paginaActual = 1;
let totalPaginas = 1;
let personajesActuales = [];
let mostrandoFavoritos = false;
let favoritos = cargarFavoritos();

function cargarFavoritos() {
    const datos = localStorage.getItem("personajesFavoritos");

    if (datos === null) {
        return [];
    }

    return JSON.parse(datos);
}

function guardarFavoritos() {
    localStorage.setItem("personajesFavoritos", JSON.stringify(favoritos));
    contadorFavoritos.textContent = favoritos.length;
}

function estaEnFavoritos(id) {
    return favoritos.some(function (personaje) {
        return personaje.id === id;
    });
}

function cambiarFavorito(personaje) {
    if (estaEnFavoritos(personaje.id)) {
        favoritos = favoritos.filter(function (favorito) {
            return favorito.id !== personaje.id;
        });
    } else {
        favoritos.push(personaje);
    }

    guardarFavoritos();

    if (mostrandoFavoritos) {
        mostrarFavoritos();
    } else {
        mostrarPersonajes(personajesActuales);
    }
}

function obtenerClaseEstado(valor) {
    return valor.toLowerCase();
}

function crearTarjeta(personaje) {
    const tarjeta = document.createElement("article");
    tarjeta.className = "character-card";

    const imagen = document.createElement("img");
    imagen.src = personaje.image;
    imagen.alt = "Imagen de " + personaje.name;

    const contenido = document.createElement("div");
    contenido.className = "character-content";

    const filaTitulo = document.createElement("div");
    filaTitulo.className = "character-title-row";

    const titulo = document.createElement("h3");
    titulo.textContent = personaje.name;

    const botonFavorito = document.createElement("button");
    botonFavorito.type = "button";
    botonFavorito.className = "favorite-button";
    botonFavorito.setAttribute("aria-label", "Guardar " + personaje.name + " en favoritos");

    if (estaEnFavoritos(personaje.id)) {
        botonFavorito.textContent = "★";
        botonFavorito.classList.add("saved");
    } else {
        botonFavorito.textContent = "☆";
    }

    botonFavorito.addEventListener("click", function () {
        cambiarFavorito(personaje);
    });

    filaTitulo.appendChild(titulo);
    filaTitulo.appendChild(botonFavorito);

    const datos = document.createElement("div");
    datos.className = "character-meta";

    const estadoPersonaje = document.createElement("p");
    const puntoEstado = document.createElement("span");
    puntoEstado.className = "status-dot " + obtenerClaseEstado(personaje.status);
    estadoPersonaje.appendChild(puntoEstado);
    estadoPersonaje.appendChild(document.createTextNode(personaje.status + " - " + personaje.species));

    const origen = document.createElement("p");
    origen.textContent = "Origen: " + personaje.origin.name;

    const ubicacion = document.createElement("p");
    ubicacion.textContent = "Ubicación: " + personaje.location.name;

    datos.appendChild(estadoPersonaje);
    datos.appendChild(origen);
    datos.appendChild(ubicacion);

    const acciones = document.createElement("div");
    acciones.className = "card-actions";

    const botonDetalle = document.createElement("button");
    botonDetalle.type = "button";
    botonDetalle.className = "button primary";
    botonDetalle.textContent = "Ver detalle";
    botonDetalle.addEventListener("click", function () {
        mostrarDetalle(personaje);
    });

    acciones.appendChild(botonDetalle);

    contenido.appendChild(filaTitulo);
    contenido.appendChild(datos);
    contenido.appendChild(acciones);

    tarjeta.appendChild(imagen);
    tarjeta.appendChild(contenido);

    return tarjeta;
}

function mostrarPersonajes(personajes) {
    listaPersonajes.innerHTML = "";

    if (personajes.length === 0) {
        const mensaje = document.createElement("p");
        mensaje.className = "empty-message";
        mensaje.textContent = "No se encontraron personajes.";
        listaPersonajes.appendChild(mensaje);
        return;
    }

    personajes.forEach(function (personaje) {
        listaPersonajes.appendChild(crearTarjeta(personaje));
    });
}

function crearUrlBusqueda() {
    const parametros = new URLSearchParams();
    parametros.set("page", paginaActual);

    if (nombre.value.trim() !== "") {
        parametros.set("name", nombre.value.trim());
    }

    if (estado.value !== "") {
        parametros.set("status", estado.value);
    }

    if (especie.value.trim() !== "") {
        parametros.set("species", especie.value.trim());
    }

    return API_PERSONAJES + "?" + parametros.toString();
}

function cargarPersonajes() {
    mostrandoFavoritos = false;
    actualizarModo();
    listaPersonajes.innerHTML = "";
    estadoCarga.textContent = "Cargando personajes...";
    estadoCarga.classList.remove("error");

    fetch(crearUrlBusqueda())
        .then(function (respuesta) {
            if (!respuesta.ok) {
                throw new Error("No se encontraron personajes con esos filtros.");
            }

            return respuesta.json();
        })
        .then(function (datos) {
            personajesActuales = datos.results;
            totalPaginas = datos.info.pages;

            mostrarPersonajes(personajesActuales);
            estadoCarga.textContent = "Se han encontrado " + datos.info.count + " personajes.";
            actualizarPaginacion();
        })
        .catch(function (error) {
            personajesActuales = [];
            totalPaginas = 1;
            mostrarPersonajes([]);
            estadoCarga.textContent = error.message;
            estadoCarga.classList.add("error");
            actualizarPaginacion();
        });
}

function mostrarFavoritos() {
    mostrandoFavoritos = true;
    actualizarModo();
    estadoCarga.classList.remove("error");

    if (favoritos.length === 0) {
        estadoCarga.textContent = "Todavía no has guardado ningún personaje favorito.";
    } else {
        estadoCarga.textContent = "Tienes " + favoritos.length + " personaje(s) guardado(s).";
    }

    mostrarPersonajes(favoritos);
    actualizarPaginacion();
}

function actualizarModo() {
    if (mostrandoFavoritos) {
        modoActual.textContent = "Favoritos";
        tituloResultados.textContent = "Tus personajes favoritos";
        verFavoritos.classList.add("active");
        verPersonajes.classList.remove("active");
        formBusqueda.style.display = "none";
    } else {
        modoActual.textContent = "Personajes";
        tituloResultados.textContent = "Resultados";
        verPersonajes.classList.add("active");
        verFavoritos.classList.remove("active");
        formBusqueda.style.display = "grid";
    }
}

function actualizarPaginacion() {
    if (mostrandoFavoritos) {
        paginaTexto.textContent = "";
        paginacion.style.display = "none";
        return;
    }

    paginacion.style.display = "flex";
    paginaTexto.textContent = "Página " + paginaActual + " de " + totalPaginas;
    paginaAnterior.disabled = paginaActual <= 1;
    paginaSiguiente.disabled = paginaActual >= totalPaginas;
}

function obtenerEpisodios(personaje) {
    const ids = personaje.episode.map(function (url) {
        const partes = url.split("/");
        return partes[partes.length - 1];
    });

    return fetch(API_EPISODIOS + "/" + ids.join(","))
        .then(function (respuesta) {
            if (!respuesta.ok) {
                throw new Error("No se pudieron cargar los episodios.");
            }

            return respuesta.json();
        })
        .then(function (datos) {
            if (Array.isArray(datos)) {
                return datos;
            }

            return [datos];
        });
}

function mostrarDetalle(personaje) {
    modalContenido.innerHTML = "";

    const detalle = document.createElement("div");
    detalle.className = "detail-grid";

    const imagen = document.createElement("img");
    imagen.className = "detail-image";
    imagen.src = personaje.image;
    imagen.alt = "Imagen de " + personaje.name;

    const contenido = document.createElement("div");
    contenido.className = "detail-content";

    const titulo = document.createElement("h2");
    titulo.id = "modalTitulo";
    titulo.textContent = personaje.name;

    const lista = document.createElement("ul");
    lista.className = "detail-list";

    const datos = [
        "Estado: " + personaje.status,
        "Especie: " + personaje.species,
        "Género: " + personaje.gender,
        "Origen: " + personaje.origin.name,
        "Ubicación actual: " + personaje.location.name,
        "Número de episodios: " + personaje.episode.length
    ];

    datos.forEach(function (dato) {
        const elemento = document.createElement("li");
        elemento.textContent = dato;
        lista.appendChild(elemento);
    });

    const tituloEpisodios = document.createElement("h3");
    tituloEpisodios.className = "episodes-title";
    tituloEpisodios.textContent = "Episodios";

    const episodios = document.createElement("div");
    episodios.textContent = "Cargando episodios...";

    contenido.appendChild(titulo);
    contenido.appendChild(lista);
    contenido.appendChild(tituloEpisodios);
    contenido.appendChild(episodios);

    detalle.appendChild(imagen);
    detalle.appendChild(contenido);
    modalContenido.appendChild(detalle);

    modal.classList.remove("hidden");
    document.body.style.overflow = "hidden";

    obtenerEpisodios(personaje)
        .then(function (listaEpisodios) {
            episodios.innerHTML = "";
            const listado = document.createElement("ol");
            listado.className = "episodes-list";

            listaEpisodios.forEach(function (episodio) {
                const elemento = document.createElement("li");
                elemento.textContent = episodio.episode + " - " + episodio.name;
                listado.appendChild(elemento);
            });

            episodios.appendChild(listado);
        })
        .catch(function (error) {
            episodios.textContent = error.message;
        });
}

function ocultarModal() {
    modal.classList.add("hidden");
    document.body.style.overflow = "";
}

formBusqueda.addEventListener("submit", function (evento) {
    evento.preventDefault();
    paginaActual = 1;
    cargarPersonajes();
});

limpiarBusqueda.addEventListener("click", function () {
    nombre.value = "";
    estado.value = "";
    especie.value = "";
    paginaActual = 1;
    cargarPersonajes();
});

paginaAnterior.addEventListener("click", function () {
    if (paginaActual > 1) {
        paginaActual = paginaActual - 1;
        cargarPersonajes();
        window.scrollTo({ top: 420, behavior: "smooth" });
    }
});

paginaSiguiente.addEventListener("click", function () {
    if (paginaActual < totalPaginas) {
        paginaActual = paginaActual + 1;
        cargarPersonajes();
        window.scrollTo({ top: 420, behavior: "smooth" });
    }
});

verPersonajes.addEventListener("click", function () {
    paginaActual = 1;
    cargarPersonajes();
});

verFavoritos.addEventListener("click", function () {
    mostrarFavoritos();
});

cerrarModal.addEventListener("click", ocultarModal);

modal.addEventListener("click", function (evento) {
    if (evento.target === modal) {
        ocultarModal();
    }
});

document.addEventListener("keydown", function (evento) {
    if (evento.key === "Escape" && !modal.classList.contains("hidden")) {
        ocultarModal();
    }
});

guardarFavoritos();
cargarPersonajes();
