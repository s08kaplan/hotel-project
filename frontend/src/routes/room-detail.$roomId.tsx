import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  useCreateReservationMutation,
  useCurrentUser,
  useRateRoomMutation,
  useReservationsQuery,
  useRoomQuery,
} from "../hooks/useHotelQueries";
import { toUserErrorMessage } from "../lib/errors";
import { ErrorModal } from "../components/ErrorModal";
import { RoomDetailCard } from "../components/rooms/RoomDetailCard";
import { RoomBookingBox } from "../components/rooms/RoomBookingBox";

export const Route = createFileRoute("/room-detail/$roomId")({
  component: RoomDetailPage,
});

function RoomDetailPage() {
  const { roomId } = Route.useParams();
  const navigate = useNavigate();

  const { data: user } = useCurrentUser();
  const { data: room, isLoading, isError } = useRoomQuery(roomId);
  const { data: allReservations = [] } = useReservationsQuery();
  const rateMutation = useRateRoomMutation();
  const createReservationMutation = useCreateReservationMutation();

  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (isLoading) {
    return <p style={{ paddingBlock: "2rem" }}>Loading room details...</p>;
  }

  if (isError || !room) {
    return (
      <p style={{ color: "#fca5a5", paddingBlock: "2rem" }}>Room not found.</p>
    );
  }

  const bookedRanges = allReservations
    .filter((r) => {
      const resRoomId = typeof r.roomId === "object" ? r.roomId._id : r.roomId;
      return resRoomId === roomId;
    })
    .map((r) => ({
      start: r.arrival_date,
      end: r.departure_date,
    }));

  const handleRating = async (value: number) => {
    if (!user) return;
    try {
      await rateMutation.mutateAsync({
        roomId: room._id,
        value,
        userId: user._id,
      });
    } catch (err) {
      setErrorMsg(toUserErrorMessage(err, "Could not submit rating."));
    }
  };

  const handleBooking = async ({
    arrivalDate,
    departureDate,
    nights,
    totalPrice,
  }: {
    arrivalDate: string;
    departureDate: string;
    nights: number;
    totalPrice: number;
  }) => {
    setErrorMsg(null);

    if (nights <= 0) {
      setErrorMsg("Departure date must be after arrival date.");
      return;
    }

    try {
      await createReservationMutation.mutateAsync({
        arrival_date: new Date(arrivalDate).toISOString(),
        departure_date: new Date(departureDate).toISOString(),
        roomNumber: String(room.roomNumber),
        price: totalPrice,
      });

      navigate({
        to: "/payment",
        search: {
          amount: totalPrice,
          roomNumber: String(room.roomNumber),
        },
      });
    } catch (err) {
      setErrorMsg(toUserErrorMessage(err, "Reservation failed."));
    }
  };

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(20rem, 1fr))",
        gap: "2rem",
        alignItems: "start",
      }}
    >
      <ErrorModal message={errorMsg} onClose={() => setErrorMsg(null)} />

      <RoomDetailCard
        room={room}
        canRate={Boolean(user)}
        bookedRanges={bookedRanges}
        onRate={handleRating}
      />

      <RoomBookingBox
        roomNumber={String(room.roomNumber)}
        pricePerNight={room.price}
        isAuthenticated={Boolean(user)}
        isSubmitting={createReservationMutation.isPending}
        onBook={handleBooking}
      />
    </div>
  );
}