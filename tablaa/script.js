// Variables para elementos del DOM
const nombreEquipoInput = document.getElementById('nombreEquipo');
const agregarBtn = document.getElementById('agregarBtn');
const sorteoBtn = document.getElementById('sorteoBtn');
const clasificacionBody = document.getElementById('clasificacionBody');
const partidosModal = document.getElementById('partidosModal');
const partidosList = document.getElementById('partidosList');
const closeModalBtn = document.querySelector('.close-btn');

// Array para almacenar los equipos
let equipos = [];

// Clase para crear objetos de equipo, ahora con goles a favor y en contra
class Equipo {
    constructor(nombre) {
        this.nombre = nombre;
        this.puntos = 0;
        this.golesFavor = 0;
        this.golesContra = 0;
    }

    get diferenciaGoles() {
        return this.golesFavor - this.golesContra;
    }
}

// Función para actualizar la tabla de clasificación
function actualizarClasificacion() {
    // Ordenar los equipos: 1. Por puntos, 2. Por diferencia de goles
    equipos.sort((a, b) => {
        if (b.puntos !== a.puntos) {
            return b.puntos - a.puntos;
        }
        return b.diferenciaGoles - a.diferenciaGoles;
    });

    // Limpiar el cuerpo de la tabla
    clasificacionBody.innerHTML = '';

    // Llenar la tabla con los datos de los equipos
    equipos.forEach((equipo, index) => {
        const fila = document.createElement('tr');
        fila.innerHTML = `
            <td>${index + 1}</td>
            <td>${equipo.nombre}</td>
            <td>${equipo.puntos}</td>
            <td>${equipo.golesFavor}</td>
            <td>${equipo.golesContra}</td>
            <td>${equipo.diferenciaGoles}</td>
        `;
        clasificacionBody.appendChild(fila);
    });
}

// Función para agregar un equipo
function agregarEquipo() {
    const nombre = nombreEquipoInput.value.trim();
    if (nombre === '') {
        alert('Por favor, ingresa un nombre para el equipo.');
        return;
    }

    if (equipos.length >= 20) {
        alert('Se ha alcanzado el número máximo de equipos (20).');
        return;
    }

    const nuevoEquipo = new Equipo(nombre);
    equipos.push(nuevoEquipo);
    nombreEquipoInput.value = '';
    actualizarClasificacion();
}

// Función para mezclar un array (algoritmo de Fisher-Yates)
function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
}

// Función para sortear los partidos y mostrar el modal con los marcadores
function sortearPartidos() {
    if (equipos.length < 4) {
        alert('Se necesitan al menos 4 equipos para realizar el sorteo.');
        return;
    }

    const equiposSorteados = [...equipos];
    shuffleArray(equiposSorteados);

    partidosList.innerHTML = '';

    for (let i = 0; i < equiposSorteados.length; i += 2) {
        const equipo1 = equiposSorteados[i];
        const equipo2 = equiposSorteados[i + 1];

        if (!equipo2) {
            const partidoDiv = document.createElement('div');
            partidoDiv.classList.add('partido');
            partidoDiv.innerHTML = `<span class="partido-info">${equipo1.nombre} queda libre en esta ronda.</span>`;
            partidosList.appendChild(partidoDiv);
            continue;
        }

        const partidoDiv = document.createElement('div');
        partidoDiv.classList.add('partido');
        partidoDiv.innerHTML = `
            <span class="partido-info">${equipo1.nombre} vs ${equipo2.nombre}</span>
            <div class="marcador-form">
                <input type="number" id="goles_${equipo1.nombre}" value="0" min="0" class="marcador-input">
                <span>-</span>
                <input type="number" id="goles_${equipo2.nombre}" value="0" min="0" class="marcador-input">
                <button onclick="registrarResultado('${equipo1.nombre}', '${equipo2.nombre}')">Registrar</button>
            </div>
        `;
        partidosList.appendChild(partidoDiv);
    }
    partidosModal.style.display = 'block';
}

// Función para registrar el resultado de un partido con goles
function registrarResultado(equipo1Nombre, equipo2Nombre) {
    const equipo1 = equipos.find(eq => eq.nombre === equipo1Nombre);
    const equipo2 = equipos.find(eq => eq.nombre === equipo2Nombre);

    const goles1 = parseInt(document.getElementById(`goles_${equipo1Nombre}`).value);
    const goles2 = parseInt(document.getElementById(`goles_${equipo2Nombre}`).value);
    
    // Validar que los goles no sean negativos
    if (goles1 < 0 || goles2 < 0 || isNaN(goles1) || isNaN(goles2)) {
        alert("Los goles deben ser números válidos y no negativos.");
        return;
    }

    // Actualizar puntos y goles
    if (goles1 > goles2) {
        equipo1.puntos += 3;
    } else if (goles2 > goles1) {
        equipo2.puntos += 3;
    } else {
        equipo1.puntos += 1;
        equipo2.puntos += 1;
    }

    equipo1.golesFavor += goles1;
    equipo1.golesContra += goles2;
    equipo2.golesFavor += goles2;
    equipo2.golesContra += goles1;

    // Ocultar el partido una vez que se registra el resultado
    const partidoDiv = event.target.closest('.partido');
    if (partidoDiv) {
        partidoDiv.style.display = 'none';

        // Verificar si todos los partidos de la ronda se han jugado
        const partidosRestantes = partidosList.querySelectorAll('.partido');
        let todosJugados = true;
        partidosRestantes.forEach(partido => {
            if (partido.style.display !== 'none') {
                todosJugados = false;
            }
        });

        if (todosJugados) {
            setTimeout(() => {
                alert('¡Todos los partidos de la ronda se han jugado! La tabla de clasificación se ha actualizado.');
                partidosModal.style.display = 'none';
                actualizarClasificacion();
            }, 500);
        }
    }
    actualizarClasificacion();
}

// Event Listeners para los botones
agregarBtn.addEventListener('click', agregarEquipo);
nombreEquipoInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        agregarEquipo();
    }
});
sorteoBtn.addEventListener('click', sortearPartidos);
closeModalBtn.addEventListener('click', () => {
    partidosModal.style.display = 'none';
});

// Cerrar el modal al hacer clic fuera de él
window.addEventListener('click', (e) => {
    if (e.target === partidosModal) {
        partidosModal.style.display = 'none';
    }
});

// Inicializar la tabla de clasificación
actualizarClasificacion();