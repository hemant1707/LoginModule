require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcrypt');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const UserModel = require('./model/User');

const app = express();
const isProd = process.env.NODE_ENV === 'production';
const str = (v) => (typeof v === 'string' ? v.trim() : '');
const publicUser = (u) => ({ id: u._id, name: u.name, email: u.email });

app.use(express.json());
app.use(cors({ origin: process.env.FRONTEND_URL, credentials: true }));
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({ mongoUrl: process.env.MONGO_URI, collection: 'sessions' }),
    cookie: { maxAge: 1000 * 60 * 60 * 24, httpOnly: true, sameSite: 'lax', secure: isProd }
}));

const requireAuth = (req, res, next) =>
    req.session && req.session.user ? next() : res.status(401).json({ error: 'Unauthorized' });

app.post('/signup', async (req, res) => {
    try {
        const name = str(req.body.name);
        const email = str(req.body.email).toLowerCase();
        const password = typeof req.body.password === 'string' ? req.body.password : '';
        if (!name || !email || password.length < 6) {
            return res.status(400).json({ error: 'Name, email and a password of 6+ characters are required' });
        }
        if (await UserModel.exists({ email })) {
            return res.status(400).json({ error: 'User already exist' });
        }
        const user = await UserModel.create({ name, email, password: await bcrypt.hash(password, 10) });
        res.status(200).json(publicUser(user));
    } catch (err) {
        // unique index hit by a concurrent signup
        if (err.code === 11000) return res.status(400).json({ error: 'User already exist' });
        res.status(500).json({ error: err.message });
    }
});

app.post('/login', async (req, res) => {
    try {
        const email = str(req.body.email).toLowerCase();
        const password = typeof req.body.password === 'string' ? req.body.password : '';
        const user = email && await UserModel.findOne({ email });
        // same answer for unknown email and wrong password: no account enumeration
        if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.status(401).json({ error: 'Invalid Credentials' });
        }
        req.session.regenerate((err) => {
            if (err) return res.status(500).json({ error: 'Login failed' });
            req.session.user = publicUser(user);
            req.session.save((e) => e
                ? res.status(500).json({ error: 'Login failed' })
                : res.status(200).json(publicUser(user)));
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.get('/user', requireAuth, (req, res) => res.status(200).json({ user: req.session.user }));

app.post('/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) return res.status(400).json({ error: 'Logout failed' });
        res.clearCookie('connect.sid');
        res.status(200).json({ message: 'Logout successful' });
    });
});

// listen only once the DB is up, so no request hits a dead connection
mongoose.connect(process.env.MONGO_URI)
    .then(() => UserModel.init()) // build the unique email index before serving
    .then(() => {
        console.log('mongo connected successfully');
        app.listen(process.env.PORT, () => console.log('server is running on port', process.env.PORT));
    })
    .catch((err) => {
        console.error('startup failed:', err.message);
        process.exit(1);
    });
