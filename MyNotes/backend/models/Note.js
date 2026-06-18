const mongoose = require('mongoose');

const headlineSchema = new mongoose.Schema({
  title:   { type: String, required: true },
  content: { type: String },
});

const noteSchema = new mongoose.Schema({
  user:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title:     { type: String, required: true },
  desc:      { type: String },
  color:     { type: Number, default: 0 },
  headlines: [headlineSchema],
}, { timestamps: true });

module.exports = mongoose.model('Note', noteSchema);