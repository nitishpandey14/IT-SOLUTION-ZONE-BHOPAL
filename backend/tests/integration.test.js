process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-jwt-secret-key-for-integration-suite';
process.env.JWT_EXPIRES_IN = '1d';
process.env.ADMIN_SETUP_TOKEN = 'setup-secret-123';

const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const mongoose = require('mongoose');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { MongoMemoryServer } = require('mongodb-memory-server');

const app = require('../app');
const Admin = require('../models/Admin');
const Category = require('../models/Category');
const Partner = require('../models/Partner');
const Service = require('../models/Service');
const Product = require('../models/Product');
const Media = require('../models/Media');
const { seedNonDestructive } = require('../../database/seed');
const {
  ensureDefaultCategoriesOnce,
  ensureDefaultPartnersOnce,
  ensureDefaultServicesOnce,
  ensureDefaultHomepageSectionsOnce,
} = require('../utils/ensureCategories');

let mongod;
let authToken = '';
let oldTokenBeforePasswordChange = '';
let createdProductId = '';
let createdProductSlug = '';
let createdCategoryId = '';
let createdServiceId = '';
let createdEnquiryId = '';
let createdImageId = '';
let uploadedFilePath = '';
let createdPartnerId = '';

describe('IT SOLUTION ZONE BHOPAL — Full-Stack API & Database Integration Tests', () => {
  before(async () => {
    mongod = await MongoMemoryServer.create();
    const uri = mongod.getUri();
    await mongoose.connect(uri);
  });

  after(async () => {
    if (uploadedFilePath && fs.existsSync(uploadedFilePath)) {
      fs.unlinkSync(uploadedFilePath);
    }
    await mongoose.disconnect();
    if (mongod) {
      await mongod.stop();
    }
  });

  it('GET /api/v1/health returns connected API health status', async () => {
    const res = await request(app).get('/api/v1/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.status, 'success');
    assert.equal(res.body.database, 'connected');
  });

  it('Non-destructive seeder populates default catalog and preserves existing edits', async () => {
    const first = await seedNonDestructive();
    assert.equal(first.categoriesCount, 6);
    assert.equal(first.servicesCount, 6);
    assert.equal(first.partnersCount, 6);
    assert.equal(first.productsCount, 6);
    assert.equal(first.settingsCount, 1);

    await Product.updateOne({ sku: 'HP-450G10-I5' }, { $set: { price: 69999 } });
    await seedNonDestructive();
    const updated = await Product.findOne({ sku: 'HP-450G10-I5' });
    assert.equal(updated.price, 69999);
  });

  it('Initial admin setup enforces one-time lock and ADMIN_SETUP_TOKEN', async () => {
    const existsBefore = await request(app).get('/api/v1/admin/exists');
    assert.equal(existsBefore.status, 200);
    assert.equal(existsBefore.body.exists, false);
    assert.equal(existsBefore.body.requiresSetupToken, true);

    const badTokenRes = await request(app).post('/api/v1/admin/signup').send({
      name: 'Bhopal Admin',
      email: 'admin@itsolutionzonebpl.org',
      password: 'Password123!',
      setupToken: 'wrong-token',
    });
    assert.equal(badTokenRes.status, 403);

    const setupRes = await request(app).post('/api/v1/admin/signup').send({
      name: 'Bhopal Admin',
      email: 'admin@itsolutionzonebpl.org',
      password: 'Password123!',
      setupToken: 'setup-secret-123',
    });
    assert.equal(setupRes.status, 201);
    assert.ok(setupRes.body.token);
    assert.equal(setupRes.body.admin.email, 'admin@itsolutionzonebpl.org');

    const dbAdmin = await Admin.findOne({ email: 'admin@itsolutionzonebpl.org' }).select('+password');
    assert.ok(dbAdmin.password.startsWith('$2b$'));

    const existsAfter = await request(app).get('/api/v1/admin/exists');
    assert.equal(existsAfter.body.exists, true);

    const secondSignup = await request(app).post('/api/v1/admin/signup').send({
      name: 'Another Admin',
      email: 'hacker@example.com',
      password: 'Password123!',
      setupToken: 'setup-secret-123',
    });
    assert.equal(secondSignup.status, 403);
  });

  it('Login, protected /me, profile update, password change & token invalidation work properly', async () => {
    const badLogin = await request(app).post('/api/v1/admin/login').send({
      email: 'admin@itsolutionzonebpl.org',
      password: 'wrongpassword',
    });
    assert.equal(badLogin.status, 401);

    const loginRes = await request(app).post('/api/v1/admin/login').send({
      email: 'admin@itsolutionzonebpl.org',
      password: 'Password123!',
    });
    assert.equal(loginRes.status, 200);
    authToken = loginRes.body.token;
    oldTokenBeforePasswordChange = authToken;

    const unauthMe = await request(app).get('/api/v1/admin/me');
    assert.equal(unauthMe.status, 401);

    const meRes = await request(app)
      .get('/api/v1/admin/me')
      .set('Authorization', `Bearer ${authToken}`);
    assert.equal(meRes.status, 200);
    assert.equal(meRes.body.admin.password, undefined);

    const profileRes = await request(app)
      .patch('/api/v1/admin/profile')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ name: 'IT Zone Director', designation: 'Managing Director' });
    assert.equal(profileRes.status, 200);
    assert.equal(profileRes.body.admin.name, 'IT Zone Director');

    const pwChangeRes = await request(app)
      .put('/api/v1/admin/update-password')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ currentPassword: 'Password123!', newPassword: 'NewPassword123!' });
    assert.equal(pwChangeRes.status, 200);
    assert.ok(pwChangeRes.body.token);
    authToken = pwChangeRes.body.token;

    // Wait >1s or test jwt iat vs passwordChangedAt (pre-save subtracts 1000ms for new token, old token had earlier iat <= passwordChangedAt)
    const oldTokenCheck = await request(app)
      .get('/api/v1/admin/me')
      .set('Authorization', `Bearer ${oldTokenBeforePasswordChange}`);
    assert.equal(oldTokenCheck.status, 401);

    const newTokenCheck = await request(app)
      .get('/api/v1/admin/me')
      .set('Authorization', `Bearer ${authToken}`);
    assert.equal(newTokenCheck.status, 200);
  });

  it('Forgot password never exposes reset token in HTTP response and reset password works', async () => {
    const forgotRes = await request(app)
      .post('/api/v1/admin/forgot-password')
      .send({ email: 'admin@itsolutionzonebpl.org' });
    assert.equal(forgotRes.status, 200);
    assert.equal(forgotRes.body.resetToken, undefined);

    // Generate deterministic test reset token matching Admin.createPasswordResetToken
    const adminDoc = await Admin.findOne({ email: 'admin@itsolutionzonebpl.org' });
    const rawToken = adminDoc.createPasswordResetToken();
    await adminDoc.save({ validateBeforeSave: false });

    const invalidReset = await request(app)
      .patch('/api/v1/admin/reset-password/invalid-token-value')
      .send({ password: 'ResetPassword99!' });
    assert.equal(invalidReset.status, 400);

    const validReset = await request(app)
      .patch(`/api/v1/admin/reset-password/${rawToken}`)
      .send({ password: 'ResetPassword99!' });
    assert.equal(validReset.status, 200);

    const loginNewRes = await request(app).post('/api/v1/admin/login').send({
      email: 'admin@itsolutionzonebpl.org',
      password: 'ResetPassword99!',
    });
    assert.equal(loginNewRes.status, 200);
    authToken = loginNewRes.body.token;
  });

  it('Products CRUD, search, category/brand filters, and details by slug work', async () => {
    const unauthCreate = await request(app).post('/api/v1/products').send({
      name: 'Unauthorized Laptop',
      price: 50000,
      category: 'Laptops & Desktops',
    });
    assert.equal(unauthCreate.status, 401);

    const createRes = await request(app)
      .post('/api/v1/products')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        name: 'Dell Latitude 5440 Enterprise',
        price: 82000,
        category: 'Laptops & Desktops',
        brand: 'Dell',
        sku: 'DELL-5440-PRO',
        shortDescription: 'Enterprise 14-inch business laptop',
        features: ['Intel Core i5', '16GB RAM'],
        specifications: [{ label: 'RAM', value: '16GB' }],
        featured: true,
        stock: 15,
      });
    assert.equal(createRes.status, 201);
    createdProductId = createRes.body.data._id;
    createdProductSlug = createRes.body.data.slug;

    const searchRes = await request(app).get('/api/v1/products?search=Latitude&brand=Dell');
    assert.equal(searchRes.status, 200);
    assert.equal(searchRes.body.data.length, 1);

    const bySlugRes = await request(app).get(`/api/v1/products/${createdProductSlug}`);
    assert.equal(bySlugRes.status, 200);
    assert.equal(bySlugRes.body.data._id, createdProductId);

    const patchRes = await request(app)
      .patch(`/api/v1/products/${createdProductId}`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({ price: 79500 });
    assert.equal(patchRes.status, 200);
    assert.equal(patchRes.body.data.price, 79500);

    const delRes = await request(app)
      .delete(`/api/v1/products/${createdProductId}`)
      .set('Authorization', `Bearer ${authToken}`);
    assert.equal(delRes.status, 200);
  });

  it('Categories and Services CRUD work with auth protection', async () => {
    const catCreate = await request(app)
      .post('/api/v1/categories')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        name: 'Cloud & Backup',
        description: 'Backup appliances',
        icon: 'hard-drive',
        image: '/images/products/server.jpg',
        order: 7,
        isActive: true,
      });
    assert.equal(catCreate.status, 201);
    createdCategoryId = catCreate.body.data._id;
    assert.equal(catCreate.body.data.icon, 'hard-drive');
    assert.equal(catCreate.body.data.slug, 'cloud-backup');

    const dupCat = await request(app)
      .post('/api/v1/categories')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ name: 'cloud & backup' });
    assert.equal(dupCat.status, 409);

    const catList = await request(app).get('/api/v1/categories');
    assert.equal(catList.status, 200);
    assert.ok(catList.body.data.some((c) => c._id === createdCategoryId));

    // Deactivate category and verify activeOnly=true hides it while admin list retains it
    const catPatch = await request(app)
      .patch(`/api/v1/categories/${createdCategoryId}`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        name: 'Enterprise Backup',
        description: 'Enterprise backup solutions',
        isActive: false,
        order: 10,
      });
    assert.equal(catPatch.status, 200);
    assert.equal(catPatch.body.data.slug, 'enterprise-backup');
    assert.equal(catPatch.body.data.isActive, false);

    const publicActiveCats = await request(app).get('/api/v1/categories?activeOnly=true');
    assert.equal(publicActiveCats.status, 200);
    assert.equal(publicActiveCats.body.data.some((c) => c._id === createdCategoryId), false);

    // Create a product inside this category, delete the category, and confirm product is preserved
    const prodUnderCat = await request(app)
      .post('/api/v1/products')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        name: 'Enterprise NAS Unit',
        price: 95000,
        category: 'Enterprise Backup',
      });
    assert.equal(prodUnderCat.status, 201);
    const linkedProductId = prodUnderCat.body.data._id;

    const catDel = await request(app)
      .delete(`/api/v1/categories/${createdCategoryId}`)
      .set('Authorization', `Bearer ${authToken}`);
    assert.equal(catDel.status, 200);
    assert.equal(catDel.body.preservedProductsCount, 1);

    const productStillExists = await request(app).get(`/api/v1/products/${linkedProductId}`);
    assert.equal(productStillExists.status, 200);
    assert.equal(productStillExists.body.data.name, 'Enterprise NAS Unit');

    await request(app)
      .delete(`/api/v1/products/${linkedProductId}`)
      .set('Authorization', `Bearer ${authToken}`);

    // Verify ensureDefaultCategoriesOnce does not resurrect deleted categories once categoriesSeeded is true
    await ensureDefaultCategoriesOnce();
    await Category.deleteOne({ name: 'IT Accessories' });
    await ensureDefaultCategoriesOnce();
    const afterBoot = await request(app).get('/api/v1/categories');
    assert.equal(afterBoot.body.data.some((c) => c.name === 'IT Accessories'), false);
    // Restore IT Accessories via create endpoint for subsequent stats check
    await request(app)
      .post('/api/v1/categories')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        name: 'IT Accessories',
        description: 'UPS power backups, docking stations, keyboards, mice, webcams, and genuine toners.',
        icon: 'accessories',
        order: 6,
      });

    const svcCreate = await request(app)
      .post('/api/v1/services')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        title: 'CCTV & Biometric Setup',
        shortDescription: 'Enterprise surveillance and attendance systems',
        description: 'Enterprise surveillance and biometric attendance systems for offices.',
        icon: 'shield',
        featureLabel: '24/7 SLA Support',
        order: 7,
        features: ['IP Cameras', 'NVR Storage'],
      });
    assert.equal(svcCreate.status, 201);
    createdServiceId = svcCreate.body.data._id;
    assert.equal(svcCreate.body.data.featureLabel, '24/7 SLA Support');
    assert.equal(svcCreate.body.data.slug, 'cctv-biometric-setup');

    const dupSvc = await request(app)
      .post('/api/v1/services')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ title: 'cctv & biometric setup', description: 'Duplicate check' });
    assert.equal(dupSvc.status, 409);

    const svcPatch = await request(app)
      .patch(`/api/v1/services/${createdServiceId}`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        title: 'Smart Security & Biometrics',
        featureLabel: 'Verified Technicians',
        isActive: false,
        order: 9,
      });
    assert.equal(svcPatch.status, 200);
    assert.equal(svcPatch.body.data.slug, 'smart-security-biometrics');
    assert.equal(svcPatch.body.data.featureLabel, 'Verified Technicians');
    assert.equal(svcPatch.body.data.isActive, false);

    const publicActiveSvcs = await request(app).get('/api/v1/services?activeOnly=true');
    assert.equal(publicActiveSvcs.status, 200);
    assert.equal(publicActiveSvcs.body.data.some((s) => s._id === createdServiceId), false);

    const adminAllSvcs = await request(app).get('/api/v1/services');
    assert.equal(adminAllSvcs.status, 200);
    assert.equal(adminAllSvcs.body.data.some((s) => s._id === createdServiceId), true);

    const svcDel = await request(app)
      .delete(`/api/v1/services/${createdServiceId}`)
      .set('Authorization', `Bearer ${authToken}`);
    assert.equal(svcDel.status, 200);

    // Verify ensureDefaultServicesOnce does not resurrect a deleted service once servicesSeeded is true
    await ensureDefaultServicesOnce();
    await Service.deleteOne({ title: 'Technical Support' });
    await ensureDefaultServicesOnce();
    const afterSvcBoot = await request(app).get('/api/v1/services');
    assert.equal(afterSvcBoot.body.data.some((s) => s.title === 'Technical Support'), false);
    await request(app)
      .post('/api/v1/services')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        title: 'Technical Support',
        shortDescription:
          'Responsive remote and on-site engineering assistance across Bhopal and Madhya Pradesh for uninterrupted operations.',
        description:
          'Dedicated L1/L2 technical support for operating systems, network uptime, printer fleets, and enterprise hardware warranty escalations.',
        icon: 'headphones',
        featureLabel: 'Certified Engineers',
        order: 6,
      });
  });

  it('Enquiries submission, admin listing, status update, and deletion work', async () => {
    const badEnquiry = await request(app).post('/api/v1/enquiries').send({ name: 'Test' });
    assert.equal(badEnquiry.status, 400);

    const createEnq = await request(app).post('/api/v1/enquiries').send({
      name: 'Rajesh Sharma',
      email: 'rajesh@example.com',
      phone: '9826012345',
      company: 'MP State Office',
      enquiryType: 'government',
      subject: 'Bulk Laptops GeM Enquiry',
      message: 'Need quote for 50 laptops in Bhopal.',
    });
    assert.equal(createEnq.status, 201);
    createdEnquiryId = createEnq.body.data._id;

    const unauthList = await request(app).get('/api/v1/enquiries');
    assert.equal(unauthList.status, 401);

    const authList = await request(app)
      .get('/api/v1/enquiries?status=new')
      .set('Authorization', `Bearer ${authToken}`);
    assert.equal(authList.status, 200);
    assert.ok(authList.body.data.some((e) => e._id === createdEnquiryId));

    const updateEnq = await request(app)
      .patch(`/api/v1/enquiries/${createdEnquiryId}/status`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({ status: 'contacted', adminNotes: 'Sent proforma quote #102' });
    assert.equal(updateEnq.status, 200);
    assert.equal(updateEnq.body.data.status, 'contacted');
    assert.equal(updateEnq.body.data.adminNotes, 'Sent proforma quote #102');

    const delEnq = await request(app)
      .delete(`/api/v1/enquiries/${createdEnquiryId}`)
      .set('Authorization', `Bearer ${authToken}`);
    assert.equal(delEnq.status, 200);
  });

  it('Image upload persists in MongoDB, serves binary without local disk, and deletes cleanly', async () => {
    const pngBuffer = Buffer.from(
      '89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000a49444154789c63000100000500010d0a2db40000000049454e44ae426082',
      'hex'
    );

    const uploadRes = await request(app)
      .post('/api/v1/images/upload')
      .set('Authorization', `Bearer ${authToken}`)
      .field('category', 'product')
      .field('title', 'Test Product PNG')
      .attach('image', pngBuffer, 'test-pixel.png');

    assert.equal(uploadRes.status, 201);
    createdImageId = uploadRes.body.data._id;
    assert.equal(uploadRes.body.data.storageType, 'mongodb');
    assert.equal(uploadRes.body.url, `/api/v1/images/${createdImageId}/file`);
    assert.equal(uploadRes.body.data.url, `/api/v1/images/${createdImageId}/file`);
    assert.equal(uploadRes.body.data.data, undefined);

    // Ensure no ephemeral disk dependency was required
    uploadedFilePath = path.join(__dirname, '..', 'uploads', uploadRes.body.data.filename);
    assert.equal(fs.existsSync(uploadedFilePath), false);

    // Persistent MongoDB image endpoint serves binary bytes with proper headers
    const serveRes = await request(app).get(uploadRes.body.url);
    assert.equal(serveRes.status, 200);
    assert.match(serveRes.headers['content-type'], /^image\/png/i);
    assert.equal(serveRes.headers['cross-origin-resource-policy'], 'cross-origin');
    assert.match(serveRes.headers['cache-control'], /max-age=31536000/);
    assert.deepEqual(Buffer.from(serveRes.body), pngBuffer);

    // Legacy /uploads/:filename URL also falls back to MongoDB Media record cleanly
    const legacyRes = await request(app).get(`/uploads/${uploadRes.body.data.filename}`);
    assert.equal(legacyRes.status, 200);
    assert.deepEqual(Buffer.from(legacyRes.body), pngBuffer);

    const listImages = await request(app)
      .get('/api/v1/images')
      .set('Authorization', `Bearer ${authToken}`);
    assert.equal(listImages.status, 200);
    const listedItem = listImages.body.data.find((img) => img._id === createdImageId);
    assert.ok(listedItem);
    assert.equal(listedItem.data, undefined);

    const delImage = await request(app)
      .delete(`/api/v1/images/${createdImageId}`)
      .set('Authorization', `Bearer ${authToken}`);
    assert.equal(delImage.status, 200);

    const afterDeleteRes = await request(app).get(uploadRes.body.url);
    assert.equal(afterDeleteRes.status, 404);
  });

  it('Settings, Partners CRUD, and Dashboard stats return real MongoDB values', async () => {
    const updateSettings = await request(app)
      .put('/api/v1/settings')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ whatsappEnabled: true, whatsappNumber: '919826000000' });
    assert.equal(updateSettings.status, 200);
    assert.equal(updateSettings.body.data.whatsappEnabled, true);

    const getSettings = await request(app).get('/api/v1/settings');
    assert.equal(getSettings.status, 200);
    assert.equal(getSettings.body.data.partners.length, 6);

    const createPartner = await request(app)
      .post('/api/v1/partners')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        name: 'Cisco',
        logo: '/images/partners/syrotech.svg',
        description: 'Enterprise Core Routing',
        order: 0,
        isActive: true,
      });
    assert.equal(createPartner.status, 201);
    createdPartnerId = createPartner.body.data._id;
    assert.equal(createPartner.body.data.description, 'Enterprise Core Routing');

    // Duplicate partner rejected
    const dupPartner = await request(app)
      .post('/api/v1/partners')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ name: 'cisco', logo: '/images/partners/syrotech.svg' });
    assert.equal(dupPartner.status, 409);

    // Edit partner description, reorder to position 10, deactivate -> hidden from public, visible in admin
    const editPartner = await request(app)
      .patch(`/api/v1/partners/${createdPartnerId}`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        name: 'Cisco Systems',
        description: 'Core Switching & Security',
        order: 10,
        isActive: false,
      });
    assert.equal(editPartner.status, 200);
    assert.equal(editPartner.body.data.name, 'Cisco Systems');
    assert.equal(editPartner.body.data.description, 'Core Switching & Security');
    assert.equal(editPartner.body.data.order, 10);
    assert.equal(editPartner.body.data.isActive, false);

    const publicPartners = await request(app).get('/api/v1/partners');
    assert.equal(publicPartners.status, 200);
    assert.equal(publicPartners.body.data.some((p) => p._id === createdPartnerId), false);

    const adminPartners = await request(app).get('/api/v1/partners?activeOnly=false');
    assert.equal(adminPartners.status, 200);
    assert.equal(adminPartners.body.data.some((p) => p._id === createdPartnerId), true);

    const delPartner = await request(app)
      .delete(`/api/v1/partners/${createdPartnerId}`)
      .set('Authorization', `Bearer ${authToken}`);
    assert.equal(delPartner.status, 200);

    // Verify ensureDefaultPartnersOnce does not resurrect a deleted partner once partnersSeeded is true
    await ensureDefaultPartnersOnce();
    await Partner.deleteOne({ name: 'ProDot' });
    await ensureDefaultPartnersOnce();
    const afterPartnerBoot = await request(app).get('/api/v1/partners?activeOnly=false');
    assert.equal(afterPartnerBoot.body.data.some((p) => p.name === 'ProDot'), false);
    await request(app)
      .post('/api/v1/partners')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        name: 'ProDot',
        logo: '/images/partners/prodot.svg',
        description: 'IT Peripherals & Accessories',
        order: 6,
      });

    const statsRes = await request(app)
      .get('/api/v1/admin/stats')
      .set('Authorization', `Bearer ${authToken}`);
    assert.equal(statsRes.status, 200);
    assert.equal(statsRes.body.data.totalProducts, 6);
    assert.equal(statsRes.body.data.totalCategories, 6);
    assert.equal(statsRes.body.data.totalServices, 6);
  });

  it('Hero Section supports Edit -> Save Draft -> Publish -> Public Verify and Remove Image', async () => {
    // 1. Save Draft should NOT alter live public settings
    const draftPayload = {
      heroAction: 'draft',
      heroBadge: 'DRAFT BADGE',
      heroTitle: 'Draft Enterprise IT Solutions Heading',
      heroSubtitle: 'Draft subtitle text stored safely before publishing.',
      heroCtaPrimary: 'Browse Hardware',
      heroCtaPrimaryLink: '/products?featured=true',
      heroCtaSecondary: 'Contact Bhopal Desk',
      heroCtaSecondaryLink: '/contact',
      heroImage: '/images/products/server.jpg',
      heroStats: [
        { value: '15+', label: 'Years Serving MP' },
        { value: '600+', label: 'Trusted Clients' },
        { value: '300+', label: 'Live Projects' },
      ],
      heroFeatures: [
        'GeM Tier-1 Partner',
        'Certified OEM Supply',
        '24x7 SLA Support',
        'Central India Dispatch',
      ],
    };

    const draftRes = await request(app)
      .put('/api/v1/settings')
      .set('Authorization', `Bearer ${authToken}`)
      .send(draftPayload);
    assert.equal(draftRes.status, 200);
    assert.equal(draftRes.body.data.heroDraft.hasUnpublishedChanges, true);

    // Public settings must still show original published defaults and strip heroDraft
    const publicBefore = await request(app).get('/api/v1/settings');
    assert.equal(publicBefore.status, 200);
    assert.notEqual(publicBefore.body.data.heroTitle, 'Draft Enterprise IT Solutions Heading');
    assert.equal(publicBefore.body.data.heroDraft, undefined);

    // Admin fetch with includeDraft=true must return saved draft
    const adminDraftView = await request(app)
      .get('/api/v1/settings?includeDraft=true')
      .set('Authorization', `Bearer ${authToken}`);
    assert.equal(adminDraftView.status, 200);
    assert.equal(adminDraftView.body.data.heroDraft.hasUnpublishedChanges, true);
    assert.equal(adminDraftView.body.data.heroDraft.heroTitle, 'Draft Enterprise IT Solutions Heading');

    // 2. Reject invalid unsafe links on Publish
    const unsafePublish = await request(app)
      .put('/api/v1/settings')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        ...draftPayload,
        heroAction: 'publish',
        heroCtaPrimaryLink: 'javascript:alert(1)',
      });
    assert.equal(unsafePublish.status, 400);

    // 3. Publish valid hero edits
    const publishRes = await request(app)
      .put('/api/v1/settings')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        ...draftPayload,
        heroAction: 'publish',
        heroBadge: 'GeM Authorized • Bhopal Enterprise IT Hub',
      });
    assert.equal(publishRes.status, 200);
    assert.equal(publishRes.body.data.heroDraft.hasUnpublishedChanges, false);

    // Public homepage API now serves the published hero content
    const publicAfter = await request(app).get('/api/v1/settings');
    assert.equal(publicAfter.status, 200);
    assert.equal(publicAfter.body.data.heroBadge, 'GeM Authorized • Bhopal Enterprise IT Hub');
    assert.equal(publicAfter.body.data.heroTitle, 'Draft Enterprise IT Solutions Heading');
    assert.equal(publicAfter.body.data.heroCtaPrimaryLink, '/products?featured=true');
    assert.equal(publicAfter.body.data.heroImage, '/images/products/server.jpg');
    assert.equal(publicAfter.body.data.heroStats[0].value, '15+');
    assert.equal(publicAfter.body.data.heroStats[0].label, 'Years Serving MP');
    assert.equal(publicAfter.body.data.heroFeatures[3], 'Central India Dispatch');
    assert.equal(publicAfter.body.data.statsYears, '15+');

    // 4. Test removing heroImage and discarding a subsequent draft
    const removeImgPublish = await request(app)
      .put('/api/v1/settings')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ heroAction: 'publish', heroImage: '' });
    assert.equal(removeImgPublish.status, 200);

    const publicNoImg = await request(app).get('/api/v1/settings');
    assert.equal(publicNoImg.body.data.heroImage, '');

    await request(app)
      .put('/api/v1/settings')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ heroAction: 'draft', heroTitle: 'Temporary Discarded Title' });

    const discardRes = await request(app)
      .put('/api/v1/settings')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ heroAction: 'discard-draft' });
    assert.equal(discardRes.status, 200);
    assert.equal(discardRes.body.data.heroDraft.hasUnpublishedChanges, false);
    assert.equal(discardRes.body.data.heroTitle, 'Draft Enterprise IT Solutions Heading');
  });

  it('Industries We Serve & Why Choose Us support restore, Edit/Add/Delete/Reorder/Toggle, Draft -> Publish, Discard, and active-only public API', async () => {
    // Verify default restored content on public GET /settings
    const initialPublic = await request(app).get('/api/v1/settings');
    assert.equal(initialPublic.status, 200);
    assert.equal(initialPublic.body.data.industriesDraft, undefined);
    assert.equal(initialPublic.body.data.whyChooseUsDraft, undefined);
    assert.equal(initialPublic.body.data.industriesSection.heading, 'Industries We Serve');
    assert.equal(initialPublic.body.data.industriesSection.cards.length, 4);
    assert.equal(initialPublic.body.data.whyChooseUsSection.heading, 'Why Organizations Choose Us');
    assert.equal(initialPublic.body.data.whyChooseUsSection.cards.length, 6);

    // Require JWT auth on admin writes
    const unauthDraft = await request(app).put('/api/v1/settings').send({
      industriesAction: 'draft',
    });
    assert.equal(unauthDraft.status, 401);

    // --- MODULE 1: INDUSTRIES WE SERVE ---
    const baseIndustries = initialPublic.body.data.industriesSection;
    const modifiedIndustriesDraft = {
      sectionLabel: 'MP SECTOR EXPERTISE',
      heading: 'Sectors We Empower',
      description: 'Specialized IT procurement and infrastructure across Bhopal and Madhya Pradesh.',
      cards: [
        {
          ...baseIndustries.cards[1],
          order: 1,
          features: ['Standardized Fleet', 'GST Compliance', 'SLA Support'],
        },
        {
          ...baseIndustries.cards[0],
          order: 2,
        },
        {
          ...baseIndustries.cards[2],
          order: 3,
          isActive: false,
        },
        {
          ...baseIndustries.cards[3],
          order: 4,
        },
        {
          id: 'healthcare-hospitals',
          title: 'Healthcare & Hospitals',
          subtitle: 'Multi-Specialty Clinics & Diagnostic Labs',
          description: 'Reliable patient terminal PCs, HL7 networking, and high-uptime UPS solutions.',
          features: ['24x7 Terminal Uptime', 'DICOM Display Ready'],
          icon: 'heart-pulse',
          order: 5,
          isActive: true,
        },
      ],
    };

    const indDraftRes = await request(app)
      .put('/api/v1/settings')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        industriesAction: 'draft',
        industriesSection: modifiedIndustriesDraft,
      });
    assert.equal(indDraftRes.status, 200);
    assert.equal(indDraftRes.body.data.industriesDraft.hasUnpublishedChanges, true);

    // Public API must still show original 4 published cards and unchanged heading
    const publicDuringIndDraft = await request(app).get('/api/v1/settings');
    assert.equal(publicDuringIndDraft.body.data.industriesSection.heading, 'Industries We Serve');
    assert.equal(publicDuringIndDraft.body.data.industriesSection.cards.length, 4);
    assert.equal(publicDuringIndDraft.body.data.industriesDraft, undefined);

    // Admin fetch with includeDraft=true must see all 5 draft cards including inactive
    const adminIndDraft = await request(app)
      .get('/api/v1/settings?includeDraft=true')
      .set('Authorization', `Bearer ${authToken}`);
    assert.equal(adminIndDraft.status, 200);
    assert.equal(adminIndDraft.body.data.industriesDraft.hasUnpublishedChanges, true);
    assert.equal(adminIndDraft.body.data.industriesDraft.cards.length, 5);
    assert.equal(adminIndDraft.body.data.industriesDraft.cards[2].isActive, false);

    // Duplicate card title must be rejected
    const dupIndRes = await request(app)
      .put('/api/v1/settings')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        industriesAction: 'publish',
        industriesSection: {
          ...modifiedIndustriesDraft,
          cards: [
            modifiedIndustriesDraft.cards[0],
            { ...modifiedIndustriesDraft.cards[0], id: 'dup-id' },
          ],
        },
      });
    assert.equal(dupIndRes.status, 400);

    // Publish Industries changes
    const indPubRes = await request(app)
      .put('/api/v1/settings')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        industriesAction: 'publish',
        industriesSection: modifiedIndustriesDraft,
      });
    assert.equal(indPubRes.status, 200);
    assert.equal(indPubRes.body.data.industriesDraft.hasUnpublishedChanges, false);

    // Public API returns 4 active cards (1 inactive excluded) in new order + updated text
    const publicAfterIndPub = await request(app).get('/api/v1/settings');
    assert.equal(publicAfterIndPub.status, 200);
    assert.equal(publicAfterIndPub.body.data.industriesSection.sectionLabel, 'MP SECTOR EXPERTISE');
    assert.equal(publicAfterIndPub.body.data.industriesSection.heading, 'Sectors We Empower');
    assert.equal(publicAfterIndPub.body.data.industriesSection.cards.length, 4);
    assert.equal(
      publicAfterIndPub.body.data.industriesSection.cards[0].title,
      'Corporate & Enterprise Supply'
    );
    assert.equal(
      publicAfterIndPub.body.data.industriesSection.cards[3].title,
      'Healthcare & Hospitals'
    );
    assert.equal(
      publicAfterIndPub.body.data.industriesSection.cards.some(
        (c) => c.title === 'Private Sector & SMEs'
      ),
      false
    );

    // Admin fetch still shows all 5 published cards (so inactive card can be re-enabled)
    const adminAfterIndPub = await request(app)
      .get('/api/v1/settings?includeDraft=true')
      .set('Authorization', `Bearer ${authToken}`);
    assert.equal(adminAfterIndPub.body.data.industriesSection.cards.length, 5);

    // Verify deleting a card and publishing persists without default resurrection on reboot
    const reducedIndustries = {
      ...modifiedIndustriesDraft,
      cards: modifiedIndustriesDraft.cards
        .filter((c) => c.title !== 'Education & Institutions')
        .map((c, idx) => ({ ...c, order: idx + 1 })),
    };
    const delCardPub = await request(app)
      .put('/api/v1/settings')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ industriesAction: 'publish', industriesSection: reducedIndustries });
    assert.equal(delCardPub.status, 200);

    await ensureDefaultHomepageSectionsOnce();
    const afterRebootInd = await request(app)
      .get('/api/v1/settings?includeDraft=true')
      .set('Authorization', `Bearer ${authToken}`);
    assert.equal(
      afterRebootInd.body.data.industriesSection.cards.some(
        (c) => c.title === 'Education & Institutions'
      ),
      false
    );

    // Discard Industries draft test
    await request(app)
      .put('/api/v1/settings')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        industriesAction: 'draft',
        industriesSection: { ...reducedIndustries, heading: 'Temp Unwanted Heading' },
      });
    const indDiscard = await request(app)
      .put('/api/v1/settings')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ industriesAction: 'discard-draft' });
    assert.equal(indDiscard.status, 200);
    assert.equal(indDiscard.body.data.industriesDraft.hasUnpublishedChanges, false);
    assert.equal(indDiscard.body.data.industriesSection.heading, 'Sectors We Empower');

    // --- MODULE 2: WHY CHOOSE US ---
    const baseWhy = initialPublic.body.data.whyChooseUsSection;
    const modifiedWhyDraft = {
      sectionLabel: 'WHY BHOPAL TRUSTS US',
      heading: 'Why Clients Choose IT Solution Zone',
      description: 'Verified OEM sourcing, tender compliance, and dedicated SLA engineers across MP.',
      cards: [
        { ...baseWhy.cards[2], order: 1, icon: 'wrench' },
        { ...baseWhy.cards[0], order: 2 },
        { ...baseWhy.cards[1], order: 3, isActive: false },
        { ...baseWhy.cards[3], order: 4 },
        { ...baseWhy.cards[4], order: 5 },
        {
          id: 'single-vendor-convenience',
          title: 'Single-Vendor IT Turnkey',
          description: 'Unified hardware procurement, cabling, AV setup, and annual maintenance under one roof.',
          icon: 'layers',
          order: 6,
          isActive: true,
        },
      ],
    };

    const whyDraftRes = await request(app)
      .put('/api/v1/settings')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        whyChooseUsAction: 'draft',
        whyChooseUsSection: modifiedWhyDraft,
      });
    assert.equal(whyDraftRes.status, 200);
    assert.equal(whyDraftRes.body.data.whyChooseUsDraft.hasUnpublishedChanges, true);

    // Public API unchanged until published
    const publicDuringWhyDraft = await request(app).get('/api/v1/settings');
    assert.equal(publicDuringWhyDraft.body.data.whyChooseUsSection.heading, 'Why Organizations Choose Us');
    assert.equal(publicDuringWhyDraft.body.data.whyChooseUsSection.cards.length, 6);

    // Publish Why Choose Us
    const whyPubRes = await request(app)
      .put('/api/v1/settings')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        whyChooseUsAction: 'publish',
        whyChooseUsSection: modifiedWhyDraft,
      });
    assert.equal(whyPubRes.status, 200);
    assert.equal(whyPubRes.body.data.whyChooseUsDraft.hasUnpublishedChanges, false);

    const publicAfterWhyPub = await request(app).get('/api/v1/settings');
    assert.equal(publicAfterWhyPub.status, 200);
    assert.equal(publicAfterWhyPub.body.data.whyChooseUsSection.heading, 'Why Clients Choose IT Solution Zone');
    assert.equal(publicAfterWhyPub.body.data.whyChooseUsSection.cards.length, 5);
    assert.equal(publicAfterWhyPub.body.data.whyChooseUsSection.cards[0].title, 'Certified Engineering Team');
    assert.equal(publicAfterWhyPub.body.data.whyChooseUsSection.cards[0].icon, 'wrench');
    assert.equal(
      publicAfterWhyPub.body.data.whyChooseUsSection.cards.some(
        (c) => c.title === 'GeM & Government Tender Ready'
      ),
      false
    );
    assert.equal(
      publicAfterWhyPub.body.data.whyChooseUsSection.cards.some(
        (c) => c.title === 'Single-Vendor IT Turnkey'
      ),
      true
    );

    // Confirm existing Hero & Partners modules remained untouched
    assert.equal(publicAfterWhyPub.body.data.heroTitle, 'Draft Enterprise IT Solutions Heading');
    assert.equal(publicAfterWhyPub.body.data.partners.length, 6);

    // Ensure seeded non-resurrection when rebooted
    await ensureDefaultHomepageSectionsOnce();
    const afterRebootWhy = await request(app)
      .get('/api/v1/settings?includeDraft=true')
      .set('Authorization', `Bearer ${authToken}`);
    assert.equal(
      afterRebootWhy.body.data.whyChooseUsSection.cards.some(
        (c) => c.title === 'Transparent B2B Pricing'
      ),
      false
    );
  });

  it('Header Management supports Top Bar, Logo, Nav Links, CTA, Draft -> Publish, Validation, and Discard', async () => {
    const initialPublic = await request(app).get('/api/v1/settings');
    assert.equal(initialPublic.status, 200);
    assert.equal(initialPublic.body.data.headerDraft, undefined);
    assert.equal(initialPublic.body.data.headerSection.navLinks.length, 5);
    assert.equal(initialPublic.body.data.headerSection.navLinks[0].label, 'Home');
    assert.equal(initialPublic.body.data.headerSection.ctaText, 'Get Quote');

    // Enforce JWT protection on header writes
    const unauthHeader = await request(app).put('/api/v1/settings').send({
      headerAction: 'draft',
    });
    assert.equal(unauthHeader.status, 401);

    // Save Draft -> public API remains untouched
    const draftHeaderPayload = {
      showTopBar: true,
      locationText: 'MP Nagar Zone II, Bhopal',
      showLocation: true,
      contactEmail: 'sales@itsolutionzonebpl.org',
      showEmail: true,
      announcementText: 'Authorized GeM & OEM Procurement Partner',
      showAnnouncement: false,
      showPhone: false,
      topBarTheme: 'secondary',
      logoUrl: '/images/partners/hp.svg',
      showLogo: true,
      companyName: 'IT SOLUTION ZONE BHOPAL',
      tagline: 'Enterprise & Government IT Supplier',
      showTagline: true,
      headerBackground: 'solid-white',
      stickyHeader: false,
      navLinks: [
        { id: 'nav-products', label: 'Hardware Catalog', url: '/products', order: 1, isActive: true },
        { id: 'nav-home', label: 'Home', url: '/', order: 2, isActive: true },
        { id: 'nav-services', label: 'Services', url: '/services', order: 3, isActive: true },
        { id: 'nav-about', label: 'About Us', url: '/about', order: 4, isActive: false },
        { id: 'nav-contact', label: 'Contact Us', url: '/contact', order: 5, isActive: true },
        { id: 'nav-gem', label: 'GeM Support', url: '/services#gem', order: 6, isActive: true },
      ],
      ctaText: 'Request Proposal',
      ctaLink: '/contact?type=quote',
      showCta: true,
    };

    const draftRes = await request(app)
      .put('/api/v1/settings')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ headerAction: 'draft', headerSection: draftHeaderPayload });
    assert.equal(draftRes.status, 200);
    assert.equal(draftRes.body.data.headerDraft.hasUnpublishedChanges, true);

    const publicDuringDraft = await request(app).get('/api/v1/settings');
    assert.equal(publicDuringDraft.body.data.headerSection.locationText, 'Bhopal, Madhya Pradesh, India');
    assert.equal(publicDuringDraft.body.data.headerSection.navLinks.length, 5);
    assert.equal(publicDuringDraft.body.data.headerSection.ctaText, 'Get Quote');
    assert.equal(publicDuringDraft.body.data.headerDraft, undefined);

    const adminDraft = await request(app)
      .get('/api/v1/settings?includeDraft=true')
      .set('Authorization', `Bearer ${authToken}`);
    assert.equal(adminDraft.body.data.headerDraft.hasUnpublishedChanges, true);
    assert.equal(adminDraft.body.data.headerDraft.navLinks.length, 6);
    assert.equal(adminDraft.body.data.headerDraft.navLinks[3].isActive, false);

    // Reject unsafe URL & duplicate label & invalid email on publish
    const unsafeUrlRes = await request(app)
      .put('/api/v1/settings')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        headerAction: 'publish',
        headerSection: { ...draftHeaderPayload, ctaLink: 'javascript:alert(1)' },
      });
    assert.equal(unsafeUrlRes.status, 400);

    const dupLabelRes = await request(app)
      .put('/api/v1/settings')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        headerAction: 'publish',
        headerSection: {
          ...draftHeaderPayload,
          navLinks: [
            { id: 'n1', label: 'Home', url: '/', order: 1, isActive: true },
            { id: 'n2', label: 'home', url: '/about', order: 2, isActive: true },
          ],
        },
      });
    assert.equal(dupLabelRes.status, 400);

    const badEmailRes = await request(app)
      .put('/api/v1/settings')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        headerAction: 'publish',
        headerSection: { ...draftHeaderPayload, contactEmail: 'invalid-email' },
      });
    assert.equal(badEmailRes.status, 400);

    // Publish valid Header edits
    const pubRes = await request(app)
      .put('/api/v1/settings')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ headerAction: 'publish', headerSection: draftHeaderPayload });
    assert.equal(pubRes.status, 200);
    assert.equal(pubRes.body.data.headerDraft.hasUnpublishedChanges, false);

    // Public API reflects published header and filters out inactive nav link ("About Us")
    const publicAfterPub = await request(app).get('/api/v1/settings');
    assert.equal(publicAfterPub.status, 200);
    assert.match(publicAfterPub.headers['cache-control'] || '', /must-revalidate/i);
    assert.ok(publicAfterPub.headers.etag);
    const pubH = publicAfterPub.body.data.headerSection;
    assert.equal(pubH.locationText, 'MP Nagar Zone II, Bhopal');
    assert.equal(pubH.contactEmail, 'sales@itsolutionzonebpl.org');
    assert.equal(pubH.showAnnouncement, false);
    assert.equal(pubH.topBarTheme, 'secondary');
    assert.equal(pubH.headerBackground, 'solid-white');
    assert.equal(pubH.stickyHeader, false);
    assert.equal(pubH.logoUrl, '/images/partners/hp.svg');
    assert.equal(pubH.ctaText, 'Request Proposal');
    assert.equal(pubH.ctaLink, '/contact?type=quote');
    assert.equal(pubH.navLinks.length, 5);
    assert.equal(pubH.navLinks[0].label, 'Hardware Catalog');
    assert.equal(pubH.navLinks[4].label, 'GeM Support');
    assert.equal(pubH.navLinks.some((l) => l.label === 'About Us'), false);

    // Upload a persistent company logo and publish it to WebsiteSettings.headerSection.logoUrl
    const logoPng = Buffer.from(
      '89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000a49444154789c63000100000500010d0a2db40000000049454e44ae426082',
      'hex'
    );
    const uploadedLogo = await request(app)
      .post('/api/v1/images/upload')
      .set('Authorization', `Bearer ${authToken}`)
      .field('category', 'general')
      .field('alt', 'Company Logo')
      .attach('image', logoPng, 'company-logo.png');
    assert.equal(uploadedLogo.status, 201);
    const persistedLogoUrl = uploadedLogo.body.url;
    assert.match(persistedLogoUrl, /^\/api\/v1\/images\/[a-f0-9]+\/file$/);

    const publishUploadedLogo = await request(app)
      .put('/api/v1/settings')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        headerAction: 'publish',
        headerSection: { ...draftHeaderPayload, logoUrl: persistedLogoUrl, showLogo: true },
      });
    assert.equal(publishUploadedLogo.status, 200);

    const reloadedPublic = await request(app).get('/api/v1/settings');
    assert.equal(reloadedPublic.status, 200);
    assert.equal(reloadedPublic.body.data.headerSection.logoUrl, persistedLogoUrl);
    const logoBytesRes = await request(app).get(reloadedPublic.body.data.headerSection.logoUrl);
    assert.equal(logoBytesRes.status, 200);
    assert.deepEqual(Buffer.from(logoBytesRes.body), logoPng);

    // Ensure Media document exists in MongoDB with binary buffer intact
    const mediaRecord = await Media.findById(uploadedLogo.body.data._id).select('+data');
    assert.ok(mediaRecord);
    assert.ok(Buffer.isBuffer(mediaRecord.data));

    // Admin view retains inactive link so it can be re-enabled
    const adminAfterPub = await request(app)
      .get('/api/v1/settings?includeDraft=true')
      .set('Authorization', `Bearer ${authToken}`);
    assert.equal(adminAfterPub.body.data.headerSection.navLinks.length, 6);

    // Preserve Hero, Partners, Industries, Why Choose Us intact
    assert.equal(publicAfterPub.body.data.heroTitle, 'Draft Enterprise IT Solutions Heading');
    assert.equal(publicAfterPub.body.data.partners.length, 6);
    assert.equal(publicAfterPub.body.data.industriesSection.heading, 'Sectors We Empower');
    assert.equal(publicAfterPub.body.data.whyChooseUsSection.heading, 'Why Clients Choose IT Solution Zone');

    // Discard draft test
    await request(app)
      .put('/api/v1/settings')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        headerAction: 'draft',
        headerSection: { ...draftHeaderPayload, companyName: 'TEMP DRAFT NAME' },
      });
    const discardHeaderRes = await request(app)
      .put('/api/v1/settings')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ headerAction: 'discard-draft' });
    assert.equal(discardHeaderRes.status, 200);
    assert.equal(discardHeaderRes.body.data.headerDraft.hasUnpublishedChanges, false);
    assert.equal(discardHeaderRes.body.data.headerSection.companyName, 'IT SOLUTION ZONE BHOPAL');
  });

  it('Public endpoints support ETag 304 conditional caching, single-request fallbackLatest, and immediate publish invalidation', async () => {
    const firstSettings = await request(app).get('/api/v1/settings');
    assert.equal(firstSettings.status, 200);
    const etag1 = firstSettings.headers.etag;
    assert.ok(etag1);

    const conditionalHit = await request(app)
      .get('/api/v1/settings')
      .set('If-None-Match', etag1);
    assert.equal(conditionalHit.status, 304);

    // Admin update invalidates public cache immediately
    const patchRes = await request(app)
      .put('/api/v1/settings')
      .set('Authorization', `Bearer ${authToken}`)
      .send({ tagline: 'Fast Enterprise IT Supplier in Bhopal' });
    assert.equal(patchRes.status, 200);

    const afterMutation = await request(app)
      .get('/api/v1/settings')
      .set('If-None-Match', etag1);
    assert.equal(afterMutation.status, 200);
    assert.notEqual(afterMutation.headers.etag, etag1);
    assert.equal(afterMutation.body.data.tagline, 'Fast Enterprise IT Supplier in Bhopal');

    // Non-featured products still returned when fallbackLatest=true is passed on a single call
    await Product.updateMany({}, { featured: false });
    const fallbackRes = await request(app).get(
      '/api/v1/products?featured=true&activeOnly=true&limit=6&fallbackLatest=true'
    );
    assert.equal(fallbackRes.status, 200);
    assert.ok(fallbackRes.body.data.length > 0);
  });
});
