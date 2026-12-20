const express = require('express');
const mongoose = require('mongoose');
const { protect, restrictTo } = require('../middleware/auth');
const { authLimiter, enquiryLimiter } = require('../middleware/rateLimiters');

const authController = require('../controllers/authController');
const productController = require('../controllers/productController');
const categoryController = require('../controllers/categoryController');
const serviceController = require('../controllers/serviceController');
const enquiryController = require('../controllers/enquiryController');
const imageController = require('../controllers/imageController');
const settingsController = require('../controllers/settingsController');

const router = express.Router();
const adminOnly = [protect, restrictTo('admin')];

// Healthcheck
router.get('/health', (req, res) => {
  const readyState = mongoose.connection.readyState;
  const dbStatus = readyState === 1 ? 'connected' : readyState === 2 ? 'connecting' : 'disconnected';
  return res.status(200).json({
    status: 'success',
    service: 'IT SOLUTION ZONE BHOPAL API',
    database: dbStatus,
    timestamp: new Date().toISOString(),
  });
});

// Authentication & Admin Profile
router.get('/admin/exists', authController.checkSetupStatus);
router.post('/admin/signup', authLimiter, authController.signup);
router.post('/admin/login', authLimiter, authController.login);
router.post('/admin/logout', authController.logout);
router.post('/admin/forgot-password', authLimiter, authController.forgotPassword);
router.patch('/admin/reset-password/:token', authLimiter, authController.resetPassword);
router.post('/admin/reset-password/:token', authLimiter, authController.resetPassword);

router.get('/admin/me', ...adminOnly, authController.getMe);
router.patch('/admin/profile', ...adminOnly, authController.updateProfile);
router.put('/admin/profile', ...adminOnly, authController.updateProfile);
router.put('/admin/update-password', ...adminOnly, authController.updatePassword);
router.patch('/admin/update-password', ...adminOnly, authController.updatePassword);
router.get('/admin/stats', ...adminOnly, settingsController.getStats);

// Products
router.get('/products', productController.getAllProducts);
router.get('/products/:id', productController.getProduct);
router.post('/products', ...adminOnly, productController.createProduct);
router.patch('/products/:id', ...adminOnly, productController.updateProduct);
router.put('/products/:id', ...adminOnly, productController.updateProduct);
router.delete('/products/:id', ...adminOnly, productController.deleteProduct);

// Categories
router.get('/categories', categoryController.getAllCategories);
router.get('/categories/:id', categoryController.getCategory);
router.post('/categories', ...adminOnly, categoryController.createCategory);
router.patch('/categories/:id', ...adminOnly, categoryController.updateCategory);
router.put('/categories/:id', ...adminOnly, categoryController.updateCategory);
router.delete('/categories/:id', ...adminOnly, categoryController.deleteCategory);

// Services
router.get('/services', serviceController.getAllServices);
router.get('/services/:id', serviceController.getService);
router.post('/services', ...adminOnly, serviceController.createService);
router.patch('/services/:id', ...adminOnly, serviceController.updateService);
router.put('/services/:id', ...adminOnly, serviceController.updateService);
router.delete('/services/:id', ...adminOnly, serviceController.deleteService);

// Enquiries
router.post('/enquiries', enquiryLimiter, enquiryController.createEnquiry);
router.get('/enquiries', ...adminOnly, enquiryController.getAllEnquiries);
router.get('/enquiries/:id', ...adminOnly, enquiryController.getEnquiry);
router.patch('/enquiries/:id/status', ...adminOnly, enquiryController.updateEnquiryStatus);
router.put('/enquiries/:id/status', ...adminOnly, enquiryController.updateEnquiryStatus);
router.delete('/enquiries/:id', ...adminOnly, enquiryController.deleteEnquiry);

// Image Upload & Media Library
router.get('/images/:id/file', imageController.getImageFile);
router.get('/images', ...adminOnly, imageController.getAllImages);
router.post('/images', ...adminOnly, imageController.registerExternalImage);
router.post(
  '/images/upload',
  ...adminOnly,
  imageController.uploadMiddleware,
  imageController.uploadImage
);
router.post(
  '/upload',
  ...adminOnly,
  imageController.uploadMiddleware,
  imageController.uploadImage
);
router.delete('/images/:id', ...adminOnly, imageController.deleteImage);

// Website Settings & Technology Partners
router.get('/settings', settingsController.getSettings);
router.put('/settings', ...adminOnly, settingsController.updateSettings);
router.patch('/settings', ...adminOnly, settingsController.updateSettings);

router.get('/partners', settingsController.getPartners);
router.post('/partners', ...adminOnly, settingsController.createPartner);
router.patch('/partners/:id', ...adminOnly, settingsController.updatePartner);
router.put('/partners/:id', ...adminOnly, settingsController.updatePartner);
router.delete('/partners/:id', ...adminOnly, settingsController.deletePartner);

module.exports = router;
