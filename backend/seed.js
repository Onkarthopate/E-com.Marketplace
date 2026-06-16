const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Product = require('./models/Product');

dotenv.config();

const sampleProducts = [
  {
    title: 'TechPro UltraBook 15" - 16GB RAM, 512GB SSD, Silver',
    description: 'A sleek, modern silver laptop sitting open on a clean, minimal white desk. The lighting is bright and studio-quality, highlighting the thin bezels and metallic finish of the device.',
    category: 'Electronics',
    subCategory: 'Laptops',
    brand: 'TechPro',
    price: 849.99,
    discount: 15,
    images: ['https://lh3.googleusercontent.com/aida-public/AB6AXuCZZrEI-dn54nyRIMZ_accH3FruPebEDvi_VIc1L3ioOqOICIOl2wl6o6RI5ASrD2Qafx8yADmeA0SrRjCj9hIfKan6SeFVdfVdpo0TtBpOwWGd7TkVxRPpeOoGqNJK_NlPpNQj1AEtJCwSWZu1CDorHp6hlN2gJw-r8OBOIF0FI5lQeyb2MHBCapuio5ZinFCFbKpN4azpe77gafcmMcg6hesYNdGwYl55X2nbcnYaPwC9NcxmnZe_RPxrw5MKdCQmMky4AlfAScPp'],
    colors: ['Silver', 'Space Grey'],
    sizes: ['13-inch', '15-inch'],
    stock: 12,
    ratings: 4.5,
    reviews: [
      {
        userId: new mongoose.Types.ObjectId(),
        name: 'John Doe',
        rating: 5,
        comment: 'Amazing performance and screen quality. Battery lasts all day!',
      },
      {
        userId: new mongoose.Types.ObjectId(),
        name: 'Sarah Connor',
        rating: 4,
        comment: 'Sleek design, but would prefer more ports. Still a great machine.',
      }
    ]
  },
  {
    title: 'OmniSystems Mechanical Keyboard & Mouse Combo',
    description: 'A professional dark gray mechanical keyboard next to a high-end black gaming mouse on a pristine white desk surface. The lighting is crisp and even, highlighting the matte textures.',
    category: 'Electronics',
    subCategory: 'Accessories',
    brand: 'OmniSystems',
    price: 59.99,
    discount: 0,
    images: ['https://lh3.googleusercontent.com/aida-public/AB6AXuDnDsRsg9BEMZqOGkuUpFQIcowYlWkVcArnidnq_wDfrsZKR08j3563Dnp7YKetWvzKn-x5dvSpQ7rI_t1Q8RZnnNGR8EJkDLOsyRyLw9hv2SkR_6qbLXPcSu-P_FojQ3CmIZd3Ia3hIzUaNl3gWu61b8ZnfXwH5cliXzKl6ROj7CR2ngc86TIHWpMYrAvLoPwp1LQCWAFgWcNTGL6trsYMeEESk2Wg3qZRbhU-habYH53NofvHBswR_3mehv-qJPxVS2fpruAFvOzn'],
    colors: ['Black', 'Grey'],
    sizes: ['Standard Layout'],
    stock: 45,
    ratings: 4.8,
    reviews: []
  },
  {
    title: 'GigaBytes Gaming Desktop PC i7 RTX 4070',
    description: 'Powerful gaming rig with customizable RGB lighting, transparent side panels, and powerful liquid cooling system. Perfect for work and extreme gaming.',
    category: 'Electronics',
    subCategory: 'Desktops',
    brand: 'GigaBytes',
    price: 1499.99,
    discount: 10,
    images: ['https://lh3.googleusercontent.com/aida-public/AB6AXuAKbtz8DM7bn5ldsoRidOZoxpIlVk9D75qqb1-rfgN88ZMx-83ccNhqOLQ5paOM-CZSn90Hb7hyLlhYR9nXGC81oI6WVVbFNTUV-apCpIWwsoJLjqqCU_2Tu158oeD4zg91Cd6PhgYKuYevZE-BeAqP14dlrpskIybvOWJ81e1D0YW6SBz0NqzuOTQvl0Abw9wspKetVnlGb4mcpPAztf9evWGzltYYKqSyuGgGhzjCCNPW-Ja3whSBR_AOAHPL73VHtobE57VGIyl3'],
    colors: ['RGB Black', 'Snow White'],
    sizes: ['Mid Tower'],
    stock: 5,
    ratings: 4.9,
    reviews: []
  },
  {
    title: 'NovaTech Pro 11-inch Tablet',
    description: 'Lightweight high resolution tablet with pen support. Excellent for digital artists and professionals on the move.',
    category: 'Electronics',
    subCategory: 'Tablets',
    brand: 'NovaTech',
    price: 499.99,
    discount: 5,
    images: ['https://lh3.googleusercontent.com/aida-public/AB6AXuAKbtz8DM7bn5ldsoRidOZoxpIlVk9D75qqb1-rfgN88ZMx-83ccNhqOLQ5paOM-CZSn90Hb7hyLlhYR9nXGC81oI6WVVbFNTUV-apCpIWwsoJLjqqCU_2Tu158oeD4zg91Cd6PhgYKuYevZE-BeAqP14dlrpskIybvOWJ81e1D0YW6SBz0NqzuOTQvl0Abw9wspKetVnlGb4mcpPAztf9evWGzltYYKqSyuGgGhzjCCNPW-Ja3whSBR_AOAHPL73VHtobE57VGIyl3'],
    colors: ['Silver', 'Black'],
    sizes: ['128GB', '256GB'],
    stock: 22,
    ratings: 4.2,
    reviews: []
  },
  {
    title: 'Premium Leather Smart Watch v2',
    description: 'Track your fitness, notifications, and health data with this stylish leather strap smart watch.',
    category: 'Fashion',
    subCategory: 'Watches',
    brand: 'NovaTech',
    price: 199.99,
    discount: 20,
    images: ['https://lh3.googleusercontent.com/aida-public/AB6AXuAKbtz8DM7bn5ldsoRidOZoxpIlVk9D75qqb1-rfgN88ZMx-83ccNhqOLQ5paOM-CZSn90Hb7hyLlhYR9nXGC81oI6WVVbFNTUV-apCpIWwsoJLjqqCU_2Tu158oeD4zg91Cd6PhgYKuYevZE-BeAqP14dlrpskIybvOWJ81e1D0YW6SBz0NqzuOTQvl0Abw9wspKetVnlGb4mcpPAztf9evWGzltYYKqSyuGgGhzjCCNPW-Ja3whSBR_AOAHPL73VHtobE57VGIyl3'],
    colors: ['Brown Leather', 'Black Leather'],
    sizes: ['One Size'],
    stock: 15,
    ratings: 4.6,
    reviews: []
  },
  {
    title: 'Cotton Slim-Fit Men\'s Casual Shirt',
    description: 'Breathable 100% cotton shirt suitable for casual and semi-formal wear. Available in multiple color tones.',
    category: 'Fashion',
    subCategory: "Men's Wear",
    brand: 'NovaTech',
    price: 29.99,
    discount: 0,
    images: ['https://lh3.googleusercontent.com/aida-public/AB6AXuAKbtz8DM7bn5ldsoRidOZoxpIlVk9D75qqb1-rfgN88ZMx-83ccNhqOLQ5paOM-CZSn90Hb7hyLlhYR9nXGC81oI6WVVbFNTUV-apCpIWwsoJLjqqCU_2Tu158oeD4zg91Cd6PhgYKuYevZE-BeAqP14dlrpskIybvOWJ81e1D0YW6SBz0NqzuOTQvl0Abw9wspKetVnlGb4mcpPAztf9evWGzltYYKqSyuGgGhzjCCNPW-Ja3whSBR_AOAHPL73VHtobE57VGIyl3'],
    colors: ['Blue', 'White', 'Charcoal'],
    sizes: ['S', 'M', 'L', 'XL'],
    stock: 50,
    ratings: 4.4,
    reviews: []
  }
];

const seedProducts = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/marketplace');
    console.log('Connected to DB for seeding...');
    
    // Clear existing products
    await Product.deleteMany({});
    console.log('Cleared existing products.');

    // Insert sample products
    const inserted = await Product.insertMany(sampleProducts);
    console.log(`Successfully seeded ${inserted.length} products!`);
    
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error.message);
    process.exit(1);
  }
};

seedProducts();
