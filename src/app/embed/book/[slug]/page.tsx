'use client';
import BookingPage from '../../../book/service/[slug]/page';

export default function EmbedPage() {
    return (
        <div className="h-full w-full bg-transparent">
            {/* 
              We reuse the BookingPage logic. 
              In a real app, we might pass a prop `isEmbed={true}` to hide headers/footers 
              or adjust styles. For now, the booking page is simple enough.
            */}
            <BookingPage />
        </div>
    );
}
