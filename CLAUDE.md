# CLAUDE.md — Reddit’s Game of the Day Hackathon

> Concurso: [`README.md`](README.md). Cierre: **8-dic-2026, 18:00 PST**.
> Online, 18+, todos los países. Proyecto: **Rune Vault** en [`app/`](app/).
> Pack de envío: [`SUBMISSION.md`](SUBMISSION.md).

## Contexto

- Hackathon virtual de Reddit para crear un **juego diario** con Devvit Web.
- Categorías: Best Daily Game, Best Ported Daily Game, menciones y premios de feedback.
- El juego debe correr en Reddit; no hace falta publicarlo, pero sí un subreddit y un post de demo públicos.

## Proyecto

- **Rune Vault**: juego de deducción tipo Mastermind con cuatro runas y seis colores.
- Secreto determinista por fecha UTC: todos juegan el mismo puzle y cambia cada día.
- Ocho intentos, feedback exacto/parcial, puntuación por intentos, racha y leaderboard diario.
- El resultado se publica como comentario sin spoilers con `reddit.submitComment`.
- Stack: Devvit Web 0.15 + React 19 + Tailwind 4 + Hono + Redis + TypeScript.
- Base: plantilla oficial `devvit-template-react` (BSD-3-Clause, licencia conservada).

## Decisiones tomadas

1. No se usa un LLM en runtime: el puzle es local, determinista y sin claves externas.
2. El secreto nunca se envía al cliente hasta que la partida termina.
3. El leaderboard es por instalación (subreddit), el ámbito correcto para un juego de comunidad.
4. La app se queda privada durante el juicio; el hackathon lo permite.
5. El comentario se publica como app (`runAs: 'APP'`), sin suplantar al jugador.

## Estado

- [x] Motor de reglas puro + 12 tests unitarios.
- [x] Servidor Hono + Redis + Reddit API.
- [x] Cliente React/Tailwind (splash inline + juego expandido).
- [x] `tsc --build` limpio y `npm run build` OK.
- [ ] `npm run login` / `deploy` / `install`.
- [ ] Prueba real en el subreddit y vídeo <3 min.
- [ ] Envío en Devpost.

## Siguiente acción

- [ ] `npm run login` y registrar/crear la app.
- [ ] `npm run deploy` e instalar en el subreddit de demo.
- [ ] Probar y grabar el vídeo.
- [ ] Enviar antes del **8-dic-2026, 18:00 PST**.
