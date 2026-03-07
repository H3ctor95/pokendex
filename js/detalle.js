

const URL_BASE = 'https://pokeapi.co/api/v2';

/* Debilidades por tipo */
const DEBILIDADES = {
  normal:   ['fighting'],
  fire:     ['water', 'ground', 'rock'],
  water:    ['electric', 'grass'],
  grass:    ['fire', 'ice', 'poison', 'flying', 'bug'],
  electric: ['ground'],
  ice:      ['fire', 'fighting', 'rock', 'steel'],
  fighting: ['flying', 'psychic', 'fairy'],
  poison:   ['ground', 'psychic'],
  ground:   ['water', 'grass', 'ice'],
  flying:   ['electric', 'ice', 'rock'],
  psychic:  ['bug', 'ghost', 'dark'],
  bug:      ['fire', 'flying', 'rock'],
  rock:     ['water', 'grass', 'fighting', 'ground', 'steel'],
  ghost:    ['ghost', 'dark'],
  dragon:   ['ice', 'dragon', 'fairy'],
  dark:     ['fighting', 'bug', 'fairy'],
  steel:    ['fire', 'fighting', 'ground'],
  fairy:    ['poison', 'steel'],
};

/* Nombres de estadísticas en español */
const NOMBRE_STAT = {
  'hp':              'Vida (HP)',
  'attack':          'Ataque',
  'defense':         'Defensa',
  'special-attack':  'At. Especial',
  'special-defense': 'Def. Especial',
  'speed':           'Velocidad',
};

/* Colores de barras */
const COLOR_STAT = {
  'hp':              '#06d6a0',
  'attack':          '#e63946',
  'defense':         '#4cc9f0',
  'special-attack':  '#ff9f1c',
  'special-defense': '#7b2d8b',
  'speed':           '#ffd60a',
};

/*  Utilidades  */
const $ = id => document.getElementById(id);
const cap = t => t.charAt(0).toUpperCase() + t.slice(1).replace(/-/g, ' ');
const fmt = n => '#' + String(n).padStart(3, '0');

/*  API  */
async function get(url) {
  const r = await fetch(url);
  return r.ok ? r.json() : null;
}

/*  Render principal  */
function renderPrincipal(p) {
  const img = p.sprites?.other?.['official-artwork']?.front_default || p.sprites?.front_default || '';

  $('imagen-principal').src = img;
  $('imagen-principal').alt = cap(p.name);
  $('sprite-normal').src    = p.sprites?.front_default || '';
  $('sprite-shiny').src     = p.sprites?.front_shiny   || '';
  $('numero-pokemon').textContent = fmt(p.id);
  $('nombre-pokemon').textContent = cap(p.name);
  $('tipos-pokemon').innerHTML    = p.types.map(t =>
    `<span class="insignia-tipo tipo-${t.type.name}">${t.type.name}</span>`
  ).join('');
  $('altura-pokemon').textContent     = `${(p.height / 10).toFixed(1)} m`;
  $('peso-pokemon').textContent       = `${(p.weight / 10).toFixed(1)} kg`;
  $('experiencia-pokemon').textContent = p.base_experience ?? '—';
  $('navegacion-nombre').textContent  = cap(p.name);
  document.title = `PokéDex — ${cap(p.name)}`;

  $('bloque-superior').hidden = false;
}

/*  Descripción  */
function renderDescripcion(especie) {
  if (!especie) return;
  const entradas = especie.flavor_text_entries || [];
  const texto = (
    entradas.find(e => e.language.name === 'es') ||
    entradas.find(e => e.language.name === 'en')
  )?.flavor_text || '';
  $('descripcion-pokemon').textContent = texto.replace(/\f|\n/g, ' ');
}

/*  Estadísticas  */
function renderEstadisticas(stats) {
  $('lista-estadisticas').innerHTML = stats.map(s => `
    <div class="estadistica-fila">
      <span class="estadistica-nombre">${NOMBRE_STAT[s.stat.name] || cap(s.stat.name)}</span>
      <span class="estadistica-numero">${s.base_stat}</span>
      <div class="estadistica-barra-contenedor">
        <div class="estadistica-barra-relleno"
          style="background:${COLOR_STAT[s.stat.name] || '#888'}"
          data-ancho="${Math.min(s.base_stat / 255 * 100, 100).toFixed(1)}">
        </div>
      </div>
    </div>
  `).join('');

  /* Animar barras con un frame de retraso */
  requestAnimationFrame(() => requestAnimationFrame(() => {
    document.querySelectorAll('.estadistica-barra-relleno').forEach(b => {
      b.style.width = b.dataset.ancho + '%';
    });
  }));
}

/*  Habilidades  */
function renderHabilidades(abilities) {
  $('lista-habilidades').innerHTML = abilities.map(a => `
    <div class="habilidad-item">
      ${cap(a.ability.name)}
      ${a.is_hidden ? '<span class="habilidad-oculta-insignia">Oculta</span>' : ''}
    </div>
  `).join('');
}

/*  Tipos y debilidades  */
function renderTiposDebilidades(types) {
  $('insignias-tipos').innerHTML = types.map(t =>
    `<span class="insignia-tipo tipo-${t.type.name}">${t.type.name}</span>`
  ).join('');

  const debilidades = [...new Set(types.flatMap(t => DEBILIDADES[t.type.name] || []))];
  $('insignias-debilidades').innerHTML = debilidades.map(d =>
    `<span class="insignia-tipo tipo-${d}">${d}</span>`
  ).join('');
}

/*  Datos generales  */
function renderDatos(p, esp) {
  const filas = [
    ['Generación',   esp?.generation?.name ? cap(esp.generation.name.replace('generation-', 'Gen. ')) : '—'],
    ['Categoría',    esp?.genera?.find(g => g.language.name === 'es')?.genus || esp?.genera?.find(g => g.language.name === 'en')?.genus || '—'],
    ['Hábitat',      esp?.habitat?.name ? cap(esp.habitat.name) : '—'],
    ['Color',        esp?.color?.name   ? cap(esp.color.name)   : '—'],
    ['Legendario',   esp?.is_legendary  ? 'Sí' : 'No'],
    ['Mítico',       esp?.is_mythical   ? 'Sí' : 'No'],
    ['Tasa captura', esp?.capture_rate  ?? '—'],
  ];

  $('tabla-datos').innerHTML = filas.map(([e, v]) => `
    <div class="datos-fila">
      <span class="datos-etiqueta">${e}</span>
      <span class="datos-valor">${v}</span>
    </div>
  `).join('');
}

/*  Evoluciones  */
function aplanarCadena(nodo, lista = []) {
  if (!nodo) return lista;
  lista.push(nodo.species.name);
  nodo.evolves_to?.forEach(n => aplanarCadena(n, lista));
  return lista;
}

async function renderEvoluciones(urlCadena, idActual) {
  const datos = await get(urlCadena);
  if (!datos) return;

  const nombres = aplanarCadena(datos.chain);
  if (nombres.length <= 1) return;

  const contenedor = $('cadena-evoluciones');
  contenedor.innerHTML = '';

  for (let i = 0; i < nombres.length; i++) {
    if (i > 0) {
      const flecha = document.createElement('span');
      flecha.className   = 'evolucion-flecha';
      flecha.textContent = '→';
      contenedor.appendChild(flecha);
    }

    const poke = await get(`${URL_BASE}/pokemon/${nombres[i]}`);
    if (!poke) continue;

    const img = poke.sprites?.other?.['official-artwork']?.front_default || poke.sprites?.front_default || '';
    const div = document.createElement('div');
    div.className = 'evolucion-item' + (poke.id === idActual ? ' activo' : '');
    div.innerHTML = `
      <img class="evolucion-imagen" src="${img}" alt="${poke.name}" loading="lazy" />
      <span class="evolucion-nombre">${cap(poke.name)}</span>
    `;

    div.addEventListener('click', () => {
      if (poke.id !== idActual) window.location.href = `detalle.html?id=${poke.id}`;
    });

    contenedor.appendChild(div);
  }

  $('bloque-evoluciones').hidden = false;
}

/*  Miniaturas normal / shiny  */
let urlNormal = '';
let urlShiny  = '';

function activarMiniatura(tipo) {
  $('imagen-principal').src = tipo === 'shiny' ? urlShiny : urlNormal;
  $('miniatura-normal').classList.toggle('activa', tipo === 'normal');
  $('miniatura-shiny').classList.toggle('activa', tipo === 'shiny');
}

$('miniatura-normal').addEventListener('click', () => activarMiniatura('normal'));
$('miniatura-shiny').addEventListener('click',  () => activarMiniatura('shiny'));

/*  Función principal  */
async function cargar() {
  const id = new URLSearchParams(window.location.search).get('id');
  if (!id) { $('mensaje-error').hidden = false; $('indicador-carga-detalle').hidden = true; return; }

  try {
    const p = await get(`${URL_BASE}/pokemon/${id}`);
    if (!p) throw new Error('Pokémon no encontrado');

    /* Guardar URLs para las miniaturas */
    urlNormal = p.sprites?.other?.['official-artwork']?.front_default || p.sprites?.front_default || '';
    urlShiny  = p.sprites?.other?.['official-artwork']?.front_shiny   || p.sprites?.front_shiny  || urlNormal;

    renderPrincipal(p);
    renderEstadisticas(p.stats);
    renderHabilidades(p.abilities);
    renderTiposDebilidades(p.types);

    const especie = await get(p.species.url);
    renderDescripcion(especie);
    renderDatos(p, especie);

    $('bloques-inferiores').hidden = false;

    if (especie?.evolution_chain?.url) {
      await renderEvoluciones(especie.evolution_chain.url, p.id);
    }

  } catch (e) {
    console.error(e);
    $('mensaje-error').hidden = false;
  } finally {
    $('indicador-carga-detalle').hidden = true;
  }
}

/*  Eventos  */
$('boton-volver').addEventListener('click', () => { window.location.href = '../index.html'; });
$('boton-reintentar').addEventListener('click', () => { window.location.href = '../index.html'; });

/*  Arrancar  */
cargar();