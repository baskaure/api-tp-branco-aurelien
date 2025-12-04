const { sequelize, Category, Product, User } = require('../models');

const categories = [
  { name: 'Electronique', description: 'Appareils electroniques et gadgets high-tech' },
  { name: 'Vetements', description: 'Mode et accessoires vestimentaires' },
  { name: 'Films', description: 'DVD, Blu-ray et coffrets films' },
  { name: 'Sports', description: 'Articles de sport et equipements fitness' },
  { name: 'Livres', description: 'Livres et romans francais' }
];

const products = [
  { name: 'NVIDIA GeForce RTX 5090', price: 2199.99, stock: 15, category: 'Electronique' },
  { name: 'NVIDIA GeForce RTX 5080', price: 1199.99, stock: 25, category: 'Electronique' },
  { name: 'iPhone 17 Pro Max', price: 1499.99, stock: 50, category: 'Electronique' },
  { name: 'iPhone 17', price: 1099.99, stock: 60, category: 'Electronique' },
  { name: 'MacBook Pro M4 14 pouces', price: 2499.00, stock: 30, category: 'Electronique' },
  { name: 'MacBook Pro M4 16 pouces', price: 3199.00, stock: 20, category: 'Electronique' },
  { name: 'AirPods Pro 3', price: 299.99, stock: 150, category: 'Electronique' },
  { name: 'Enceinte Bluetooth JBL Charge 6', price: 179.99, stock: 80, category: 'Electronique' },
  { name: 'Enceinte Sonos Era 300', price: 499.99, stock: 40, category: 'Electronique' },
  
  { name: 'Doudoune The North Face Nuptse', price: 349.99, stock: 45, category: 'Vetements' },
  { name: 'Doudoune The North Face Himalayan', price: 449.99, stock: 30, category: 'Vetements' },
  { name: 'Jordan 11 Retro Cherry', price: 229.99, stock: 35, category: 'Vetements' },
  { name: 'Jordan 11 Retro Cool Grey', price: 249.99, stock: 25, category: 'Vetements' },
  { name: 'Bas Survetement Nike Tech Fleece', price: 89.99, stock: 100, category: 'Vetements' },
  { name: 'Bas Survetement Nike Sportswear', price: 69.99, stock: 120, category: 'Vetements' },
  { name: 'Bonnet Nike Swoosh', price: 24.99, stock: 200, category: 'Vetements' },
  { name: 'Gants Nike Therma-FIT', price: 29.99, stock: 150, category: 'Vetements' },
  { name: 'Chaussettes Nike Everyday (Pack 3)', price: 19.99, stock: 300, category: 'Vetements' },
  
  { name: 'Oldboy - Blu-ray', price: 19.99, stock: 50, category: 'Films' },
  { name: 'Requiem for a Dream - 4K UHD', price: 24.99, stock: 45, category: 'Films' },
  { name: 'Seven - Blu-ray', price: 17.99, stock: 70, category: 'Films' },
  { name: 'Le Voyage de Chihiro - Blu-ray', price: 22.99, stock: 80, category: 'Films' },
  { name: 'Memories of Murder - Blu-ray', price: 19.99, stock: 40, category: 'Films' },
  { name: 'Star Wars Episode III - 4K UHD', price: 29.99, stock: 60, category: 'Films' },
  { name: 'Anora - Blu-ray', price: 24.99, stock: 35, category: 'Films' },
  
  { name: 'Gants de Boxe Venum Elite', price: 89.99, stock: 60, category: 'Sports' },
  { name: 'Gants de Boxe Everlast Pro', price: 79.99, stock: 70, category: 'Sports' },
  { name: 'Sac de Frappe RDX 150cm', price: 199.99, stock: 25, category: 'Sports' },
  { name: 'Casque de Boxe Venum', price: 69.99, stock: 40, category: 'Sports' },
  { name: 'Protege-Dents Shock Doctor', price: 24.99, stock: 150, category: 'Sports' },
  { name: 'Bandes de Boxe 4m (paire)', price: 14.99, stock: 200, category: 'Sports' },
  { name: 'Corde a Sauter Speed Rope', price: 19.99, stock: 100, category: 'Sports' },
  { name: 'Ballon Football Nike Flight', price: 49.99, stock: 80, category: 'Sports' },
  
  { name: 'Le Petit Prince - Antoine de Saint-Exupery', price: 12.99, stock: 200, category: 'Livres' },
  { name: 'Les Miserables - Victor Hugo', price: 18.99, stock: 100, category: 'Livres' },
  { name: 'Germinal - Emile Zola', price: 14.99, stock: 80, category: 'Livres' },
  { name: 'L\'Etranger - Albert Camus', price: 11.99, stock: 150, category: 'Livres' },
  { name: 'Madame Bovary - Gustave Flaubert', price: 13.99, stock: 90, category: 'Livres' },
  { name: 'Le Comte de Monte-Cristo - Alexandre Dumas', price: 22.99, stock: 70, category: 'Livres' },
  { name: 'Voyage au bout de la nuit - Louis-Ferdinand Celine', price: 16.99, stock: 60, category: 'Livres' },
  { name: 'La Peste - Albert Camus', price: 14.99, stock: 85, category: 'Livres' }
];

const users = [
  { email: 'admin@marketplace.com', password: 'Admin123!', role: 'admin' },
  { email: 'user1@example.com', password: 'User123!', role: 'user' },
  { email: 'user2@example.com', password: 'User456!', role: 'user' }
];

async function seed() {
  try {
    console.log('Synchronisation de la base de donnees...');
    await sequelize.sync({ force: true });
    
    console.log('Creation des categories...');
    const createdCategories = {};
    for (const cat of categories) {
      const created = await Category.create(cat);
      createdCategories[cat.name] = created;
    }
    console.log(`   ${categories.length} categories creees`);
    
    console.log('Creation des produits...');
    for (const prod of products) {
      const categoryId = createdCategories[prod.category].id;
      await Product.create({
        name: prod.name,
        price: prod.price,
        stock: prod.stock,
        category_id: categoryId
      });
    }
    console.log(`   ${products.length} produits crees`);
    
    console.log('Creation des utilisateurs...');
    for (const user of users) {
      await User.create(user);
    }
    console.log(`   ${users.length} utilisateurs crees`);
    
    console.log('\nSeed termine avec succes !');
    console.log('\nUtilisateurs de test :');
    console.log('   - admin@marketplace.com / Admin123! (admin)');
    console.log('   - user1@example.com / User123! (user)');
    console.log('   - user2@example.com / User456! (user)');
    
    process.exit(0);
  } catch (error) {
    console.error('Erreur lors du seed:', error);
    process.exit(1);
  }
}

seed();
