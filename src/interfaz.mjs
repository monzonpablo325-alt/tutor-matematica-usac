import { evaluarRespuesta } from './tutor.mjs';

const conversacion = document.querySelector('#conversacion');
const enunciado = document.querySelector('#enunciado');
const lista = document.querySelector('#lista-ejercicios');
const progreso = document.querySelector('#progreso');
const formulario = document.querySelector('#respuesta');
const entrada = document.querySelector('#soluciones');
const comprobar = document.querySelector('#comprobar');
const pedirPista = document.querySelector('#pedir-pista');
const verSolucion = document.querySelector('#ver-solucion');

const sesiones = new Map();
let activa;

function mostrarMensaje({ autor, texto }) {
  const mensaje = document.createElement('article');
  mensaje.classList.add('mensaje', autor);
  const titulo = document.createElement('h3');
  titulo.textContent = autor === 'usuario' ? 'Tú' : 'Tutor';
  const contenido = document.createElement('p');
  contenido.textContent = texto;
  mensaje.append(titulo, contenido);
  conversacion.append(mensaje);
  conversacion.scrollTop = conversacion.scrollHeight;
}

function agregarMensaje(autor, texto) {
  const mensaje = { autor, texto };
  activa.mensajes.push(mensaje);
  mostrarMensaje(mensaje);
}

function actualizarProgreso() {
  let resueltos = 0;
  for (const sesion of sesiones.values()) {
    sesion.marca.hidden = !sesion.resuelta;
    if (sesion.resuelta) resueltos++;
  }
  progreso.textContent = `${resueltos} de ${sesiones.size} resueltos`;
}

function actualizarAcciones() {
  pedirPista.disabled = activa.pistasVistas === activa.ejercicio.pistas.length;
  pedirPista.textContent = pedirPista.disabled ? 'Pistas agotadas' : 'Pedir pista';
  verSolucion.disabled = activa.solucionVista;
  verSolucion.textContent = activa.solucionVista ? 'Explicación mostrada' : 'Ver explicación';
}

function seleccionar(sesion) {
  activa?.boton.removeAttribute('aria-current');
  activa = sesion;
  activa.boton.setAttribute('aria-current', 'true');
  enunciado.textContent = activa.ejercicio.enunciado;
  entrada.value = '';
  conversacion.replaceChildren();
  activa.mensajes.forEach(mostrarMensaje);
  actualizarAcciones();
}

formulario.addEventListener('submit', (evento) => {
  evento.preventDefault();
  const respuesta = entrada.value.trim();
  if (!activa || !respuesta) return;

  const resultado = evaluarRespuesta(activa.ejercicio, respuesta);
  agregarMensaje('usuario', respuesta);
  agregarMensaje('tutor', resultado.mensaje);
  if (resultado.estado === 'invalida') {
    entrada.select();
  } else {
    entrada.value = '';
  }
  if (resultado.estado === 'correcta') {
    activa.resuelta = true;
    actualizarProgreso();
  }
  entrada.focus();
});

pedirPista.addEventListener('click', () => {
  const pista = activa.ejercicio.pistas[activa.pistasVistas];
  activa.pistasVistas++;
  agregarMensaje('tutor', pista);
  actualizarAcciones();
  if (pedirPista.disabled) entrada.focus();
});

verSolucion.addEventListener('click', () => {
  agregarMensaje('tutor', activa.ejercicio.explicacion);
  activa.solucionVista = true;
  actualizarAcciones();
  entrada.focus();
});

try {
  const respuesta = await fetch(new URL('../data/ejercicios.json', import.meta.url));
  if (!respuesta.ok) throw new Error(`HTTP ${respuesta.status}`);
  const ejercicios = await respuesta.json();

  for (const ejercicio of ejercicios) {
    const boton = document.createElement('button');
    boton.className = 'boton-ejercicio';
    boton.type = 'button';
    boton.textContent = ejercicio.tema;
    const marca = document.createElement('span');
    marca.className = 'marca-resuelto';
    marca.setAttribute('aria-label', 'Resuelto');
    marca.textContent = '✓';
    boton.append(marca);
    lista.append(boton);

    const sesion = {
      ejercicio,
      boton,
      marca,
      mensajes: [{ autor: 'tutor', texto: 'Intenta resolver la ecuación. Puedes pedir una pista o escribir las soluciones que encontraste.' }],
      pistasVistas: 0,
      solucionVista: false,
      resuelta: false,
    };
    sesiones.set(ejercicio.id, sesion);
    boton.addEventListener('click', () => seleccionar(sesion));
  }

  seleccionar(sesiones.values().next().value);
  actualizarProgreso();
  entrada.disabled = false;
  comprobar.disabled = false;
} catch (error) {
  enunciado.textContent = 'No se pudieron cargar los ejercicios. Verifica que el servidor local esté iniciado y recarga la página.';
  console.error(error);
}
