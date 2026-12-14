import { randomUUID } from 'node:crypto';
import type { CreateTodo, Todo, UpdateTodo } from './todo.schema.js';

export class TodoNotFoundError extends Error {
  readonly statusCode = 404;

  constructor(id: string) {
    super(`Todo ${id} not found`);
  }
}

/** In-memory storage: data is lost when the process stops. */
export class TodosService {
  private readonly todos = new Map<string, Todo>();

  create({ title }: CreateTodo): Todo {
    const todo: Todo = {
      id: randomUUID(),
      title,
      completed: false,
      createdAt: new Date().toISOString(),
    };
    this.todos.set(todo.id, todo);
    return todo;
  }

  findAll(): Todo[] {
    return [...this.todos.values()];
  }

  findOne(id: string): Todo {
    const todo = this.todos.get(id);
    if (!todo) throw new TodoNotFoundError(id);
    return todo;
  }

  update(id: string, { title, completed }: UpdateTodo): Todo {
    const current = this.findOne(id);
    const updated: Todo = {
      ...current,
      title: title ?? current.title,
      completed: completed ?? current.completed,
    };
    this.todos.set(id, updated);
    return updated;
  }

  remove(id: string): void {
    this.findOne(id);
    this.todos.delete(id);
  }
}
