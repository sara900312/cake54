import React, { useState, useRef } from 'react';
import { Upload, X, CheckCircle, AlertCircle, Image, Loader } from 'lucide-react';
import { toast } from '@/components/ui/use-toast';
import { validatePaymentProof } from '@/lib/validatePaymentProof';

/**
 * Payment Proof Uploader Component
 * Single-file image uploader with AI validation for payment proofs
 * - Accepts receipts and text/number-based proofs
 * - Rejects images with humans, body parts, faces
 */
const PaymentProofUploader = ({
  value,
  onChange,
  accept = 'image/png,image/jpeg,image/webp'
}) => {
  const [preview, setPreview] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [isValidating, setIsValidating] = useState(false);
  const [validationError, setValidationError] = useState(null);
  const fileInputRef = useRef();

  const handleFileSelect = async (file) => {
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast({
        title: 'خطأ',
        description: 'يرجى اختيار صورة فقط',
        variant: 'destructive',
      });
      return;
    }

    // Validate file size (max 10MB)
    const maxSize = 10 * 1024 * 1024;
    if (file.size > maxSize) {
      toast({
        title: 'خطأ',
        description: 'حجم الملف يجب أن يكون أقل من 10 MB',
        variant: 'destructive',
      });
      return;
    }

    // Create preview
    const reader = new FileReader();
    reader.onload = (e) => {
      setPreview(e.target.result);
    };
    reader.readAsDataURL(file);

    // Validate payment proof content
    setIsValidating(true);
    setValidationError(null);

    try {
      const validation = await validatePaymentProof(file);

      if (!validation.isValid) {
        setValidationError(validation.message);
        setPreview(null);
        toast({
          title: 'صورة غير صحيحة',
          description: validation.message,
          variant: 'destructive',
        });
        onChange(null);
      } else {
        // Valid proof - call parent onChange with file
        onChange(file);
      }
    } catch (error) {
      console.error('Validation error:', error);
      // Proceed anyway on error
      onChange(file);
    } finally {
      setIsValidating(false);
    }
  };

  const handleDragEnter = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const files = e.dataTransfer.files;
    if (files && files[0]) {
      handleFileSelect(files[0]);
    }
  };

  const handleRemove = () => {
    setPreview(null);
    onChange(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="mb-6">
      <label className="block text-sm font-semibold text-[#1A1A1A] mb-3">
        📷 رفع وصل الدفع <span className="text-red-500">*</span>
        <span className="text-xs font-normal text-[#5A3E55] block mt-1">
          (يجب رفع صورة وصل الدفع لتتمكن من تأكيد الحجز)
        </span>
      </label>

      {isValidating ? (
        // Validating state
        <div className="border-2 border-blue-300 rounded-lg p-6 text-center bg-blue-50">
          <Loader className="h-8 w-8 text-blue-500 mx-auto mb-2 animate-spin" />
          <p className="text-sm font-semibold text-blue-700">
            جاري التحقق من الصورة...
          </p>
          <p className="text-xs text-blue-600 mt-2">
            يرجى الانتظار
          </p>
        </div>
      ) : preview && !validationError ? (
        // Preview state - valid
        <div className="relative rounded-lg overflow-hidden border-2 border-green-300 bg-green-50 p-3">
          <img
            src={preview}
            alt="payment proof preview"
            className="w-full h-40 object-contain rounded"
          />
          <div className="absolute top-2 right-2 flex gap-2">
            <div className="bg-green-500 text-white rounded-full p-1 flex items-center justify-center">
              <CheckCircle className="h-4 w-4" />
            </div>
          </div>
          <button
            onClick={handleRemove}
            className="absolute top-2 left-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors"
            title="حذف الصورة"
          >
            <X className="h-4 w-4" />
          </button>
          <p className="text-xs text-green-700 mt-2 text-center font-semibold">
            ✓ تم قبول الصورة بنجاح
          </p>
        </div>
      ) : (
        // Dropzone state
        <div
          className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-all ${
            dragActive
              ? 'border-pink-400 bg-pink-50'
              : 'border-pink-300 bg-pink-50/50 hover:border-pink-400'
          }`}
          onDragEnter={handleDragEnter}
          onDragLeave={handleDragLeave}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <Image className="h-8 w-8 text-pink-400 mx-auto mb-2" />
          <p className="text-sm font-semibold text-[#5A3E55] mb-1">
            اسحب الصورة هنا أو اضغط للاختيار
          </p>
          <p className="text-xs text-[#5A3E55]/70">
            PNG, JPG, WebP (أقل من 10 MB)
          </p>
          <p className="text-xs text-amber-600 mt-2 font-semibold">
            ⚠️ الصورة يجب أن تكون وصل دفع (نص وأرقام فقط، بدون صور بشرية)
          </p>
          <input
            ref={fileInputRef}
            type="file"
            accept={accept}
            onChange={(e) => handleFileSelect(e.target.files?.[0])}
            disabled={isValidating}
            className="hidden"
          />
        </div>
      )}
    </div>
  );
};

export default PaymentProofUploader;
