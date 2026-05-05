import mongoose from 'mongoose';
import type { Db } from 'mongodb';

const uri = process.env.DATABASE_URI;
let db: Db | undefined;

export async function connectDB() {
    try {
        if (db) return db; // tránh connect nhiều lần

        await mongoose.connect(String(uri), {
            connectTimeoutMS: 60000,
            serverSelectionTimeoutMS: 60000,
            socketTimeoutMS: 60000,
            bufferCommands: false,
        });
        db = mongoose.connection.db;
        console.log('Successfully connect DB');
        return db;
    } catch (err) {
        console.log('err connect', err);
    }
}

export { db }; // 👈 có thể import { db } ở file khác
