# Pokendex

Pokendex es una aplicación web que permite explorar y visualizar información de Pokémon. El proyecto incluye una página principal y una página de detalles para cada Pokémon.

## Estructura del proyecto

- `index.html`: Página principal de la Pokendex.
- `css/style.css`: Estilos de la aplicación.
- `detalles/detalle.html`: Página de detalles de cada Pokémon.
- `js/scrip.js`: Lógica principal de la Pokendex.
- `js/detalle.js`: Lógica para la página de detalles.

## Características

- Visualización de una lista de Pokémon.
- Consulta de detalles individuales de cada Pokémon.
- Estilo moderno y responsivo.

## Cómo usar

1. Abre `index.html` en tu navegador para ver la Pokendex.
2. Haz clic en un Pokémon para ver sus detalles.

## Recomendaciones

- Para una mejor experiencia, utiliza Live Server o un servidor local.
- Asegúrate de que las rutas relativas sean correctas al abrir archivos directamente.

## Autor

Proyecto creado por Hector.

## Página publicada

Puedes acceder a la Pokendex en línea a través de GitHub Pages:

[Pokendex en GitHub Pages](https://h3ctor95.github.io/pokendex/index.html)

## API utilizada

Este proyecto utiliza la API pública de PokéAPI (https://pokeapi.co/) para obtener información de los Pokémon.

### Peticiones

- Las peticiones se realizan mediante JavaScript usando `fetch` para obtener datos de la lista de Pokémon y detalles individuales.
- Los datos obtenidos incluyen nombre, imagen, tipos y estadísticas de cada Pokémon.

Ejemplo de petición:

```js
fetch('https://pokeapi.co/api/v2/pokemon/1')
	.then(response => response.json())
	.then(data => {
		// Procesar datos del Pokémon
	});
```
