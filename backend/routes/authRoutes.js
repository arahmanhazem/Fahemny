const express = require('express');
const router = express.Router();

const { loginUser } = require('../controllers/loginUser');
const { registerUser} = require('../controllers/registerUser');


router.post('/register', registerUser);
router.post('/login', loginUser);

module.exports = router;