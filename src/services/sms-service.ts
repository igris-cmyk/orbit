
export class SmsService {
    static async send(to: string, message: string) {
        console.log(`\n[SMS SERVICE] Sending to: ${to}`);
        console.log(`Message: ${message}\n`);
        return true;
    }
}
