const express = require('express');
const router = express.Router();
 const { getNotifications, markAsRead, markAllAsRead, deleteNotification, deleteAllNot } = require('../controllers/notification/Notication');

router.get('/', getNotifications);
router.delete('/all/:id', deleteAllNot);
router.patch('/:id/read', markAsRead);
router.patch('/mark-all-read', markAllAsRead);
router.delete('/:id', deleteNotification);
 

module.exports = router;