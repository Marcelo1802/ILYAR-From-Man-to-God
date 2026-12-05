# ILYAR: From Man to God

*Six gods rule the kingdom. One mortal will take their thrones.*

Action platformer 2.5D em Three.js, no estilo *The Rogue Prince of Persia*. Ilyar, um jovem pastor, tem a Centelha: o poder de absorver a força de cada inimigo que derrota. Para libertar o reino de Erezar, ele precisa derrubar os seis deuses e monstros que o governam, e a cada vitória fica mais forte e menos humano.

## Como jogar

Abra `index.html` num navegador moderno (o Three.js é carregado via CDN).

## Estrutura

- `src/head.html`: HTML, CSS, HUD e menus
- `src/core.js`: engine, input, materiais e utilidades
- `src/world.js`: construção do cenário e física
- `src/fx.js`: partículas, moedas e efeitos
- `src/actors.js`: jogador, inimigos, arco e relíquias
- `src/level2.js` a `src/level6.js`: fases II a VI
- `src/game.js`: loop, câmera, menus e registro das fases
- `build.sh`: junta tudo em `index.html`
- `tools/`: scripts de teste (Playwright) e capturas

## Build

```bash
./build.sh
```
