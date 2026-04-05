import dotenv from "dotenv";
dotenv.config();

export const PORT: number = parseInt(process.env.PORT as string, 10) || 3000;
export const DATABASE_URL: string = process.env.DATABASE_URL as string;
export const JWT_SECRET: string = process.env.JWT_SECRET as string;
export const JWT_EXPIRE_TIME: string = process.env.JWT_EXPIRE_TIME as string;
export const JWT_REFRESH_SECRET: string = process.env.JWT_REFRESH_SECRET as string;
export const CLOUDINARY_CLOUD_NAME: string = process.env.CLOUDINARY_CLOUD_NAME as string;
export const CLOUDINARY_API_KEY: string = process.env.CLOUDINARY_API_KEY as string;
export const CLOUDINARY_API_SECRET: string = process.env.CLOUDINARY_API_SECRET as string;
export const FRONT_END_URL: string = process.env.FRONT_END_URL as string;
