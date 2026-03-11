const mongoose = require('mongoose');
const Listing = require('../models/listing');

const MONGO_URL = 'mongodb://127.0.0.1:27017/wanderlust';

async function run() {
  await mongoose.connect(MONGO_URL);
  const docs = await Listing.find({});
  for (let l of docs) {
    let changed = false;
    if (l.image && typeof l.image === 'string') {
      l.image = { url: l.image };
      changed = true;
    }
    if (l.description) {
      const cleaned = l.description.replace(/^"|"\s*>$/g, '');
      if (cleaned !== l.description) {
        l.description = cleaned;
        changed = true;
      }
    }
    if (changed) {
      await l.save();
      console.log('cleaned', l.title);
    }
  }
  mongoose.disconnect();
}

run().catch(console.error);
