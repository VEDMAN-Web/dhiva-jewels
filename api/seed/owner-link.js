// Prints a one-time link for the owner to choose a password. Run: npm run owner-link -- name@example.com
import { connect, disconnect } from '../src/db.js';
import { inviteOwner } from '../src/auth.js';

const email = process.argv[2];
if (!/^\S+@\S+\.\S+$/.test(email ?? '')) { console.error('Add the email, for example: npm run owner-link -- name@example.com'); process.exit(1); }
await connect();
console.log(`${process.env.ADMIN_URL ?? 'http://localhost:3101'}/welcome#${await inviteOwner(email)}`);
await disconnect();
