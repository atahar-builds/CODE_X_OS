const express = require('express');
const router = express.Router();
const {
  getTasks,
  getTask,
  createTask,
  updateTask,
  completeTask,
  deleteTask,
  getTasksByRole
} = require('../controllers/taskController');
const { protect, ceoOnly, checkLocked, roleIsolation } = require('../middleware/auth');

router.use(protect);

router.get('/', getTasks);
router.get('/by-role/:role', ceoOnly, getTasksByRole);
router.get('/:id', getTask);
router.post('/', ceoOnly, createTask);
router.put('/:id', ceoOnly, updateTask);
router.post('/:id/complete', checkLocked, completeTask);
router.delete('/:id', ceoOnly, deleteTask);

module.exports = router;
