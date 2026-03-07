
const URL_BASE   = 'https://pokeapi.co/api/v2';
const POR_PAGINA = 48;

/* Estado */
let listaTodos  = [];
let offset      = 0;
let hayBusqueda = false;

/* DOM */
const matriz        = document.getElementById('matriz-pokemon');
const campoBusqueda = document.getElementById('entrada-busqueda');
const botonBuscar   = document.getElementById('boton-buscar');
const botonLimpiar  = document.getElementById('boton-limpiar');
const botonVerTodos = document.getElementById('boton-ver-todos');
const botonCargarMas= document.getElementById('boton-cargar-mas');
const sinResultados = document.getElementById('sin-resultados');
const mensajeBusq   = document.getElementById('mensaje-busqueda');
const indicadorCarga= document.getElementById('indicador-carga');
const numeroResultados = document.getElementById('numero-resultados');

/*  Utilidades  */
function capitalizar(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
function formatNum(n)   { return '#' + String(n).padStart(3, '0'); }

function mostrarCarga(visible) { indicadorCarga.hidden = !visible; }

/*  API  */
async function getPokemon(id) {
  const res = await fetch(`${URL_BASE}/pokemon/${id}`);
  return res.ok ? res.json() : null;
}

async function getVarios(lista) {
  const resultados = await Promise.allSettled(lista.map(p => getPokemon(p.name)));
  return resultados.filter(r => r.status === 'fulfilled' && r.value).map(r => r.value);
}

/* Crear tarjeta  */
function crearTarjeta(p) {
  const img   = p.sprites?.other?.['official-artwork']?.front_default || p.sprites?.front_default || '';
  const tipos = p.types.map(t => `<span class="insignia-tipo tipo-${t.type.name}">${t.type.name}</span>`).join('');

  const tarjeta = document.createElement('article');
  tarjeta.className  = 'tarjeta-pokemon';
  tarjeta.tabIndex   = 0;
  tarjeta.setAttribute('role', 'listitem');
  tarjeta.innerHTML  = `
    <span class="tarjeta-numero">${formatNum(p.id)}</span>
    <img class="tarjeta-imagen" src="${img}" alt="${capitalizar(p.name)}" loading="lazy" />
    <h2 class="tarjeta-nombre">${capitalizar(p.name)}</h2>
    <div class="tarjeta-tipos">${tipos}</div>
  `;

  const irADetalle = () => { window.location.href = `/detalles/detalle.html?id=${p.id}`; };
  tarjeta.addEventListener('click', irADetalle);
  tarjeta.addEventListener('keydown', e => { if (e.key === 'Enter') irADetalle(); });
  return tarjeta;
}

/* Renderizar tarjetas  */
function renderizar(lista, limpiar = false) {
  if (limpiar) matriz.innerHTML = '';

  lista.forEach((p, i) => {
    const tarjeta = crearTarjeta(p);
    tarjeta.style.animationDelay = `${i * 0.03}s`;
    matriz.appendChild(tarjeta);
  });

  ajustarTamaños();
  numeroResultados.textContent = matriz.querySelectorAll('.tarjeta-pokemon').length;
}

function ajustarTamaños() {
  const tarjetas = [...matriz.querySelectorAll('.tarjeta-pokemon')];
  tarjetas.forEach(t => t.classList.remove('tamaño-gigante', 'tamaño-grande', 'tamaño-mediano'));

  const n = tarjetas.length;
  if      (n === 1)      tarjetas[0].classList.add('tamaño-gigante');
  else if (n === 2)      tarjetas.forEach(t => t.classList.add('tamaño-grande'));
  else if (n >= 3 && n <= 6) tarjetas.forEach(t => t.classList.add('tamaño-mediano'));
}

/* Carga inicial  */
async function iniciar() {
  mostrarCarga(true);
  sinResultados.hidden     = true;
  mensajeBusq.textContent  = '';

  listaTodos = await fetch(`${URL_BASE}/pokemon?limit=1302`).then(r => r.json()).then(d => d.results);

  const primeros = listaTodos.slice(0, POR_PAGINA);
  offset = POR_PAGINA;

  const pokemon = await getVarios(primeros);
  renderizar(pokemon, true);
  botonCargarMas.hidden = false;
  mostrarCarga(false);
}

/*  Buscar  */
async function buscar() {
  const termino = campoBusqueda.value.trim().toLowerCase();
  if (!termino) { reiniciar(); return; }

  mostrarCarga(true);
  hayBusqueda             = true;
  botonCargarMas.hidden   = true;
  mensajeBusq.textContent = '';
  botonLimpiar.hidden     = false;

  let resultados = [];

  if (/^\d+$/.test(termino)) {
    const p = await getPokemon(termino);
    if (p) resultados = [p];
  } else {
    const coincidencias = listaTodos.filter(p => p.name.includes(termino)).slice(0, 48);
    if (coincidencias.length) resultados = await getVarios(coincidencias);
    else {
      const p = await getPokemon(termino);
      if (p) resultados = [p];
    }
  }

  if (resultados.length === 0) {
    matriz.innerHTML = '';
    sinResultados.hidden = false;
    numeroResultados.textContent = 0;
  } else {
    sinResultados.hidden = true;
    renderizar(resultados, true);
  }

  mostrarCarga(false);
}

/*  Reiniciar  */
function reiniciar() {
  campoBusqueda.value     = '';
  botonLimpiar.hidden     = true;
  hayBusqueda             = false;
  sinResultados.hidden    = true;
  mensajeBusq.textContent = '';
  iniciar();
}

/*  Cargar más  */
async function cargarMas() {
  if (hayBusqueda || offset >= listaTodos.length) return;
  mostrarCarga(true);

  const sig = listaTodos.slice(offset, offset + 24);
  offset += 24;
  const nuevos = await getVarios(sig);
  renderizar(nuevos, false);

  if (offset >= listaTodos.length) botonCargarMas.hidden = true;
  mostrarCarga(false);
}

/* Eventos  */
botonBuscar.addEventListener('click', buscar);
campoBusqueda.addEventListener('keydown', e => { if (e.key === 'Enter') buscar(); });
campoBusqueda.addEventListener('input', () => { botonLimpiar.hidden = campoBusqueda.value.trim() === ''; });
botonLimpiar.addEventListener('click', reiniciar);
botonVerTodos.addEventListener('click', reiniciar);
botonCargarMas.addEventListener('click', cargarMas);

/*  Arrancar  */
iniciar();