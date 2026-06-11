const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const templates = [
  {
    name: 'Budget Living Room Set',
    description: 'Affordable and functional living room furniture set within a tight budget',
    roomType: 'Living Room',
    colourPreference: 'Brown and Cream',
    budget: 25000,
    primaryContext: 'A budget-friendly complete living room setup for a middle-class family home',
    requirements: 'Sofa set, center table, TV unit, storage options. Should be durable and comfortable',
    constraints: 'Budget under 25,000 INR. Prefer wooden or engineered wood furniture. Space is moderate (12x15 feet)',
  },
  {
    name: 'Luxury Bedroom Set',
    description: 'Premium bedroom furniture with a sophisticated and elegant look',
    roomType: 'Bedroom',
    colourPreference: 'White and Gold',
    budget: 150000,
    primaryContext: 'Master bedroom for a luxury apartment with high-end finishes and premium materials',
    requirements: 'King-size bed with headboard, wardrobe, dressing table, side tables, study table',
    constraints: 'Premium materials like teak or sheesham wood. Modern yet elegant design. Room size 14x16 feet',
  },
  {
    name: 'Office Furniture Setup',
    description: 'Professional and ergonomic office furniture setup',
    roomType: 'Office Room',
    colourPreference: 'Dark Grey and Black',
    budget: 50000,
    primaryContext: 'Home office setup for a professional working from home needing ergonomic and organized space',
    requirements: 'Executive desk, ergonomic chair, bookshelf, filing cabinet, small meeting table',
    constraints: 'Space-efficient design. Professional look. Cable management important. 10x12 feet room',
  },
  {
    name: 'Compact Dining Set',
    description: 'Space-saving dining room furniture for small to medium homes',
    roomType: 'Dining Room',
    colourPreference: 'Natural Wood and White',
    budget: 35000,
    primaryContext: 'Compact dining area for a family of 4 in a modest apartment',
    requirements: '4-seater dining table, chairs, small crockery unit or display cabinet',
    constraints: 'Limited space (8x10 feet). Easy to clean surfaces. Sturdy and long-lasting',
  },
  {
    name: 'Export Grade Premium Set',
    description: 'Export-quality furniture set with premium finishes for high-end clients',
    roomType: 'Living Room',
    colourPreference: 'Walnut and Champagne',
    budget: 300000,
    primaryContext: 'Show-stopping living room for a high-net-worth client or luxury showroom display',
    requirements: 'Premium sofa set, coffee table, side tables, console table, display cabinet, bar unit',
    constraints: 'Export-grade solid wood or best quality engineered wood. European-style designs. 18x20 feet space',
  },
];

async function main() {
  console.log('Seeding database with default templates...');
  for (const template of templates) {
    await prisma.template.upsert({
      where: { id: template.name },
      update: {},
      create: template,
    });
  }
  console.log('Seeding complete.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
