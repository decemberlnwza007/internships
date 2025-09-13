const express = require('express');
const router = express.Router();
const c = require('../controllers/userController');

router.get('/users', c.getUsers);
router.get('/users/:id', c.getUser);
router.post('/users', c.createUser);
router.delete('/users/:id', c.deleteUser);
router.put('/users/disable', c.updateUserStatusDisable);
router.put('/users/enable', c.updateUserStatusEnable);
router.put('/users/update', c.updateUserController);
router.post('/users/login', c.login);

router.post('/users/student', c.postStudentWithParents); 
router.post('/student', c.postStudent);                
router.get('/user/student', c.showAllStudent);

router.post('/users/profile-image', c.uploadProfileImage);
router.get('/users/:id/profile-image', c.getProfileImage);

module.exports = router;
