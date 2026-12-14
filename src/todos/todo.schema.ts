import { Type, type Static } from 'typebox';

const title = Type.String({ minLength: 1, maxLength: 200 });

export const Todo = Type.Object({
  id: Type.String({ format: 'uuid' }),
  title,
  completed: Type.Boolean(),
  createdAt: Type.String({ format: 'date-time' }),
});

export const CreateTodo = Type.Object(
  { title },
  { additionalProperties: false },
);

export const UpdateTodo = Type.Object(
  {
    title: Type.Optional(title),
    completed: Type.Optional(Type.Boolean()),
  },
  { additionalProperties: false },
);

export const IdParam = Type.Object({ id: Type.String({ format: 'uuid' }) });

export type Todo = Static<typeof Todo>;
export type CreateTodo = Static<typeof CreateTodo>;
export type UpdateTodo = Static<typeof UpdateTodo>;
