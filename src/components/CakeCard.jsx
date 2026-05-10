import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Image as ImageIcon, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatPrice } from '@/data/products';
import { generateSlug } from '@/lib/cakeService';

const CakeCard = ({ cake, index = 0 }) => {
  const navigate = useNavigate();
  const [imageError, setImageError] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);

  if (!cake) {
    return null;
  }

  const handleImageError = () => {
    setImageError(true);
    setImageLoaded(true);
  };

  const handleImageLoad = () => {
    setImageLoaded(true);
  };

  // If there's no image, mark as loaded to show content
  React.useEffect(() => {
    if (!cake.image) {
      setImageLoaded(true);
    }
  }, [cake.image]);

  const handleWhatsAppOrder = () => {
    const phoneNumber = '9647776845909'; // رقم WhatsApp
    const message = `مرحبا\nأريد طلب هذا الكيك:\n\n${cake.name_ar || cake.name_en}\n${cake.name_en || cake.name}`;
    const url = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  };

  return (
    <>
      <div className="relative inline-block w-full">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: 0.3,
          delay: index * 0.05,
        }}
        className="flex flex-col h-full bg-amber-50 rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-1"
      >
        {/* Image Container */}
        {cake.image && (
          <div className="relative w-full bg-gradient-to-br from-amber-100 to-amber-50 overflow-hidden" style={{ aspectRatio: "1 / 1" }}>

            {!imageError ? (
              <img
                src={cake.image}
                alt={cake.name_en || cake.name}
                onError={handleImageError}
                onLoad={handleImageLoad}
                className="w-full h-full object-contain p-4 transition-opacity duration-300 opacity-100"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-4">
                <div className="text-5xl mb-2">🍰</div>
                <p className="text-xs text-gray-600 text-center font-medium">{cake.name_en || cake.name}</p>
              </div>
            )}
          </div>
        )}

        {/* Placeholder when no image */}
        {!cake.image && (
          <div className="w-full bg-gradient-to-br from-amber-100 to-amber-50 overflow-hidden flex flex-col items-center justify-center p-4" style={{ aspectRatio: "1 / 1" }}>
            <div className="text-5xl mb-2">🍰</div>
            <p className="text-xs text-gray-600 text-center font-medium">{cake.name_en || cake.name}</p>
          </div>
        )}

        {/* Content Container */}
        <div className="flex flex-col flex-1 p-4">
            {/* Breadcrumb/Path - Cake Name */}
            <p className="text-xs text-amber-700/60 mb-1 font-medium">
              {cake.name_en || cake.name}
            </p>

            {/* Cake Name */}
            <h3 className="text-base font-bold text-amber-900 mb-2 line-clamp-2">
              {cake.name_en || cake.name}
            </h3>

            {/* Description */}
            {cake.description && (
              <p className="text-sm text-amber-700/70 mb-3 line-clamp-2">
                {cake.description}
              </p>
            )}

            {/* Price */}
            <div className="mb-4 mt-auto">
              <p className="text-lg font-bold text-amber-700">
                {formatPrice(cake.base_price || cake.price)}
              </p>
              {cake.max_quantity && (
                <p className="text-xs text-amber-700/60 mt-1">
                  حد أقصى: {cake.max_quantity} حصة
                </p>
              )}
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-2 gap-2">
              <Button
                onClick={() => {
                  const slug = generateSlug(cake.name_en || cake.name_ar || cake.name, cake.id);
                  navigate(`/cake/${slug}`);
                }}
                variant="outline"
                className="border-amber-700/30 text-amber-700 hover:bg-amber-700/10 hover:border-amber-700/60 font-bold rounded-lg flex items-center justify-center gap-1.5 py-2.5 transition-all"
              >
                <ImageIcon className="h-4 w-4" />
                <span className="hidden sm:inline">عرض</span>
              </Button>

              <Button
                onClick={handleWhatsAppOrder}
                className="w-full bg-green-500 hover:bg-green-600 !text-white font-bold rounded-lg flex items-center justify-center gap-1.5 py-2.5 transition-all"
              >
                <MessageCircle className="h-4 w-4" />
                <span className="hidden sm:inline">اطلب</span>
              </Button>
            </div>

        </div>
      </motion.div>
      </div>
    </>
  );
};

export default React.memo(CakeCard);
