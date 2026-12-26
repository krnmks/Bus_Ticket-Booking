import sgMail from "@sendgrid/mail";
import PDFDocument from "pdfkit";
import { PassThrough } from "stream";

sgMail.setApiKey(process.env.SENDGRID_API_KEY);

const generateInvoice = (booking) => {
  const doc = new PDFDocument();
  const stream = new PassThrough();
  doc.pipe(stream);

  doc.fontSize(20).text("Bus Ticket Invoice", { align: "center" });
  doc.moveDown();
  doc.fontSize(14).text(`Booking ID: ${booking.id}`);
  doc.text(`User ID: ${booking.userId}`);
  doc.text(`Trip ID: ${booking.tripId}`);
  doc.text(`Seats: ${booking.seats.join(", ")}`);
  doc.text(`Total Amount: $${booking.totalAmount}`);
  doc.text(`Status: ${booking.status}`);
  doc.end();

  return stream;
};

const streamToBuffer = async (stream) => {
  return new Promise((resolve, reject) => {
    const chunks = [];
    stream.on("data", (chunk) => chunks.push(chunk));
    stream.on("end", () => resolve(Buffer.concat(chunks)));
    stream.on("error", (err) => reject(err));
  });
};

export const sendBookingEmail = async (booking, recipientEmails) => {
  const pdfStream = generateInvoice(booking);
  const pdfBuffer = await streamToBuffer(pdfStream);

  const msg = {
    to: recipientEmails,
    from: process.env.FROM_EMAIL,
    subject: `Booking Confirmation - #${booking.id}`,
    text: `Dear Customer,

Your booking with ID ${booking.id} has been successfully confirmed.

Trip ID: ${booking.tripId}
Seats: ${booking.seats.join(", ")}
Total Amount: $${booking.totalAmount}
Status: ${booking.status}

A PDF invoice is attached for your reference.

Thank you for booking with us!`,
    html: `
      <div style="font-family: Arial, sans-serif; color: #333;">
        <h2 style="color: #2d6cdf;">Booking Confirmation</h2>
        <p>Dear Customer,</p>
        <p>Your booking has been <strong>successfully confirmed</strong>. Here are the details:</p>
        <ul>
          <li><strong>Booking ID:</strong> ${booking.id}</li>
          <li><strong>Trip ID:</strong> ${booking.tripId}</li>
          <li><strong>Seats:</strong> ${booking.seats.join(", ")}</li>
          <li><strong>Total Amount:</strong> $${booking.totalAmount}</li>
          <li><strong>Status:</strong> ${booking.status}</li>
        </ul>
        <p>A PDF invoice is attached for your records.</p>
        <p style="margin-top:20px;">Thank you for booking with us!<br/> <br /> Regards, <br/> The BookBus Team</p>
      </div>
    `,
    attachments: [
      {
        content: pdfBuffer.toString("base64"),
        filename: `invoice-${booking.id}.pdf`,
        type: "application/pdf",
        disposition: "attachment",
      },
    ],
  };

  await sgMail.send(msg);
};
