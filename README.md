# Reddit’s Game of the Day Hackathon

> **GitHub topics (pendientes de añadir):** `reddit`, `devvit`, `game`, `daily-game`, `typescript`, `react`, `redis`

> **Estado:** abierto; cierre **8-dic-2026, 18:00 PST** (9-dic-2026, 03:00 CET). Online, 18+, todos los países.
> Proyecto: [`app/`](app/) — **Rune Vault**, un juego de deducción diario en Devvit Web.
> Pack de envío: [`SUBMISSION.md`](SUBMISSION.md). Checklist: [`CHECKLIST-ALEJANDRO.md`](CHECKLIST-ALEJANDRO.md).

## Qué es y qué busca

- Hackathon virtual de Reddit para crear **juegos diarios** dentro de Reddit con Devvit Web.
- Busca experiencias “bite-sized” con variedad y rejugabilidad: retos diarios, puzzles, prompts o mapas, integrados en el ecosistema de Reddit.

## Tema / categorías / retos

- **Best Daily Game**: juego diario nuevo para usuarios de Reddit.
- **Best Ported Daily Game**: mejor juego diario portado desde otra plataforma o con IP propia.
- Bonus por usar funciones de Reddit: Devvit Journeys, flair, comentarios, Snoovatars, rachas, etc.

## Qué se envía exactamente

- Enlace a la app en `developers.reddit.com`.
- Enlace al subreddit y a un post público que ejecute el juego (demo).
- Encuesta de feedback opcional para el premio de feedback.
- No hace falta publicar la app: puede quedarse privada durante el hackathon.

## Formato y límites

- Evento **11-nov → 8-dic-2026**; envío hasta el **8-dic-2026, 18:00 PST**.
- El juego debe construirse sobre **Devvit Web** y cumplir las Devvit Rules.
- No se aceptan juegos que no corran en Reddit; se recomienda no publicar hasta después del evento.
- Materiales en inglés; el vídeo, si se incluye, debe durar **menos de 1 minuto**.

## Elegibilidad

- **18 años o más**; todos los países/territorios salvo excepciones estándar.
- Participación individual o en equipo; sin cuota anunciada (confirmar).

## Cierre exacto

- **8-dic-2026, 18:00 PST** (UTC−8) = **9-dic-2026, 03:00 CET**.

## Cuota y premios

- Sin cuota anunciada (confirmar).
- **$35.000**: Best Daily Game **$15.000**; Best Ported Daily Game **$6.000**; 10 menciones de **$1.000**; 6 Devvit Helper de **$500**; 5 Feedback de **$200**.

## Proceso / fechas clave

- 11-nov-2026: empieza el hackathon.
- 8-dic-2026: cierre de envío.
- 8–14-dic-2026: juicio; ganadores ~16-dic-2026.

## Enlace oficial

- Devpost: <https://redditgameofday2026.devpost.com/>
- Reglas: <https://redditgameofday2026.devpost.com/rules>
- Devvit: <https://developers.reddit.com/docs/introduction/intro-games>

## Proyecto

**Rune Vault** — cuatro runas, seis colores, ocho intentos y un código nuevo
cada día. El código se deriva de la fecha UTC con un PRNG con semilla, así que
todos los jugadores del subreddit reciben el mismo puzle. Incluye rachas,
leaderboard diario y publicación del resultado como comentario sin spoilers.

- `app/src/shared/game.ts` — motor de reglas puro y testeable.
- `app/src/server/` — Hono + Redis + Reddit API.
- `app/src/client/` — React 19 + Tailwind 4 (splash inline + juego expandido).
- `app/tests/` — 32 tests unitarios.

## Estado verificado

- `npm run test:unit`: **32/32**.
- `npx tsc --build`: limpio.
- `npm run build`: OK (`dist/client` + `dist/server`).

## Checklist de envío

1. `npm run login` y crear/registrar la app `rune-vault`.
2. `npm run deploy` e instalar en el subreddit de demo.
3. Probar el post real: juego, victoria, derrota, racha, leaderboard y comentario.
4. Revisar el vídeo <1 min (`video-edit/rune-vault-demo.mp4`) y subirlo a YouTube.
5. Enviar en Devpost antes del **8-dic-2026, 18:00 PST**.
