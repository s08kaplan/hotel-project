import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { z } from "zod";
import { loadStripe } from "@stripe/stripe-js";
import {
  CardElement,
  Elements,
  useElements,
  useStripe,
} from "@stripe/react-stripe-js";
import { paymentSchema } from "../lib/schemas";
import { apiRequest } from "../lib/api";
import { useCurrentUser } from "../hooks/useHotelQueries";

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || "");

const paymentSearchSchema = z.object({
  amount: z.coerce.number().optional(),
  roomNumber: z.string().optional(),
});

export const Route = createFileRoute("/payment")({
  validateSearch: paymentSearchSchema,
  component: PaymentPage,
});

function CheckoutForm({
  amount,
  roomNumber,
}: {
  amount: number;
  roomNumber?: string;
}) {
  const stripe = useStripe();
  const elements = useElements();
  const navigate = useNavigate();
  const { data: user } = useCurrentUser();

  const [fullName, setFullName] = useState(
    [user?.firstName, user?.lastName].filter(Boolean).join(" ") || user?.username || ""
  );
  const [email, setEmail] = useState(user?.email ?? "");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [succeeded, setSucceeded] = useState(false);

  useEffect(() => {
    if (!succeeded) return;
    const timer = window.setTimeout(() => {
      navigate({ to: "/profile" });
    }, 2000);
    return () => window.clearTimeout(timer);
  }, [succeeded, navigate]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg(null);

    const parsed = paymentSchema.safeParse({ fullName, email });
    if (!parsed.success) {
      setErrorMsg(parsed.error.issues[0]?.message ?? "Please check your details.");
      return;
    }

    if (!stripe || !elements || amount <= 0) {
      setErrorMsg("Payment processor is not ready or amount is invalid.");
      return;
    }

    const cardElement = elements.getElement(CardElement);
    if (!cardElement) return;

    setLoading(true);
    try {
      const { error, paymentMethod } = await stripe.createPaymentMethod({
        type: "card",
        card: cardElement,
        billing_details: {
          name: parsed.data.fullName,
          email: parsed.data.email,
        },
      });

      if (error) {
        setErrorMsg(error.message ?? "Card verification failed.");
        setLoading(false);
        return;
      }

      await apiRequest("/payments/create", {
        method: "POST",
        body: JSON.stringify({
          amount: Math.round(amount * 100),
          currency: "usd",
          paymentMethodId: paymentMethod?.id,
          roomNumber,
          status: true,
        }),
      });

      setSucceeded(true);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Payment processing failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      style={{
        maxWidth: "28rem",
        margin: "2rem auto",
        padding: "1.75rem",
        borderRadius: "var(--radius-md)",
        background: "var(--bg-elevated)",
        border: "1px solid var(--border)",
        display: "grid",
        gap: "1rem",
      }}
    >
      <h1 style={{ fontFamily: "var(--font-display)" }}>Complete Payment</h1>
      <p style={{ color: "var(--text-muted)" }}>
        Total due{roomNumber ? ` for Room ${roomNumber}` : ""}: <strong>${amount}</strong>
      </p>

      <div className="field">
        <label htmlFor="pay-name">Full Name</label>
        <input
          id="pay-name"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          required
        />
      </div>

      <div className="field">
        <label htmlFor="pay-email">Email</label>
        <input
          id="pay-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </div>

      <div
        style={{
          padding: "0.85rem",
          borderRadius: "var(--radius-sm)",
          border: "1px solid var(--border)",
          background: "#ffffff",
        }}
      >
        <CardElement options={{ hidePostalCode: true }} />
      </div>

      <button
        type="submit"
        className="btn btn-primary"
        disabled={loading || !stripe || amount <= 0}
      >
        {loading ? "Processing..." : `Pay $${amount}`}
      </button>

      {errorMsg && <p style={{ color: "#fca5a5" }}>{errorMsg}</p>}
      {succeeded && (
        <p style={{ color: "#86efac" }}>
          Payment successful! Redirecting to your profile...
        </p>
      )}
    </form>
  );
}

function PaymentPage() {
  const { amount = 0, roomNumber } = Route.useSearch();
  return (
    <Elements stripe={stripePromise}>
      <CheckoutForm amount={amount} roomNumber={roomNumber} />
    </Elements>
  );
}