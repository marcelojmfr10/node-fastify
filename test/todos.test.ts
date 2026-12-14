import { buildApp } from '../src/app.js';

const UNKNOWN_ID = '00000000-0000-4000-8000-000000000000';

describe('Todos', () => {
  let app: ReturnType<typeof buildApp>;

  beforeEach(async () => {
    app = buildApp();
    await app.ready();
  });

  afterEach(async () => {
    await app.close();
  });

  const create = (payload: object) =>
    app.inject({ method: 'POST', url: '/todos', payload });

  it('creates a todo, not completed by default', async () => {
    const res = await create({ title: '  Buy milk  ' });

    expect(res.statusCode).toBe(201);
    expect(res.json()).toEqual({
      id: expect.any(String),
      title: 'Buy milk',
      completed: false,
      createdAt: expect.any(String),
    });
  });

  it.each([
    ['missing title', {}],
    ['blank title', { title: '   ' }],
    ['non-string title', { title: 5 }],
    ['title too long', { title: 'a'.repeat(201) }],
    ['unknown property', { title: 'ok', owner: 'me' }],
  ])('rejects create with %s', async (_name, payload) => {
    const res = await create(payload);

    expect(res.statusCode).toBe(400);
  });

  it('lists todos', async () => {
    await create({ title: 'one' });
    await create({ title: 'two' });

    const res = await app.inject({ method: 'GET', url: '/todos' });

    expect(res.statusCode).toBe(200);
    expect(res.json().map((t: { title: string }) => t.title)).toEqual([
      'one',
      'two',
    ]);
  });

  it('gets one todo', async () => {
    const todo = (await create({ title: 'one' })).json();

    const res = await app.inject({ method: 'GET', url: `/todos/${todo.id}` });

    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual(todo);
  });

  it('updates only the sent fields', async () => {
    const todo = (await create({ title: 'one' })).json();

    const res = await app.inject({
      method: 'PATCH',
      url: `/todos/${todo.id}`,
      payload: { completed: true },
    });

    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ ...todo, completed: true });
  });

  it.each([
    ['null title', { title: null }],
    ['null completed', { completed: null }],
    ['non-boolean completed', { completed: 'yes' }],
    ['id override', { id: UNKNOWN_ID }],
  ])('rejects update with %s', async (_name, payload) => {
    const todo = (await create({ title: 'one' })).json();

    const res = await app.inject({
      method: 'PATCH',
      url: `/todos/${todo.id}`,
      payload,
    });

    expect(res.statusCode).toBe(400);
  });

  it('deletes a todo', async () => {
    const { id } = (await create({ title: 'one' })).json();

    const res = await app.inject({ method: 'DELETE', url: `/todos/${id}` });

    expect(res.statusCode).toBe(204);
    const after = await app.inject({ method: 'GET', url: `/todos/${id}` });
    expect(after.statusCode).toBe(404);
  });

  it.each(['GET', 'PATCH', 'DELETE'] as const)(
    '%s returns 404 for an unknown id',
    async (method) => {
      const res = await app.inject({
        method,
        url: `/todos/${UNKNOWN_ID}`,
        ...(method === 'PATCH' && { payload: { completed: true } }),
      });

      expect(res.statusCode).toBe(404);
      expect(res.json().message).toBe(`Todo ${UNKNOWN_ID} not found`);
    },
  );

  it('returns 400 for a malformed id', async () => {
    const res = await app.inject({ method: 'GET', url: '/todos/abc' });

    expect(res.statusCode).toBe(400);
  });
});
