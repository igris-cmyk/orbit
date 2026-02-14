
export class EmailService {
    static async send(to: string, subject: string, body: string) {
        console.log(`\n[EMAIL SERVICE] Sending to: ${to}`);
        console.log(`Subject: ${subject}`);
        console.log(`Body: ${body}\n`);
        return true;
    }
}
