const express = require('express');
const Board = require('../models/board');
const auth = require('../middleware/auth');

const router = express.Router();

// Obtener todos los tableros del usuario
router.get('/', auth, async (req, res) => {
  try {
    const boards = await Board.find({
      $or: [
        { owner: req.user._id },
        { members: req.user._id }
      ]
    }).populate('owner', 'name email').populate('members', 'name email');
    
    res.json(boards);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Crear tablero
router.post('/', auth, async (req, res) => {
  try {
    const { title, description } = req.body;
    const board = new Board({
      title,
      description,
      owner: req.user._id,
      members: [req.user._id]
    });
    
    await board.save();
    await board.populate('owner', 'name email');
    await board.populate('members', 'name email');
    
    res.status(201).json(board);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

module.exports = router;