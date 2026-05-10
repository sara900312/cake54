import React, { useState } from 'react';
import { X, ZoomIn, ZoomOut, Download } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';

const ImagePreviewModal = ({ isOpen, imageUrl, imageTitle, onClose }) => {
  const [scale, setScale] = useState(1);

  if (!isOpen || !imageUrl) return null;

  const handleZoomIn = () => setScale(prev => Math.min(prev + 0.2, 3));
  const handleZoomOut = () => setScale(prev => Math.max(prev - 0.2, 1));
  const handleDownload = async () => {
    try {
      const response = await fetch(imageUrl);
      const blob = await response.blob();
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `${imageTitle || 'image'}.jpg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(link.href);
    } catch (error) {
      console.error('Error downloading image:', error);
      // Fallback: try direct download
      const link = document.createElement('a');
      link.href = imageUrl;
      link.download = `${imageTitle || 'image'}.jpg`;
      link.target = '_blank';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-[9999] p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="bg-white rounded-lg shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-gradient-to-r from-pink-50 to-rose-50">
          <h3 className="text-lg font-bold text-[#5A3E55]">
            {imageTitle || 'معاينة الصورة'}
          </h3>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-200 rounded-lg transition-colors"
          >
            <X className="h-6 w-6 text-gray-600" />
          </button>
        </div>

        {/* Image Container */}
        <div className="flex-1 overflow-hidden bg-gray-100 flex items-center justify-center">
          <div
            className="flex items-center justify-center"
            style={{
              transform: `scale(${scale})`,
              transition: 'transform 0.2s ease-in-out',
              cursor: scale > 1 ? 'grab' : 'default',
            }}
          >
            <img
              src={imageUrl}
              alt={imageTitle}
              className="max-w-full max-h-[70vh] object-contain"
            />
          </div>
        </div>

        {/* Footer with Controls */}
        <div className="flex items-center justify-between p-4 border-t border-gray-200 bg-gray-50">
          <div className="flex gap-2">
            <Button
              onClick={handleZoomOut}
              disabled={scale <= 1}
              variant="outline"
              size="sm"
              className="flex items-center gap-2"
              title="تصغير"
            >
              <ZoomOut className="h-4 w-4" />
            </Button>
            <div className="flex items-center gap-2 px-3 py-1 bg-white border border-gray-200 rounded">
              <span className="text-sm font-medium text-gray-700">
                {Math.round(scale * 100)}%
              </span>
            </div>
            <Button
              onClick={handleZoomIn}
              disabled={scale >= 3}
              variant="outline"
              size="sm"
              className="flex items-center gap-2"
              title="تكبير"
            >
              <ZoomIn className="h-4 w-4" />
            </Button>
          </div>

          <Button
            onClick={handleDownload}
            variant="outline"
            size="sm"
            className="flex items-center gap-2"
            title="تحميل الصورة"
          >
            <Download className="h-4 w-4" />
            تحميل
          </Button>
        </div>
      </motion.div>
    </div>
  );
};

export default ImagePreviewModal;
