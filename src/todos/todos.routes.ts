import type { FastifyPluginAsyncTypebox } from '@fastify/type-provider-typebox';
import type { preValidationHookHandler } from 'fastify';
import { Type } from 'typebox';
import { CreateTodo, IdParam, Todo, UpdateTodo } from './todo.schema.js';
import { TodosService } from './todos.service.js';

// JSON Schema only validates, so trim before it runs: a blank title must fail.
const trimTitle: preValidationHookHandler = async (request) => {
  const body = request.body as { title?: unknown } | undefined;
  if (typeof body?.title === 'string') body.title = body.title.trim();
};

export const todosRoutes: FastifyPluginAsyncTypebox = async (app) => {
  const todos = new TodosService();

  app.post(
    '/',
    {
      schema: { body: CreateTodo, response: { 201: Todo } },
      preValidation: trimTitle,
    },
    async (request, reply) => {
      reply.code(201);
      return todos.create(request.body);
    },
  );

  app.get('/', { schema: { response: { 200: Type.Array(Todo) } } }, async () =>
    todos.findAll(),
  );

  app.get(
    '/:id',
    { schema: { params: IdParam, response: { 200: Todo } } },
    async (request) => todos.findOne(request.params.id),
  );

  app.patch(
    '/:id',
    {
      schema: { params: IdParam, body: UpdateTodo, response: { 200: Todo } },
      preValidation: trimTitle,
    },
    async (request) => todos.update(request.params.id, request.body),
  );

  app.delete(
    '/:id',
    { schema: { params: IdParam } },
    async (request, reply) => {
      todos.remove(request.params.id);
      return reply.code(204).send();
    },
  );
};
