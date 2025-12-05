const bcrypt = require('bcryptjs');
const { pool, initDatabase } = require('./db');

async function seedAdmin() {
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@b2borders.com';
  const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';
  
  console.log('Initializing database...');
  await initDatabase();
  
  console.log('Checking for existing admin...');
  const existingAdmin = await pool.query(
    'SELECT id FROM users WHERE email = $1',
    [adminEmail.toLowerCase()]
  );
  
  if (existingAdmin.rows.length > 0) {
    console.log('Admin user already exists');
    return;
  }
  
  console.log('Creating admin user...');
  const passwordHash = await bcrypt.hash(adminPassword, 10);
  
  await pool.query(
    `INSERT INTO users (email, password_hash, role, name)
     VALUES ($1, $2, $3, $4)`,
    [adminEmail.toLowerCase(), passwordHash, 'admin', 'Admin User']
  );
  
  console.log(`Admin user created successfully!`);
  console.log(`Email: ${adminEmail}`);
  console.log(`Password: ${adminPassword}`);
  console.log('IMPORTANT: Change the admin password after first login for production!');
}

seedAdmin()
  .then(() => {
    console.log('Seed completed');
    process.exit(0);
  })
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  });
