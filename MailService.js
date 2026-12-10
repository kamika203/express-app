import nodemailer from "nodemailer";

class MailService {
  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.MAIL_HOST,
      port: process.env.MAIL_PORT,
      secure: true,
      auth: {
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PASSWORD,
      },
      family: 4,
    });
  }

  async sendActivationLink(address, link) {
    console.log("→ sending email…", Date.now());
    this.transporter.sendMail({
      from: process.env.MAIL_USER,
      to: address,
      subject: "Активация учетной записи",
      text: "",
      html: `
        <div>
            <p>Для активации учетной записи перейдите по ссылке</p>
            <a href=${link}>${link}</a>
        </div>`,
    });
    console.log("← email sent", Date.now());
  }
}

export default new MailService();
