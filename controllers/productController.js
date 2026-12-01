const Product = require('../models/Product');
const cloudinary = require('cloudinary').v2;

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// Get all products
exports.getProducts = async (req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    res.status(200).json(products);
  } catch (error) { 
    res.status(500).json({ message: error.message }); 
  }
};

// Add a new product
exports.addProduct = async (req, res) => {
  try {
    const { name, game, productType, priceUsd, discountTier, stock, releaseStatus, description } = req.body;
    
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ message: 'At least one image required' });
    }

    // Upload images to Cloudinary
    const imageUrls = [];
    for (const file of req.files) {
      const result = await new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream({ folder: 'tcg_hub_products' }, (error, result) => {
          if (error) reject(error); else resolve(result);
        });
        stream.end(file.buffer);
      });
      imageUrls.push(result.secure_url);
    }

    const newProduct = new Product({ 
      name, 
      game, 
      productType, 
      priceUsd: Number(priceUsd), 
      discountTier: Number(discountTier), 
      stock: Number(stock), 
      releaseStatus, 
      description, 
      images: imageUrls 
    });
    
    await newProduct.save();
    res.status(201).json(newProduct);
  } catch (error) { 
    res.status(500).json({ message: error.message }); 
  }
};

// Edit an existing product
exports.editProduct = async (req, res) => {
  try {
    const { name, game, productType, priceUsd, discountTier, stock, releaseStatus, description } = req.body;
    const product = await Product.findById(req.params.id);

    if (!product) return res.status(404).json({ message: 'Product not found' });

    let imageUrls = product.images;
    if (req.files && req.files.length > 0) {
      imageUrls = [];
      for (const file of req.files) {
        const result = await new Promise((resolve, reject) => {
          const stream = cloudinary.uploader.upload_stream({ folder: 'tcg_hub_products' }, (error, result) => {
            if (error) reject(error); else resolve(result);
          });
          stream.end(file.buffer);
        });
        imageUrls.push(result.secure_url);
      }
    }

    product.name = name || product.name;
    product.game = game || product.game;
    product.productType = productType || product.productType;
    product.priceUsd = priceUsd ? Number(priceUsd) : product.priceUsd;
    product.discountTier = discountTier ? Number(discountTier) : product.discountTier;
    product.stock = stock ? Number(stock) : product.stock;
    product.releaseStatus = releaseStatus || product.releaseStatus;
    product.description = description || product.description;
    product.images = imageUrls;

    const updated = await product.save();
    res.status(200).json(updated);
  } catch (error) { 
    res.status(500).json({ message: error.message }); 
  }
};

// Delete a product
exports.deleteProduct = async (req, res) => {
  try {
    await Product.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: 'Product deleted' });
  } catch (error) { 
    res.status(500).json({ message: error.message }); 
  }
};

// Checkout (Handles stock subtraction safely)
exports.checkoutProduct = async (req, res) => {
  try {
    const { productId, quantity } = req.body;
    
    // Find the product and instantly subtract the stock
    const product = await Product.findOneAndUpdate(
      { _id: productId, stock: { $gte: quantity } }, // Only update if enough stock
      { $inc: { stock: -quantity } }, // Subtract quantity
      { new: true }
    );

    if (!product) {
      return res.status(400).json({ message: 'Not enough stock available' });
    }

    res.status(200).json({ message: 'Purchase successful!', product });
  } catch (error) { 
    res.status(500).json({ message: error.message }); 
  }
};