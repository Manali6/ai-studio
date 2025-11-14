import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Use a test database
process.env.DATABASE_PATH = path.join(__dirname, 'test.db');
process.env.JWT_SECRET = 'test-secret-key-for-testing-only';
process.env.PORT = '0'; // Use random port for tests

// Clean up test database before and after tests
beforeAll(() => {
    if (fs.existsSync(process.env.DATABASE_PATH!)) {
        fs.unlinkSync(process.env.DATABASE_PATH!);
    }
});

afterAll(() => {
    if (fs.existsSync(process.env.DATABASE_PATH!)) {
        fs.unlinkSync(process.env.DATABASE_PATH!);
    }
});
