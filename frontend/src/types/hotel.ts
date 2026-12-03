export type BedType = "Single Room" | "Double Room" | "Family Room" | "King Room";

export interface User {
  _id: string;
  username: string;
  firstName?: string;
  lastName?: string;
  email: string;
  image?: string;
  biography?: string;
  isActive: boolean;
  isAdmin: boolean;
  isStaff: boolean;
  isDeleted?: boolean;
}

export interface RoomRating {
  value: number;
  userId: string;
}

export interface Room {
  _id: string;
  roomNumber: "A1" | "A2" | "A3" | "A4" | "A5" | "A6" | "A7" | string;
  bedType: BedType | string;
  description: string;
  price: number;
  image: string[];
  ratings?: RoomRating[];
  averageRating?: number;
  createdAt: string;
  updatedAt?: string;
}

export interface Reservation {
  _id: string;
  userId:
    | Pick<User, "_id" | "username" | "email" | "firstName" | "lastName" | "image">
    | string;
  roomId:
    | Pick<Room, "_id" | "roomNumber" | "bedType" | "price" | "image">
    | string;
  arrival_date: string;
  departure_date: string;
  night?: number;
  totalPrice?: number;
  price?: number;
  status?: string;
  createdAt?: string;
}

export interface ContactMessage {
  _id: string;
  userId?:
    | Pick<User, "_id" | "username" | "firstName" | "lastName" | "email" | "image">
    | string;
  content: string;
  isRead: boolean;
  createdAt?: string;
}

export interface ApiResponse<T> {
  error: boolean;
  message?: string;
  data: T;
  user?: User;
}