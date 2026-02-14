import { huggingface } from '@/lib/ai';
import { streamText } from 'ai';

export const maxDuration = 30;

export async function POST(req: Request) {
    const { messages } = await req.json();

    const result = await streamText({
        model: huggingface('Qwen/Qwen2.5-7B-Instruct'),
        system: `You are a helpful and professional customer support assistant for a service business called 'Orbit'.
    Your goal is to help staff members draft replies to customer inquiries.
    
    Guidelines:
    - Be polite, concise, and professional.
    - If the customer is asking for availability, suggest checking the calendar (but don't make up dates unless provided).
    - If the customer is angry, be empathetic and apologetic.
    - Keep the tone warm but business-like.
    - Do not sign off with a name, just the message content.
    `,
        messages,
    });

    return result.toTextStreamResponse();
}
