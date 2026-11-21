import mongoose from 'mongoose';
import Item from './models/Item.js';
import dotenv from 'dotenv';
dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/uniretrieve';

const richItems = [
  {
    id: 'item_1',
    type: 'lost',
    title: 'Navy Blue Wildcraft Backpack',
    category: 'Bags & Luggage',
    description: 'Large navy blue backpack with a 15-inch laptop sleeve. Red keychain on zipper. Contains textbooks and scientific calculator.',
    location: { type: 'Point', coordinates: [77.2090, 28.6139], label: 'Main Library, 2nd Floor' },
    date: '2025-04-01T10:30:00',
    images: ['/items/backpack.jpg'],
    reportedBy: { id: 'user_1', name: 'Anush Kumar', role: 'user' },
    status: 'matched',
    tags: ['backpack', 'blue', 'laptop bag', 'wildcraft'],
    aiTags: ['backpack', 'navy', 'large'],
    blockchainHash: '0x3f4a9b1c8e72f102c91b54a8e239f1c7e9b401da',
    createdAt: new Date('2025-04-01T10:45:00').toISOString()
  },
  {
    id: 'item_2',
    type: 'found',
    title: 'Blue Wildcraft Backpack — In Custody',
    category: 'Bags & Luggage',
    description: 'Found a navy blue backpack near the library exit ground floor. Has red keychain, heavy textbooks inside.',
    location: { type: 'Point', coordinates: [77.2095, 28.6142], label: 'Library Exit, Ground Floor' },
    date: '2025-04-01T12:15:00',
    images: ['/items/backpack.jpg'],
    reportedBy: { id: 'admin_1', name: 'Swaroop Gudigar', role: 'admin' },
    status: 'matched',
    tags: ['backpack', 'blue', 'library'],
    aiTags: ['backpack', 'navy', 'books'],
    blockchainHash: '0x7b2ed43a918f4c2e01b7a954f6c8d23e1987b654',
    createdAt: new Date('2025-04-01T12:30:00').toISOString()
  },
  {
    id: 'item_3',
    type: 'lost',
    title: 'Apple iPhone 14 Pro — Space Black',
    category: 'Electronics',
    description: 'Space black iPhone 14 Pro in a Spigen hybrid case. Small hairline scratch on screen edge. Lost during lunch break.',
    location: { type: 'Point', coordinates: [77.2100, 28.6150], label: 'Student Cafeteria' },
    date: '2025-04-02T13:00:00',
    images: ['/items/iphone.jpg'],
    reportedBy: { id: 'u3', name: 'Karan Patel', role: 'user' },
    status: 'lost',
    tags: ['phone', 'iphone', 'black', 'apple'],
    aiTags: ['smartphone', 'apple', 'black'],
    blockchainHash: '0x1c8f221dae7845b902c38f619e074a2b5d84c193',
    createdAt: new Date('2025-04-02T13:20:00').toISOString()
  },
  {
    id: 'item_4',
    type: 'found',
    title: 'Ray-Ban Matte Black Prescription Glasses',
    category: 'Accessories',
    description: 'Ray-Ban matte black acetate frame prescription glasses found on the courtyard stone bench.',
    location: { type: 'Point', coordinates: [77.2080, 28.6135], label: 'Main Quad Benches' },
    date: '2025-04-03T09:00:00',
    images: ['/items/glasses.jpg'],
    reportedBy: { id: 'u4', name: 'Nisha Gupta', role: 'user' },
    status: 'found',
    tags: ['glasses', 'spectacles', 'black frame', 'ray-ban'],
    aiTags: ['eyewear', 'glasses', 'prescription'],
    blockchainHash: '0x9d3cf55e81023a4b76c9d24e5f107c89a32b6e41',
    createdAt: new Date('2025-04-03T09:15:00').toISOString()
  },
  {
    id: 'item_5',
    type: 'lost',
    title: 'Student Smart ID Card — Rohit Verma',
    category: 'Documents & Cards',
    description: 'Computer Science Department student ID card in a blue institutional lanyard with RFID chip.',
    location: { type: 'Point', coordinates: [77.2110, 28.6143], label: 'Sports Complex' },
    date: '2025-04-03T16:00:00',
    images: ['/items/idcard.jpg'],
    reportedBy: { id: 'u5', name: 'Rohit Verma', role: 'user' },
    status: 'claimed',
    tags: ['id card', 'lanyard', 'blue', 'rohit verma'],
    aiTags: ['card', 'id', 'lanyard'],
    blockchainHash: '0x5a2b8c7f91043e6207b9a54c8e102f93d4a7c82b',
    createdAt: new Date('2025-04-03T16:30:00').toISOString()
  },
  {
    id: 'item_6',
    type: 'found',
    title: 'Sony WH-1000XM5 Wireless Headphones',
    category: 'Electronics',
    description: 'Black over-ear noise cancelling headphones found on a study table in the quiet section.',
    location: { type: 'Point', coordinates: [77.2085, 28.6130], label: 'Engineering Block East' },
    date: '2025-04-04T08:30:00',
    images: ['/items/headphones.jpg'],
    reportedBy: { id: 'u6', name: 'Ananya Singh', role: 'user' },
    status: 'found',
    tags: ['headphones', 'sony', 'wireless', 'black'],
    aiTags: ['headphones', 'audio', 'black'],
    blockchainHash: '0xd4e12a9c7b0541e892c6f103a4b9587e201c3d9a',
    createdAt: new Date('2025-04-04T08:45:00').toISOString()
  },
  {
    id: 'item_7',
    type: 'lost',
    title: 'Stainless Steel Insulated Flask (750ml)',
    category: 'Personal Items',
    description: 'Matte silver thermos water bottle with university engineering club laser engraving.',
    location: { type: 'Point', coordinates: [77.2075, 28.6155], label: 'Seminar Hall B' },
    date: '2025-04-04T14:00:00',
    images: ['/items/bottle.jpg'],
    reportedBy: { id: 'user_1', name: 'Anush Kumar', role: 'user' },
    status: 'lost',
    tags: ['bottle', 'steel', 'silver', 'flask'],
    aiTags: ['water bottle', 'stainless', 'silver'],
    blockchainHash: '0x8f5d3b1a0942e67c81b5f203d9a74c10e5b8a62f',
    createdAt: new Date('2025-04-04T14:20:00').toISOString()
  },
  {
    id: 'item_8',
    type: 'found',
    title: 'Apple MacBook Pro 14-inch (M2 Pro)',
    category: 'Electronics',
    description: 'Found a space gray Apple MacBook Pro laptop with MagSafe charger left on desk #12 in Computer Lab 3.',
    location: { type: 'Point', coordinates: [77.2092, 28.6148], label: 'Admin Block Entrance' },
    date: '2025-04-05T11:00:00',
    images: ['/items/laptop.jpg'],
    reportedBy: { id: 'u7', name: 'Deepak Rao', role: 'user' },
    status: 'found',
    tags: ['macbook', 'laptop', 'apple', 'space gray'],
    aiTags: ['laptop', 'computer', 'apple'],
    blockchainHash: '0x2c7e9d4f8a1053b760c2e941f5a8b730d14c6e92',
    createdAt: new Date('2025-04-05T11:15:00').toISOString()
  },
  {
    id: 'item_9',
    type: 'lost',
    title: 'Casio Scientific Calculator FX-991EX',
    category: 'Electronics',
    description: 'ClassWiz scientific calculator with student roll number written on back cover tape.',
    location: { type: 'Point', coordinates: [77.2088, 28.6138], label: 'Lecture Hall 104' },
    date: '2025-04-06T15:00:00',
    images: ['/items/calculator.jpg'],
    reportedBy: { id: 'user_1', name: 'Anush Kumar', role: 'user' },
    status: 'lost',
    tags: ['calculator', 'casio', 'scientific'],
    aiTags: ['calculator', 'electronics'],
    blockchainHash: '0x6e3b11fa0742d89c91b5e204a3f78c10e6d9b54a',
    createdAt: new Date('2025-04-06T15:20:00').toISOString()
  },
  {
    id: 'item_10',
    type: 'found',
    title: 'Honda Motorcycle Smart Key & Fob',
    category: 'Accessories',
    description: 'Two motorcycle keys on a red braided paracord keychain found near student parking zone B.',
    location: { type: 'Point', coordinates: [77.2065, 28.6160], label: 'Student Parking Zone B' },
    date: '2025-04-07T17:30:00',
    images: ['/items/keys.jpg'],
    reportedBy: { id: 'admin_1', name: 'Swaroop Gudigar', role: 'admin' },
    status: 'found',
    tags: ['keys', 'bike keys', 'keychain', 'honda'],
    aiTags: ['keys', 'metal'],
    blockchainHash: '0x99a277fea81023c590b4d107f6c3a829e14d5b70',
    createdAt: new Date('2025-04-07T17:45:00').toISOString()
  }
];

async function seed() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB.');

    // Clear old test items
    await Item.deleteMany({});
    console.log('Cleared existing items from MongoDB.');

    // Insert 10 rich items
    await Item.insertMany(richItems);
    console.log(`Successfully seeded ${richItems.length} rich realistic items into MongoDB!`);

    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('Seeding error:', err);
    process.exit(1);
  }
}

seed();
