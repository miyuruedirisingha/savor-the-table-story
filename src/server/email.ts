
import { Resend } from "resend";

type ReservationEmailDetails = {
  name: string;
  email: string;
  date: string;
  time: string;
  guests: string;
};

type ReservationEmailStatus = "confirmed" | "cancelled" | "rejected";

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[character]!;
  });
}

export async function sendReservationStatusEmail(
  reservation: ReservationEmailDetails,
  status: ReservationEmailStatus,
): Promise<void> {
  const apiKey = process.env["RESEND_API_KEY"];

  if (!apiKey) {
    throw new Error("RESEND_API_KEY is missing");
  }

  const resend = new Resend(apiKey);

  const messages = {
    confirmed: {
      subject: "Your SAVOR reservation is confirmed!",
      heading: "Reservation Confirmed!",
      message: "Great news! Your reservation at SAVOR has been confirmed.",
    },
    cancelled: {
      subject: "Your SAVOR reservation has been cancelled",
      heading: "Reservation Cancelled",
      message: "Your reservation at SAVOR has been cancelled.",
    },
    rejected: {
      subject: "Update about your SAVOR reservation",
      heading: "Reservation Update",
      message: "Unfortunately, we are unable to accept your reservation.",
    },
  };

  const emailContent = messages[status];

  const { error } = await resend.emails.send({
    from: "SAVOR Restaurant <onboarding@resend.dev>",
    to: [reservation.email],
    subject: emailContent.subject,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 24px; color: #333;">
        <h1 style="color: #d97706;">${emailContent.heading}</h1>
        <p>Hello ${escapeHtml(reservation.name)},</p>
        <p>${emailContent.message}</p>

        <h3>Reservation Details</h3>
        <p><strong>Date:</strong> ${escapeHtml(reservation.date)}</p>
        <p><strong>Time:</strong> ${escapeHtml(reservation.time)}</p>
        <p><strong>Guests:</strong> ${escapeHtml(reservation.guests)}</p>

        <p>Thank you for choosing SAVOR Restaurant.</p>
        <p>Best regards,<br />SAVOR Restaurant Team</p>
      </div>
    `,
  });

  if (error) {
    console.error("Resend email error:", error);
    throw new Error("Could not send reservation email");
  }
}
