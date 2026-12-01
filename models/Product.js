const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  name: { type: String, required: true },
  game: { 
    type: String, 
    enum: ['Pokémon', 'One Piece', 'Riftbound'], 
    required: true 
  },
  productType: { type: String, required: true },
  priceUsd: { type: Number, required: true },
  discountTier: { 
    type: Number, 
    enum: [0, 5, 10, 15, 20, 25, 30], 
    default: 0 
  },
  stock: { type: Number, required: true, default: 0 },
  releaseStatus: { 
    type: String, 
    enum: ['In Stock', 'Pre-Order', 'Sold Out'], 
    default: 'In Stock' 
  },
  description: { type: String, required: true },
  images: { type: [String], required: true },
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);