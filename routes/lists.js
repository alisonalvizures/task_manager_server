const express = require('express');
const List = require('../models/list');
const Board = require('../models/board');
const auth = require('../middleware/auth');

const router = express.Router();

// Crear lista
router.post('/', auth, async (req, res) => {
  try {
    const { title, boardId } = req.body;
    
    const board = await Board.findById(boardId);
    if (!board) {
      return res.status(404).json({ error: 'Tablero no encontrado' });
    }

    const listsCount = await List.countDocuments({ board: boardId });
    
    const list = new List({
      title,
      board: boardId,
      position: listsCount
    });
    
    await list.save();
    
    board.lists.push(list._id);
    await board.save();
    
    res.status(201).json(list);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

module.exports = router;