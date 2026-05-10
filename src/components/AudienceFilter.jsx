import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

const AudienceFilter = ({ selectedAudience, onAudienceChange }) => {
  const [localSelected, setLocalSelected] = useState(selectedAudience || 'all');

  const audiences = [];

  useEffect(() => {
    setLocalSelected(selectedAudience || 'all');
  }, [selectedAudience]);

  const handleSelect = (audienceId) => {
    setLocalSelected(audienceId);
    onAudienceChange(audienceId);
  };

  const getChipStyles = (audience, isSelected) => {
    const baseStyles = 'px-4 py-2 rounded-full border font-semibold cursor-pointer transition-all duration-300 ease-out';

    if (isSelected) {
      const colorMap = {
        gray: 'bg-gray-600 text-white border-gray-700',
        blue: 'bg-blue-600 text-white border-blue-700',
        amber: 'bg-amber-600 text-white border-amber-700',
        purple: 'bg-purple-600 text-white border-purple-700',
        yellow: 'bg-yellow-500 text-white border-yellow-600',
      };
      return `${baseStyles} ${colorMap[audience.color]}`;
    } else {
      return `${baseStyles} border-gray-300 bg-gray-50 text-gray-700 hover:border-[#FF2F92]/50 hover:bg-[#FF2F92]/5`;
    }
  };

  return (
    <div className="mb-6 p-4 bg-gradient-to-r from-[#FF2F92]/5 to-[#FFB6D9]/5 rounded-lg border border-[#FF2F92]/10">
      <h3 className="text-sm font-semibold text-[#5A3E55] mb-3">الفئة</h3>
      <div className="flex flex-wrap gap-2">
        {audiences.map((audience) => {
          const isSelected = localSelected === audience.id;
          return (
            <motion.button
              key={audience.id}
              onClick={() => handleSelect(audience.id)}
              className={getChipStyles(audience, isSelected)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.98 }}
            >
              <span className="mr-2">{audience.emoji}</span>
              {audience.label}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};

export default AudienceFilter;
