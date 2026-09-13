import 'dotenv/config';
import mongoose from 'mongoose';

import Cart from '../model.js';
import connectDB from './db.js';

const importsData = async () => {
  try {
    await connectDB();

    await Cart.deleteMany();

    await Cart.create(products);

    console.log('Products successfully loaded into database');

    process.exit();
  } catch (error) {
    process.exit(1);
  }
};

const deleteData = async () => {
  try {
    await connectDB();

    await Cart.deleteMany();

    console.log('Products successfully deleted');

    process.exit();
  } catch (error) {
    process.exit(1);
  }
};

if (process.argv[2] === '--import') {
  importsData();
} else if (process.argv[2] === '--delete') {
  deleteData();
}
