const { describe, it, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');

const db = require('../src/config/db');

// In-memory store to simulate MySQL rows for isolated endpoint testing
let mockStudents = [];
let nextId = 1;

db.pool.getConnection = async () => ({
  ping: async () => true,
  release: () => {},
});

db.pool.execute = async (sql, params = []) => {
  if (sql.startsWith('INSERT INTO students')) {
    const [roll_number, first_name, last_name, email, phone, course, semester, enrollment_date, status] = params;
    const duplicate = mockStudents.find((s) => s.roll_number === roll_number || s.email === email);
    if (duplicate) {
      const err = new Error('Duplicate entry');
      err.code = 'ER_DUP_ENTRY';
      throw err;
    }
    const newStudent = {
      id: nextId++,
      roll_number,
      first_name,
      last_name,
      email,
      phone,
      course,
      semester,
      enrollment_date,
      status,
    };
    mockStudents.push(newStudent);
    return [{ insertId: newStudent.id }];
  }

  if (sql.startsWith('SELECT COUNT(*) AS total FROM students')) {
    return [[{ total: mockStudents.length }]];
  }

  if (sql.startsWith('SELECT * FROM students WHERE id = ?')) {
    const id = params[0];
    return [mockStudents.filter((s) => s.id === id)];
  }

  if (sql.startsWith('UPDATE students SET')) {
    const id = params[params.length - 1];
    const student = mockStudents.find((s) => s.id === id);
    if (!student) return [{ affectedRows: 0 }];
    const setClause = sql.slice(sql.indexOf('SET ') + 4, sql.indexOf(' WHERE'));
    const fields = setClause.split(', ').map((part) => part.split(' = ')[0]);
    fields.forEach((field, idx) => {
      student[field] = params[idx];
    });
    return [{ affectedRows: 1 }];
  }

  if (sql.startsWith('DELETE FROM students WHERE id = ?')) {
    const id = params[0];
    const idx = mockStudents.findIndex((s) => s.id === id);
    if (idx === -1) return [{ affectedRows: 0 }];
    mockStudents.splice(idx, 1);
    return [{ affectedRows: 1 }];
  }

  throw new Error(`Unhandled mock execute SQL: ${sql}`);
};

db.pool.query = async (sql) => {
  if (sql.startsWith('SELECT * FROM students')) {
    return [[...mockStudents].reverse()];
  }
  throw new Error(`Unhandled mock query SQL: ${sql}`);
};

const app = require('../src/app');

let server;
let baseUrl;

async function request(method, path, body) {
  const options = {
    method,
    headers: {},
  };
  if (body !== undefined) {
    options.headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(body);
  }
  const res = await fetch(`${baseUrl}${path}`, options);
  const data = await res.json();
  return { status: res.status, data };
}

describe('Student Management REST API', () => {
  before(async () => {
    server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const { port } = server.address();
    baseUrl = `http://127.0.0.1:${port}`;
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
  });

  beforeEach(() => {
    mockStudents = [];
    nextId = 1;
  });

  it('GET /health returns 200 and connected status', async () => {
    const res = await request('GET', '/health');
    assert.equal(res.status, 200);
    assert.equal(res.data.success, true);
    assert.equal(res.data.database, 'connected');
  });

  it('POST /api/students registers a student and returns 201', async () => {
    const res = await request('POST', '/api/students', {
      roll_number: 'CS2026001',
      first_name: 'Aarav',
      last_name: 'Sharma',
      email: 'aarav@example.com',
      course: 'Computer Science',
      semester: 3,
    });
    assert.equal(res.status, 201);
    assert.equal(res.data.success, true);
    assert.equal(res.data.data.roll_number, 'CS2026001');
    assert.equal(res.data.data.id, 1);
  });

  it('POST /api/students rejects invalid payload with 400', async () => {
    const res = await request('POST', '/api/students', {
      first_name: 'MissingFields',
    });
    assert.equal(res.status, 400);
    assert.equal(res.data.success, false);
    assert.ok(Array.isArray(res.data.errors));
  });

  it('POST /api/students returns 409 on duplicate roll_number or email', async () => {
    const payload = {
      roll_number: 'CS2026001',
      first_name: 'Aarav',
      last_name: 'Sharma',
      email: 'aarav@example.com',
      course: 'Computer Science',
    };
    await request('POST', '/api/students', payload);
    const dupRes = await request('POST', '/api/students', payload);
    assert.equal(dupRes.status, 409);
    assert.equal(dupRes.data.success, false);
  });

  it('GET /api/students and GET /api/students/:id retrieve students', async () => {
    await request('POST', '/api/students', {
      roll_number: 'CS2026001',
      first_name: 'Aarav',
      last_name: 'Sharma',
      email: 'aarav@example.com',
      course: 'Computer Science',
    });

    const listRes = await request('GET', '/api/students');
    assert.equal(listRes.status, 200);
    assert.equal(listRes.data.count, 1);

    const singleRes = await request('GET', '/api/students/1');
    assert.equal(singleRes.status, 200);
    assert.equal(singleRes.data.data.first_name, 'Aarav');

    const missingRes = await request('GET', '/api/students/999');
    assert.equal(missingRes.status, 404);
  });

  it('PUT /api/students/:id updates an existing student', async () => {
    await request('POST', '/api/students', {
      roll_number: 'CS2026001',
      first_name: 'Aarav',
      last_name: 'Sharma',
      email: 'aarav@example.com',
      course: 'Computer Science',
      semester: 3,
    });

    const updateRes = await request('PUT', '/api/students/1', {
      semester: 4,
      status: 'graduated',
    });
    assert.equal(updateRes.status, 200);
    assert.equal(updateRes.data.data.semester, 4);
    assert.equal(updateRes.data.data.status, 'graduated');
  });

  it('DELETE /api/students/:id deletes an existing student', async () => {
    await request('POST', '/api/students', {
      roll_number: 'CS2026001',
      first_name: 'Aarav',
      last_name: 'Sharma',
      email: 'aarav@example.com',
      course: 'Computer Science',
    });

    const delRes = await request('DELETE', '/api/students/1');
    assert.equal(delRes.status, 200);
    assert.equal(delRes.data.success, true);

    const getRes = await request('GET', '/api/students/1');
    assert.equal(getRes.status, 404);
  });
});
