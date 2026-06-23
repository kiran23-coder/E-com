import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import Coupon from '../models/Coupon.js';
import Order from '../models/Order.js';
import Review from '../models/Review.js';
import Cart from '../models/Cart.js';
import Wishlist from '../models/Wishlist.js';

dotenv.config();

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/mern-ecom');
    console.log('MongoDB connected for seeding...');

    await User.deleteMany();
    await Category.deleteMany();
    await Product.deleteMany();
    await Coupon.deleteMany();
    await Order.deleteMany();
    await Review.deleteMany();
    await Cart.deleteMany();
    await Wishlist.deleteMany();

    console.log('Database cleared!');

    const adminPasswordHash = await bcrypt.hash('admin123', 10);
    const customerPasswordHash = await bcrypt.hash('user123', 10);

    const users = await User.insertMany([
      {
        name: 'Shop Admin',
        email: 'admin@ecom.com',
        password: adminPasswordHash,
        role: 'admin',
        isVerified: true,
        addresses: [
          {
            street: '123 Admin Lane',
            city: 'Silicon Valley',
            state: 'California',
            postalCode: '94025',
            country: 'USA',
            isDefault: true
          }
        ]
      },
      {
        name: 'John Doe',
        email: 'john@ecom.com',
        password: customerPasswordHash,
        role: 'customer',
        isVerified: true,
        addresses: [
          {
            street: '456 Buyer Blvd',
            city: 'New York',
            state: 'New York',
            postalCode: '10001',
            country: 'USA',
            isDefault: true
          }
        ]
      }
    ]);

    const adminUser = users[0];
    const customerUser = users[1];
    console.log('Seed users created.');

    const electronics = await Category.create({
      name: 'Electronics',
      slug: 'electronics',
      description: 'Gadgets, smartphones, laptops, and more.'
    });

    const fashion = await Category.create({
      name: 'Fashion',
      slug: 'fashion',
      description: 'Polished clothing, footwear, and accessories.'
    });

    const home = await Category.create({
      name: 'Home & Living',
      slug: 'home-living',
      description: 'Furniture, home decor, kitchenware, and lifestyle items.'
    });

    console.log('Categories created.');

    const productsData = [
      {
        name: 'Pro Wireless Headphones',
        description: 'Immersive sound quality with active noise cancellation and 40-hour battery life. Sleek design, plush cushions, and seamless Bluetooth connectivity.',
        price: 199.99,
        discountPrice: 159.99,
        category: electronics._id,
        subcategory: 'Audio',
        brand: 'AcoustiMax',
        images: [
          'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=60',
          'https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=800&auto=format&fit=crop&q=60'
        ],
        variants: [
          { size: 'Standard', color: 'Black', stock: 15, sku: 'EL-HP-BLK' },
          { size: 'Standard', color: 'Silver', stock: 10, sku: 'EL-HP-SLV' }
        ],
        isFeatured: true
      },
      {
        name: 'Quantum Smartwatch v2',
        description: 'Track your steps, heart rate, sleep, and workouts. AMOLED always-on display with custom widgets and 10-day battery life. Water-resistant up to 50m.',
        price: 249.99,
        discountPrice: 220.00,
        category: electronics._id,
        subcategory: 'Wearables',
        brand: 'NovaTech',
        images: [
          'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=60',
          'https://images.unsplash.com/photo-1434494878577-86c23bcb06b9?w=800&auto=format&fit=crop&q=60'
        ],
        variants: [
          { size: '42mm', color: 'Midnight Black', stock: 25, sku: 'EL-SW-42-BLK' },
          { size: '46mm', color: 'Midnight Black', stock: 20, sku: 'EL-SW-46-BLK' },
          { size: '46mm', color: 'Rose Gold', stock: 5, sku: 'EL-SW-46-RGD' }
        ],
        isFeatured: true
      },
      {
        name: 'Minimalist Leather Jacket',
        description: '100% genuine full-grain lambskin leather. Features clean modern lines, premium YKK zippers, and satin interior lining. Fits beautifully for a smart-casual look.',
        price: 299.99,
        discountPrice: 249.99,
        category: fashion._id,
        subcategory: 'Outerwear',
        brand: 'Vanguard Tailors',
        images: [
          'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800&auto=format&fit=crop&q=60',
          'https://images.unsplash.com/photo-1495105787522-5334e3ffa0ef?w=800&auto=format&fit=crop&q=60'
        ],
        variants: [
          { size: 'M', color: 'Classic Black', stock: 8, sku: 'FA-LJ-M-BLK' },
          { size: 'L', color: 'Classic Black', stock: 12, sku: 'FA-LJ-L-BLK' },
          { size: 'XL', color: 'Classic Black', stock: 5, sku: 'FA-LJ-XL-BLK' },
          { size: 'M', color: 'Vintage Brown', stock: 3, sku: 'FA-LJ-M-BRW' }
        ],
        isFeatured: true
      },
      {
        name: 'Chrono-Sport Wrist Watch',
        description: 'Precision Japanese quartz movement. Features three sub-dials, date window display, luminous hands, and premium stainless steel band.',
        price: 150.00,
        discountPrice: 125.00,
        category: fashion._id,
        subcategory: 'Accessories',
        brand: 'Horology Co.',
        images: [
          'https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=800&auto=format&fit=crop&q=60'
        ],
        variants: [
          { size: 'Standard', color: 'Silver Chrome', stock: 15, sku: 'FA-WA-SLV' }
        ],
        isFeatured: false
      },
      {
        name: 'Ceramic Essential Oil Diffuser',
        description: 'Handcrafted matte ceramic cover with soft LED ambient light. Dual misting modes with auto-shutoff functionality. Brings calm and premium aroma therapeutic vibes to any space.',
        price: 49.99,
        discountPrice: 39.99,
        category: home._id,
        subcategory: 'Wellness',
        brand: 'Aethera',
        images: [
          'https://images.unsplash.com/photo-1540362497414-d077b1e1a61e?w=800&auto=format&fit=crop&q=60',
          'https://images.unsplash.com/photo-1602928321679-560bb453f190?w=800&auto=format&fit=crop&q=60'
        ],
        variants: [
          { size: '200ml', color: 'Stone Grey', stock: 30, sku: 'HO-DF-GRY' },
          { size: '200ml', color: 'Soft White', stock: 25, sku: 'HO-DF-WHT' }
        ],
        isFeatured: true
      },
      {
        name: 'Handwoven Linen Throw Pillow',
        description: 'Woven with high-quality organic linen and cotton fibers. Premium feather down insert included. Textured cover with hidden zip closure.',
        price: 35.00,
        category: home._id,
        subcategory: 'Decor',
        brand: 'Casa Weaver',
        images: [
          'https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?w=800&auto=format&fit=crop&q=60'
        ],
        variants: [
          { size: '18x18', color: 'Oatmeal Beige', stock: 50, sku: 'HO-PI-BEG' },
          { size: '18x18', color: 'Olive Green', stock: 40, sku: 'HO-PI-OLV' }
        ],
        isFeatured: false
      }
    ];

    const insertedProducts = [];
    for (const p of productsData) {
      const prod = new Product(p);
      const savedProd = await prod.save();
      insertedProducts.push(savedProd);
    }
    console.log('Seed products created.');

    await Coupon.create([
      {
        code: 'WELCOME50',
        discountType: 'percentage',
        discountAmount: 50,
        minPurchaseAmount: 100,
        expirationDate: new Date('2028-12-31'),
        isActive: true,
        usageLimit: 100
      },
      {
        code: 'SAVE20',
        discountType: 'fixed',
        discountAmount: 20,
        minPurchaseAmount: 50,
        expirationDate: new Date('2028-12-31'),
        isActive: true,
        usageLimit: 500
      }
    ]);
    console.log('Coupons created.');

    await Review.create([
      {
        user: customerUser._id,
        product: insertedProducts[0]._id,
        name: customerUser.name,
        rating: 5,
        comment: 'These are hands down the best headphones I have ever bought! Highly recommend.',
        isVerifiedPurchase: true
      },
      {
        user: customerUser._id,
        product: insertedProducts[1]._id,
        name: customerUser.name,
        rating: 4,
        comment: 'Very solid watch, tracks health metrics nicely. Screen looks excellent.',
        isVerifiedPurchase: true
      }
    ]);

    await Product.findByIdAndUpdate(insertedProducts[0]._id, { rating: 5.0, numReviews: 1 });
    await Product.findByIdAndUpdate(insertedProducts[1]._id, { rating: 4.0, numReviews: 1 });
    console.log('Reviews created and ratings updated.');

    console.log('Data successfully seeded!');
    process.exit(0);
  } catch (error) {
    console.error('Error with seeding data:', error.message);
    process.exit(1);
  }
};

seedData();
