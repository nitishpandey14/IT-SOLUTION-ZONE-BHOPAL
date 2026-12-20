const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '.env') });

const app = require('./app');
const { connectDB } = require('./config/db');
const {
  ensureDefaultCategoriesOnce,
  ensureDefaultPartnersOnce,
  ensureDefaultServicesOnce,
  ensureDefaultHomepageSectionsOnce,
  ensureLocalMediaInDatabase,
} = require('./utils/ensureCategories');

const PORT = process.env.PORT || 5000;

async function startServer() {
  if (!process.env.JWT_SECRET) {
    console.error('FATAL: JWT_SECRET environment variable is not set.');
    process.exit(1);
  }

  if (
    process.env.NODE_ENV === 'production' &&
    process.env.JWT_SECRET === 'your-super-secret-jwt-key-change-in-production'
  ) {
    console.error('FATAL: Please replace the placeholder JWT_SECRET before running in production.');
    process.exit(1);
  }

  try {
    await connectDB(process.env.MONGO_URI);
    await ensureDefaultCategoriesOnce();
    await ensureDefaultPartnersOnce();
    await ensureDefaultServicesOnce();
    await ensureDefaultHomepageSectionsOnce();
    await ensureLocalMediaInDatabase();
    app.listen(PORT, () => {
      console.log(`IT SOLUTION ZONE BHOPAL API running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to connect to MongoDB:', error.message);
    process.exit(1);
  }
}

startServer();
