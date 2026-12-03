import { Room, type RoomDocument } from "../models/room.model.js";

export const nightCalc = (
  arrival_date: string | Date,
  departure_date: string | Date
): number => {
  const arrival = new Date(arrival_date);
  const departure = new Date(departure_date);
  const difference = departure.getTime() - arrival.getTime();
  const millisecondsPerDay = 1000 * 60 * 60 * 24;
  return Math.floor(difference / millisecondsPerDay);
};

export const roomGuestNumber = async (number: number): Promise<RoomDocument[]> => {
  switch (true) {
    case number === 1:
      return Room.find({ bedType: "single" });
    case number === 2:
      return Room.find({ bedType: "double" });
    case number >= 3 && number < 6:
      return Room.find({ bedType: "family" });
    case number >= 6:
      return Room.find({ bedType: "king" });
    default:
      throw new Error("Enter a valid guest number");
  }
};