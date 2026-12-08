import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import mongoose from 'mongoose';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '../..');

dotenv.config({ path: path.join(rootDir, '.env') });

function verifyPublicAssets(imagePaths = []) {
  for (const imgPath of imagePaths) {
    if (imgPath.startsWith('http://') || imgPath.startsWith('https://')) continue;
    const absPath = path.join(rootDir, 'public', imgPath.replace(/^\//, ''));
    if (!fs.existsSync(absPath)) {
      throw new Error(`Missing public image asset: ${absPath}`);
    }
  }
}

/** Upserts a hospitality document by exact case-insensitive name using the next numeric id. */
export async function upsertHospitality(hotelData) {
  const allImages = [hotelData.image, ...(hotelData.images || [])].filter(Boolean);
  verifyPublicAssets(allImages);

  const mongoUri = process.env.MONGO_URI;
  if (!mongoUri) {
    throw new Error('MONGO_URI is not set in .env');
  }

  await mongoose.connect(mongoUri, {
    serverSelectionTimeoutMS: 8000,
    connectTimeoutMS: 8000,
  });

  try {
    const col = mongoose.connection.db.collection('hospitalities');
    const escaped = hotelData.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const existing = await col.findOne({ name: { $regex: new RegExp(`^${escaped}$`, 'i') } });
    const now = new Date();

    if (existing) {
      await col.updateOne(
        { _id: existing._id },
        {
          $set: {
            ...hotelData,
            id: existing.id,
            updatedAt: now,
          },
        },
      );
      console.log(`Updated existing hospitality record: id=${existing.id} (${hotelData.name})`);
    } else {
      const last = await col.find().sort({ id: -1 }).limit(1).toArray();
      const nextId = last[0]?.id ? Number(last[0].id) + 1 : 100;
      const doc = {
        ...hotelData,
        id: nextId,
        createdAt: now,
        updatedAt: now,
      };
      const result = await col.insertOne(doc);
      console.log(`Inserted new hospitality record: id=${nextId}, _id=${result.insertedId}`);
    }
  } finally {
    await mongoose.disconnect();
  }
}
