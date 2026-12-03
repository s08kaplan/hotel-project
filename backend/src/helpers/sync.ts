import { mongoose } from "../configs/dbConnection.js";
import { User } from "../models/user.model.js";
import { Room } from "../models/room.model.js";
import { Message } from "../models/message.model.js";
import { Reservation } from "../models/reservation.model.js";
import { Payment } from "../models/payment.model.js";

export const syncDatabase = async (): Promise<void> => {
  await mongoose.connection.dropDatabase();
  console.log("- Database and all data DELETED!");

  await User.create([
    {
      _id: "65343222b67e9681f937f511",
      username: "admin",
      password: "aA?123456",
      email: "admin@site.com",
      firstName: "admin",
      lastName: "admin",
      isActive: true,
      isDeleted: false,
      isStaff: false,
      isAdmin: true,
    },
    {
      _id: "65343222b67e9681f937f512",
      username: "staff1",
      password: "aA?123456",
      email: "staff1@site.com",
      firstName: "Staff1",
      lastName: "Staffz",
      isActive: true,
      isDeleted: false,
      isStaff: true,
      isAdmin: false,
    },
    {
      _id: "65343222b67e9681f937f513",
      username: "staff2",
      password: "aA?123456",
      email: "staff2@site.com",
      firstName: "Staff2",
      lastName: "Staffz",
      isActive: true,
      isDeleted: false,
      isStaff: true,
      isAdmin: false,
    },
    {
      _id: "65343222b67e9681f937f514",
      username: "Ali",
      password: "aA?123456",
      email: "ali@site.com",
      firstName: "Ali",
      lastName: "Aliz",
      isActive: true,
      isDeleted: false,
      isStaff: true,
      isAdmin: false,
    },
    {
      _id: "65343222b67e9681f937f515",
      username: "Veli",
      password: "aA?123456",
      email: "veli@site.com",
      firstName: "Veli",
      lastName: "Veliz",
      isActive: true,
      isDeleted: false,
      isStaff: false,
      isAdmin: false,
    },
    {
      _id: "65343222b67e9681f937f516",
      username: "Aydan",
      password: "aA?123456",
      email: "aydan@site.com",
      firstName: "Aydan",
      lastName: "Aydanz",
      isActive: true,
      isDeleted: false,
      isStaff: false,
      isAdmin: false,
    },
    {
      _id: "65343222b67e9681f937f517",
      username: "Canan",
      password: "aA?123456",
      email: "canan@site.com",
      firstName: "Canan",
      lastName: "Cananz",
      isActive: true,
      isDeleted: false,
      isStaff: false,
      isAdmin: false,
    },
    {
      _id: "65343222b67e9681f937f518",
      username: "Emel",
      password: "aA?123456",
      email: "emel@site.com",
      firstName: "Emel",
      lastName: "Emelz",
      isActive: true,
      isDeleted: false,
      isStaff: false,
      isAdmin: false,
    },
  ]);

  await Room.create([
    {
      _id: "66d4cc23d6e709facfb5b3df",
      roomNumber: "A1",
      bedType: "single",
      description: "A cozy single room with modern amenities.",
      price: 50,
      image: [
        "https://cdn.pixabay.com/photo/2016/04/15/11/46/bedroom-1330846_640.jpg",
      ],
      ratings: [
        { value: 4, userId: "65343222b67e9681f937f515" },
        { value: 5, userId: "65343222b67e9681f937f516" },
      ],
      averageRating: 4.5,
    },
    {
      _id: "66d4cc8dd6e709facfb5b3e3",
      roomNumber: "A2",
      bedType: "double",
      description: "A spacious double room with a beautiful city view.",
      price: 75,
      image: [
        "https://cdn.pixabay.com/photo/2020/10/18/09/16/bedroom-5664221_640.jpg",
      ],
      ratings: [{ value: 3, userId: "65343222b67e9681f937f517" }],
      averageRating: 3,
    },
    {
      _id: "66d4cc94d6e709facfb5b3e7",
      roomNumber: "A3",
      bedType: "family",
      description: "A family room perfect for a comfortable stay.",
      price: 100,
      image: [
        "https://cdn.pixabay.com/photo/2017/01/14/12/48/hotel-1979406_640.jpg",
      ],
      ratings: [
        { value: 5, userId: "65343222b67e9681f937f518" },
        { value: 4, userId: "65343222b67e9681f937f517" },
        { value: 5, userId: "65343222b67e9681f937f516" },
      ],
      averageRating: 4.67,
    },
    {
      _id: "66d4ccaed6e709facfb5b3eb",
      roomNumber: "A4",
      bedType: "king",
      description: "A luxurious king-sized room with premium facilities.",
      price: 150,
      image: [
        "https://cdn.pixabay.com/photo/2015/01/16/08/54/motel-601218_640.jpg",
      ],
      ratings: [{ value: 5, userId: "65343222b67e9681f937f515" }],
      averageRating: 5,
    },
    {
      _id: "66d4ccb9d6e709facfb5b3ef",
      roomNumber: "A5",
      bedType: "single",
      description: "An elegant single room with a cozy atmosphere.",
      price: 55,
      image: [
        "https://cdn.pixabay.com/photo/2017/04/28/22/16/room-2269594_640.jpg",
      ],
      ratings: [
        { value: 4, userId: "65343222b67e9681f937f514" },
        { value: 4, userId: "65343222b67e9681f937f513" },
      ],
      averageRating: 4,
    },
    {
      _id: "66d4cce9d6e709facfb5b3f3",
      roomNumber: "A6",
      bedType: "double",
      description: "A comfortable double room with modern facilities.",
      price: 80,
      image: [
        "https://cdn.pixabay.com/photo/2021/12/18/06/13/hotel-6878054_640.jpg",
      ],
      ratings: [
        { value: 3, userId: "65343222b67e9681f937f513" },
        { value: 4, userId: "65343222b67e9681f937f512" },
      ],
      averageRating: 3.5,
    },
    {
      _id: "66d4cceed6e709facfb5b3f7",
      roomNumber: "A7",
      bedType: "family",
      description: "A spacious family room with a beautiful garden view.",
      price: 110,
      image: [
        "https://cdn.pixabay.com/photo/2016/06/10/01/05/hotel-room-1447201_640.jpg",
      ],
      ratings: [
        { value: 4, userId: "65343222b67e9681f937f514" },
        { value: 5, userId: "65343222b67e9681f937f515" },
      ],
      averageRating: 4.5,
    },
  ]);

  await Reservation.create([
    {
      _id: "66df6735f68fa0d077febe71",
      userId: "65343222b67e9681f937f515",
      roomId: "66d4cc23d6e709facfb5b3df",
      arrival_date: new Date("2026-12-10T14:00:00.000Z"),
      departure_date: new Date("2026-12-13T11:00:00.000Z"),
      guest_number: 1,
      night: 3,
      price: 50,
      totalPrice: 150,
      status: "payment successful",
    },
    {
      _id: "66df6735f68fa0d077febe72",
      userId: "65343222b67e9681f937f516",
      roomId: "66d4ccaed6e709facfb5b3eb",
      arrival_date: new Date("2026-12-15T14:00:00.000Z"),
      departure_date: new Date("2026-12-18T11:00:00.000Z"),
      guest_number: 2,
      night: 3,
      price: 150,
      totalPrice: 450,
      status: "waiting",
    },
    {
      _id: "66df6735f68fa0d077febe73",
      userId: "65343222b67e9681f937f517",
      roomId: "66d4cc94d6e709facfb5b3e7",
      arrival_date: new Date("2026-12-20T14:00:00.000Z"),
      departure_date: new Date("2026-12-22T11:00:00.000Z"),
      guest_number: 3,
      night: 2,
      price: 100,
      totalPrice: 200,
      status: "not booked",
    },
  ]);

  await Payment.create([
    {
      _id: "66df6735f68fa0d077febe81",
      userId: "65343222b67e9681f937f515",
      amount: 15000,
      currency: "usd",
      paymentIntentId: "pi_test_398475983475983475",
      status: true,
    },
    {
      _id: "66df6735f68fa0d077febe82",
      userId: "65343222b67e9681f937f516",
      amount: 45000,
      currency: "usd",
      paymentIntentId: "pi_test_987654321098765432",
      status: false,
    },
  ]);

  await Message.create([
    {
      _id: "66df6735f68fa0d077febe66",
      content:
        "The room was spotless and had a fantastic view of the city skyline. Loved the modern decor and comfortable bed. Will definitely stay again!",
      userId: "65343222b67e9681f937f518",
      isRead: false,
    },
    {
      _id: "66df6735f68fa0d077febe67",
      content:
        "A bit smaller than expected, but the room was cozy and clean. The bathroom amenities were top-notch, and the staff was super friendly.",
      userId: "65343222b67e9681f937f517",
      isRead: false,
    },
    {
      _id: "66df6735f68fa0d077febe68",
      content:
        "I had a pleasant stay, though the room could use better soundproofing. Overall, the location was excellent and the service was quick.",
      userId: "65343222b67e9681f937f516",
      isRead: false,
    },
    {
      _id: "66df6735f68fa0d077febe69",
      content:
        "The room was spacious and well-equipped, but the air conditioning was too loud at night. Otherwise, everything was perfect.",
      userId: "65343222b67e9681f937f515",
      isRead: false,
    },
  ]);

  console.log("- Seed data inserted: users, rooms, reservations, payments, messages.");
};