const router = require('express').Router();
const Note   = require('../models/Note');
const auth   = require('../middleware/authMiddleware');

router.get('/',       auth, async (req, res) => {
  const notes = await Note.find({ user: req.user.id }).sort('-createdAt');
  res.json(notes);
});

router.post('/',      auth, async (req, res) => {
  const note = await Note.create({ ...req.body, user: req.user.id });
  res.json(note);
});

router.put('/:id',    auth, async (req, res) => {
  const note = await Note.findOneAndUpdate(
    { _id: req.params.id, user: req.user.id },
    req.body, { new: true }
  );
  res.json(note);
});

router.delete('/:id', auth, async (req, res) => {
  await Note.findOneAndDelete({ _id: req.params.id, user: req.user.id });
  res.json({ message: 'Deleted' });
});

module.exports = router;