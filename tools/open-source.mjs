// Opens source.bin, the readable source of the site.
// usage: node tools/open-source.mjs <new folder>      (the code is asked for, and is not kept)
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import readline from 'node:readline/promises'; import { execFileSync } from 'node:child_process';
const to = process.argv[2];
if (!to || fs.existsSync(to)) { console.error('give the name of a folder that does not exist yet'); process.exit(1); }
const rl = readline.createInterface({ input: process.stdin, output: process.stderr }), code = (await rl.question('code: ')).replace(/\D/g, ''); rl.close();
const box = fs.readFileSync(path.join(import.meta.dirname, '..', 'source.bin')), key = crypto.pbkdf2Sync(code, Buffer.from('Fp9ACL0oQv9VISaWgFeBlQ==', 'base64'), 1500000, 32, 'sha256');
const d = crypto.createDecipheriv('aes-256-gcm', key, box.subarray(0, 12)); d.setAuthTag(box.subarray(-16));
let tar; try { tar = Buffer.concat([d.update(box.subarray(12, -16)), d.final()]); } catch (e) { console.error('wrong code'); process.exit(1); }
fs.mkdirSync(to, { recursive: true }); execFileSync('tar', ['-xzf', '-', '-C', to], { input: tar }); console.log('opened in ' + to);
