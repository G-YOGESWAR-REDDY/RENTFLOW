import Link from 'next/link';
import { MapPin, User, Star } from 'lucide-react';

interface ServiceCardProps {
  id: string;
  title: string;
  providerName: string;
  location: string;
  price: number;
  pricingType: 'hourly' | 'daily';
  imageUrl?: string;
}

export function ServiceCard({ id, title, providerName, location, price, pricingType, imageUrl }: ServiceCardProps) {
  const defaultImage = "https://images.unsplash.com/photo-1542362567-b07e54358753?q=80&w=500&auto=format&fit=crop";

  return (
    <Link href={`/services/${id}`} className="group bg-white border border-gray-100 rounded-2xl overflow-hidden hover:shadow-xl hover:border-orange-200 hover:-translate-y-1 transition-all duration-300 flex flex-col h-full">
      {/* Image */}
      <div className="aspect-[4/3] w-full overflow-hidden bg-gray-100 relative">
        <img
          src={imageUrl || defaultImage}
          alt={title}
          className="object-cover w-full h-full group-hover:scale-110 transition-transform duration-500"
        />
        {/* Price Badge */}
        <div className="absolute top-3 right-3 bg-primary text-white px-3 py-1 rounded-full text-sm font-bold shadow-lg">
          ₹{price} <span className="font-normal text-xs opacity-90">/ {pricingType}</span>
        </div>
        {/* Overlay gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      </div>

      {/* Content */}
      <div className="p-4 flex flex-col flex-grow">
        <h3 className="font-bold text-gray-900 text-base leading-snug mb-3 group-hover:text-primary transition-colors line-clamp-2">{title}</h3>
        <div className="flex flex-col gap-1.5 mt-auto">
          <p className="text-xs text-gray-500 flex items-center gap-1.5">
            <MapPin size={12} className="text-orange-400 flex-shrink-0" />
            <span className="truncate">{location}</span>
          </p>
          <p className="text-xs text-gray-500 flex items-center gap-1.5">
            <User size={12} className="text-orange-400 flex-shrink-0" />
            <span className="truncate">{providerName}</span>
          </p>
        </div>
      </div>
    </Link>
  );
}
