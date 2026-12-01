const express = require('express');
const router = express.Router();
const multer = require('multer');
const upload = multer({ storage: multer.memoryStorage() });
const { 
  getProducts, 
  addProduct, 
  editProduct, 
  deleteProduct, 
  checkoutProduct 
} = require('../controllers/productController');

router.get('/', getProducts);
router.post('/', upload.array('images', 10), addProduct);
router.put('/:id', upload.array('images', 10), editProduct);
router.delete('/:id', deleteProduct);
router.post('/checkout', checkoutProduct);

module.exports = router;