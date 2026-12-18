// Merge duplicate users (same email ignoring case/spaces) before the unique email index can be built.
// Keeps the oldest user per email, deletes the rest, lowercases the kept email.
// Dry run by default. Usage: node scripts/dedupe-users.js [--apply]
require('dotenv').config();
const mongoose = require('mongoose');

const apply = process.argv.includes('--apply');
const norm = (e) => String(e || '').trim().toLowerCase();

(async () => {
    await mongoose.connect(process.env.MONGO_URI);
    const users = mongoose.connection.collection('users');
    const all = await users.find({}).sort({ _id: 1 }).toArray(); // _id order = creation order
    const groups = new Map();
    for (const u of all) {
        const k = norm(u.email);
        groups.set(k, [...(groups.get(k) || []), u]);
    }
    let removed = 0, renamed = 0;
    for (const [email, list] of groups) {
        const [keep, ...dupes] = list;
        if (dupes.length) {
            console.log(`${email}: keep ${keep._id}, ${apply ? 'delete' : 'would delete'} ${dupes.map((d) => d._id).join(', ')}`);
            removed += dupes.length;
            if (apply) await users.deleteMany({ _id: { $in: dupes.map((d) => d._id) } });
        }
        if (keep.email !== email) {
            renamed++;
            if (apply) await users.updateOne({ _id: keep._id }, { $set: { email } });
        }
    }
    console.log(`${apply ? 'Done' : 'Dry run'}: ${removed} duplicate(s) ${apply ? 'deleted' : 'found'}, ${renamed} email(s) ${apply ? 'lowercased' : 'to lowercase'}. ${apply ? '' : 'Re-run with --apply to change data.'}`);
    await mongoose.disconnect();
})().catch((e) => { console.error(e.message); process.exit(1); });
