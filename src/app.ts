import type { TypeBoxTypeProvider } from '@fastify/type-provider-typebox';
import Fastify from 'fastify';
import { todosRoutes } from './todos/todos.routes.js';

export function buildApp() {
  const app = Fastify({
    // Fastify's defaults coerce types (null -> false, 5 -> "5") and silently
    // drop unknown properties. Both must be rejected with a 400 instead.
    ajv: { customOptions: { coerceTypes: false, removeAdditional: false } },
  }).withTypeProvider<TypeBoxTypeProvider>();

  app.register(todosRoutes, { prefix: '/todos' });

  return app;
}
