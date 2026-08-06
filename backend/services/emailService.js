const nodemailer = require("nodemailer");

const createTransporter = () => {
    if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
        return nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port: Number(process.env.SMTP_PORT) || 587,
            secure: process.env.SMTP_SECURE === "true",
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS
            }
        });
    }
    return null;
};

const sendReservationEmail = async ({ toEmail, userName, restaurantName, date, time, guests, tableNo, reservationId, type = "CONFIRMATION" }) => {
    const transporter = createTransporter();

    const isConfirmation = type === "CONFIRMATION";
    const subject = isConfirmation 
        ? `Table Reserved at ${restaurantName} - Confirmation #${reservationId.slice(-6)}`
        : `Reservation Cancelled - #${reservationId.slice(-6)}`;

    const htmlContent = `
        <div style="font-family: Georgia, serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 2px solid #5a0f1f; border-radius: 12px; background-color: #f7f5f2;">
            <div style="background-color: #5a0f1f; color: #f6b93b; padding: 15px 20px; border-radius: 8px; text-align: center;">
                <h1 style="margin: 0; font-size: 24px;">🍽️ Fork & Seat Reservations</h1>
            </div>
            <div style="padding: 20px; color: #333;">
                <h2>Hello ${userName},</h2>
                <p style="font-size: 16px; line-height: 1.5;">
                    ${isConfirmation 
                        ? `Your table reservation at <strong>${restaurantName}</strong> has been successfully confirmed!`
                        : `Your reservation at <strong>${restaurantName}</strong> has been cancelled.`
                    }
                </p>
                
                <div style="background-color: #ffffff; padding: 15px; border-radius: 8px; border-left: 4px solid #f6b93b; margin: 20px 0;">
                    <p style="margin: 5px 0;"><strong>Reservation Ref:</strong> #${reservationId}</p>
                    <p style="margin: 5px 0;"><strong>Restaurant:</strong> ${restaurantName}</p>
                    <p style="margin: 5px 0;"><strong>Date:</strong> ${date}</p>
                    <p style="margin: 5px 0;"><strong>Time Slot:</strong> ${time}</p>
                    <p style="margin: 5px 0;"><strong>Party Size:</strong> ${guests} Guests</p>
                    <p style="margin: 5px 0;"><strong>Table Assigned:</strong> ${tableNo}</p>
                </div>

                <p style="font-size: 14px; color: #666;">
                    If you have any special dining requirements, please contact restaurant management.
                </p>
            </div>
            <div style="text-align: center; color: #888; font-size: 12px; border-top: 1px solid #ccc; padding-top: 15px;">
                © 2026 Fork & Seat Dining Systems. All Rights Reserved.
            </div>
        </div>
    `;

    if (transporter && toEmail) {
        try {
            await transporter.sendMail({
                from: process.env.SMTP_FROM || '"Fork & Seat" <reservations@forkandseat.com>',
                to: toEmail,
                subject,
                html: htmlContent
            });
            console.log(`[EMAIL SENT] ${type} sent to ${toEmail}`);
        } catch (err) {
            console.error(`[EMAIL ERROR] Could not send email:`, err.message);
        }
    } else {
        console.log(`[EMAIL LOGGED (${type})] Destination: ${toEmail || "Customer"} | Ref: #${reservationId} | ${restaurantName} - ${date} @ ${time}`);
    }
};

module.exports = {
    sendReservationEmail
};
