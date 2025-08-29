const express = require('express');
const Card = require('../models/card');
const List = require('../models/list');
const auth = require('../middleware/auth');

const router = express.Router();

// Crear tarjeta
router.post('/', auth, async (req, res) => {
  try {
    const { title, description, listId, priority } = req.body;
    
    const list = await List.findById(listId);
    if (!list) {
      return res.status(404).json({ error: 'Lista no encontrada' });
    }

    const cardsCount = await Card.countDocuments({ list: listId });
    
    const card = new Card({
      title,
      description,
      list: listId,
      position: cardsCount,
      priority: priority || 'medium'
    });
    
    await card.save();
    
    list.cards.push(card._id);
    await list.save();
    
    res.status(201).json(card);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

module.exports = router;