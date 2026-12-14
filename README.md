# todos-api

API de tareas con Fastify y TypeScript, sin framework encima. Datos en memoria: se pierden al reiniciar.

## Uso

```bash
pnpm install
pnpm dev   # http://localhost:3000 (cambiar con PORT)
```

## Endpoints

| Método | Ruta         | Body                         | Respuesta |
| ------ | ------------ | ---------------------------- | --------- |
| POST   | `/todos`     | `{ "title" }`                | 201       |
| GET    | `/todos`     |                              | 200       |
| GET    | `/todos/:id` |                              | 200       |
| PATCH  | `/todos/:id` | `{ "title"?, "completed"? }` | 200       |
| DELETE | `/todos/:id` |                              | 204       |

`title`: 1–200 caracteres. Errores: 400 (body o id inválido), 404 (no existe).

## Scripts

```bash
pnpm test        # HTTP con app.inject()
pnpm typecheck
pnpm build && pnpm start
```
