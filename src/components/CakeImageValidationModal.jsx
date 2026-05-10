import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, Loader2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { validateCakeImage } from '@/lib/validateCakeImage';

const CakeImageValidationModal = ({ 
  isOpen, 
  imageFile, 
  imagePreview,
  onConfirm, 
  onCancel,
  onValidate
}) => {
  const [validating, setValidating] = useState(false);
  const [validation, setValidation] = useState(null);

  if (!isOpen || !imageFile) return null;

  const handleValidate = async () => {
    setValidating(true);
    try {
      const result = await validateCakeImage(imageFile);
      setValidation(result);
      if (onValidate) {
        onValidate(result);
      }
    } catch (error) {
      console.error('Validation error:', error);
      setValidation({
        isValid: false,
        message: '❌ حدث خطأ في التحقق من الصورة',
        reason: 'error',
      });
    } finally {
      setValidating(false);
    }
  };

  const handleConfirm = () => {
    if (validation?.isValid) {
      onConfirm(imageFile);
    }
  };

  const handleCancel = () => {
    setValidation(null);
    onCancel();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-md w-full shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-gradient-to-r from-pink-50 to-rose-50">
          <h3 className="text-lg font-bold text-[#5A3E55]">
            التحقق من صورة الكيك
          </h3>
          <button
            onClick={handleCancel}
            className="p-1 hover:bg-gray-200 rounded-lg transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          {/* Image Preview */}
          <div className="relative">
            <img
              src={imagePreview}
              alt="صورة الكيك"
              className="w-full h-64 object-cover rounded-lg border border-gray-300"
            />
          </div>

          {/* Validation Status */}
          {!validation ? (
            <div className="space-y-4">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <AlertCircle className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
                  <div className="text-sm text-blue-800">
                    <p className="font-semibold mb-1">سيتم التحقق من:</p>
                    <ul className="list-disc list-inside space-y-1 text-xs">
                      <li>عدم وجود وجوه بشرية في الصورة</li>
                      <li>عدم وجود محتوى غير مناسب</li>
                    </ul>
                  </div>
                </div>
              </div>

              <Button
                onClick={handleValidate}
                disabled={validating}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white"
              >
                {validating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    جاري التحقق...
                  </>
                ) : (
                  'تحقق من الصورة'
                )}
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {validation.isValid ? (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                    <div className="text-sm text-green-800">
                      <p className="font-semibold">{validation.message}</p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="h-5 w-5 text-red-600 mt-0.5 flex-shrink-0" />
                    <div className="text-sm text-red-800">
                      <p className="font-semibold">{validation.message}</p>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex gap-2">
                <Button
                  onClick={handleCancel}
                  variant="outline"
                  className="flex-1"
                >
                  {validation.isValid ? 'إلغاء' : 'اختر صورة أخرى'}
                </Button>
                {validation.isValid && (
                  <Button
                    onClick={handleConfirm}
                    className="flex-1 bg-green-600 hover:bg-green-700 text-white"
                  >
                    تأكيد والمتابعة
                  </Button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CakeImageValidationModal;
