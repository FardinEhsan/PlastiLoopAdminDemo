// Creates an administrator account. You type the details; the password is hashed before it is saved.
import 'dotenv/config';
import readline from 'node:readline';
import bcrypt from 'bcryptjs';
import { pool } from '../src/db.js';

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
let hidden = false;
const write = rl._writeToOutput.bind(rl);
rl._writeToOutput = (text) => { if (!hidden) write(text); }; // hides typed characters while hidden = true
const ask = (label, hide = false) => new Promise((resolve) => {
  process.stdout.write(label);
  hidden = hide;
  rl.question('', (answer) => { hidden = false; if (hide) process.stdout.write('\n'); resolve(answer); });
});

try {
  const name = (await ask('Full name: ')).trim();
  const email = (await ask('Email: ')).trim().toLowerCase();
  const password = await ask('Password (min 8 characters): ', true);
  const again = await ask('Repeat password: ', true);

  if (!name || !email.includes('@')) throw new Error('Enter a name and a valid email.');
  if (password.length < 8) throw new Error('The password must be at least 8 characters.');
  if (password !== again) throw new Error('The passwords do not match.');

  const hash = await bcrypt.hash(password, 12);
  await pool.execute('INSERT INTO administrators (name, email, password_hash) VALUES (?, ?, ?)', [name, email, hash]);
  console.log(`Administrator created. You can now log in as ${email}.`);
} catch (err) {
  console.error(err.code === 'ER_DUP_ENTRY' ? 'An administrator with that email already exists.' : `Failed: ${err.message}`);
  process.exitCode = 1;
} finally {
  rl.close();
  await pool.end();
}
