import express from 'express';
import mongoose from 'mongoose';
import User from '../models/User.js'; // Make sure to add .js extension

const router = express.Router();

const demoUsersByEmail = new Map();
const demoUsersById = new Map();

function isDbConnected() {
    return mongoose.connection.readyState === 1;
}

function getOrCreateDemoUser(email, password) {
    const existing = demoUsersByEmail.get(email);
    if (existing) {
        return existing;
    }

    const user = {
        _id: `demo-${Date.now()}`,
        name: 'Test User',
        email,
        password,
        healthData: [],
        nutrition: [],
    };

    demoUsersByEmail.set(email, user);
    demoUsersById.set(user._id, user);
    return user;
}

// ... (the rest of your login and checkin routes remain exactly the same)

// @route   POST api/login
// @desc    Login user (or register if they don't exist)
router.post('/login', (req, res) => {
    const { email, password } = req.body;
    console.log(`\n--- Login attempt for: ${email} ---`); // Log attempt

    if (!email || !password) {
        console.log("Login failed: Missing email or password.");
        return res.status(400).json({ msg: 'Please enter all fields' });
    }

    if (!isDbConnected()) {
        const user = demoUsersByEmail.get(email);
        if (user) {
            if (password !== user.password) {
                return res.status(400).json({ msg: 'Invalid credentials' });
            }
            return res.json(user);
        }

        const newDemoUser = getOrCreateDemoUser(email, password);
        return res.json(newDemoUser);
    }

    // ... (rest of the function is the same)
    User.findOne({ email })
        .then(user => {
            if (user) {
                console.log("User found in database. Checking password...");
                if (password === user.password) {
                    console.log("Password matches. Login successful.");
                    return res.json(user);
                } else {
                    console.log("Password does NOT match. Invalid credentials.");
                    return res.status(400).json({ msg: 'Invalid credentials' });
                }
            } else {
                console.log("User not found. Creating a new user...");
                const newUser = new User({
                    name: 'Test User',
                    email,
                    password,
                });

                newUser.save()
                    .then(savedUser => {
                        console.log("New user created and saved successfully.");
                        res.json(savedUser);
                    })
                    .catch(err => {
                        console.log("Error saving new user:", err);
                        res.status(500).json({ msg: 'Server error during registration.' });
                    });
            }
        })
        .catch(err => {
            console.log("Database error during findOne:", err);
            const fallbackUser = demoUsersByEmail.get(email);
            if (fallbackUser) {
                if (password !== fallbackUser.password) {
                    return res.status(400).json({ msg: 'Invalid credentials' });
                }
                return res.json(fallbackUser);
            }

            const newDemoUser = getOrCreateDemoUser(email, password);
            return res.json(newDemoUser);
        });
});

// @route   POST api/checkin
// @desc    Add health data for a user
router.post('/checkin', (req, res) => {
    // ... (function is the same)
    const { userId, ...healthData } = req.body;

    if (!isDbConnected()) {
        const user = demoUsersById.get(userId);
        if (!user) {
            return res.status(404).json({ msg: 'User not found' });
        }
        user.healthData.push(healthData);
        return res.json(user);
    }

    User.findById(userId)
        .then(user => {
            user.healthData.push(healthData);
            user.save().then(updatedUser => res.json(updatedUser));
        })
        .catch(() => {
            const user = demoUsersById.get(userId);
            if (!user) return res.status(404).json({ msg: 'User not found' });
            user.healthData.push(healthData);
            return res.json(user);
        });
});
// routes/api.js

// ... (keep all the other routes like /login and /checkin)

// @route   GET api/healthdata/:userId
// @desc    Get all health data for a user
router.get('/healthdata/:userId', (req, res) => {
    if (!isDbConnected()) {
        const user = demoUsersById.get(req.params.userId);
        if (!user) return res.status(404).json({ msg: 'User not found' });
        return res.json(user.healthData || []);
    }

  User.findById(req.params.userId)
    .then(user => {
      if (!user) return res.status(404).json({ msg: 'User not found' });
      res.json(user.healthData);
    })
        .catch(() => {
            const user = demoUsersById.get(req.params.userId);
            if (!user) return res.status(404).json({ msg: 'User not found' });
            return res.json(user.healthData || []);
        });
});

// @route   GET api/nutrition/:userId
// @desc    Get all nutrition data for a user
router.get('/nutrition/:userId', (req, res) => {
    if (!isDbConnected()) {
        const user = demoUsersById.get(req.params.userId);
        if (!user) return res.status(404).json({ msg: 'User not found' });
        return res.json(user.nutrition || []);
    }

  User.findById(req.params.userId)
    .then(user => {
      if (!user) return res.status(404).json({ msg: 'User not found' });
      res.json(user.nutrition);
    })
        .catch(() => {
            const user = demoUsersById.get(req.params.userId);
            if (!user) return res.status(404).json({ msg: 'User not found' });
            return res.json(user.nutrition || []);
        });
});

// @route   POST api/nutrition
// @desc    Add a new meal log for a user
router.post('/nutrition', (req, res) => {
  const { userId, mealType, description, balance } = req.body;

    if (!isDbConnected()) {
        const user = demoUsersById.get(userId);
        if (!user) return res.status(404).json({ msg: 'User not found' });
        user.nutrition.push({ mealType, description, balance, date: new Date() });
        return res.json(user.nutrition);
    }

  User.findById(userId)
    .then(user => {
      user.nutrition.push({ mealType, description, balance, date: new Date() });
      user.save().then(updatedUser => res.json(updatedUser.nutrition));
    })
        .catch(() => {
            const user = demoUsersById.get(userId);
            if (!user) return res.status(404).json({ msg: 'User not found' });
            user.nutrition.push({ mealType, description, balance, date: new Date() });
            return res.json(user.nutrition);
        });
});
 // This line should be at the very end

export default router; // Changed from module.exports