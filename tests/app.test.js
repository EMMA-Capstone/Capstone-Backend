const request = require('supertest');
const app = require('../src/app'); // Import the Express app

describe('Express App', () => {
    it('should respond with "Hello, Express!" on GET /', async () => {
        const res = await request(app).get('/');
        expect(res.statusCode).toBe(200);
        expect(res.text).toBe('Hello, Express!');
    });

    it('should return 404 for an unknown route', async () => {
        const res = await request(app).get('/unknown');
        expect(res.statusCode).toBe(404);
    });
});
