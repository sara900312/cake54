import { useEffect, useState } from 'react';
import { useSupabase } from '@/contexts/SupabaseContext';

export const useCakeCategories = () => {
  const { supabase } = useSupabase();
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchCategories = async () => {
      if (!supabase) {
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);

        // Fetch categories and backgrounds in parallel
        const [categoriesRes, backgroundsRes] = await Promise.all([
          supabase
            .from('cake_categories')
            .select('*')
            .order('id', { ascending: true }),
          supabase
            .from('cake_backgrounds')
            .select('*')
            .eq('is_active', true)
            .order('id', { ascending: true })
        ]);

        if (categoriesRes.error) throw categoriesRes.error;
        if (backgroundsRes.error) throw backgroundsRes.error;

        // Explicit name mapping for special cases
        const nameMapping = {
          'Cheesecake': 'Cheese cake',
          'Cheese cake': 'Cheese cake',
          'Occasion Cake': 'Cake occasions',
          'Cake occasions': 'Cake occasions',
          'Cupcakes & Small Desserts': 'Cupcakes and small desserts',
          'Cupcakes and Small Desserts': 'Cupcakes and small desserts'
        };

        // Filter out "طلب خاص" category and show all items
        const filtered = (categoriesRes.data || [])
          .filter(category => category.name_ar !== 'طلب خاص')
          .map((category) => {
            const backgrounds = backgroundsRes.data || [];
            let backgroundImage = null;

            if (category.name_en && backgrounds.length > 0) {
              // Check if there's a mapping for this category
              const mappedName = nameMapping[category.name_en] || category.name_en;

              // Try exact match first with mapped name
              let exactMatch = backgrounds.find(bg => bg.name === mappedName);

              // If no exact match, try case-insensitive match
              if (!exactMatch) {
                exactMatch = backgrounds.find(
                  bg => bg.name?.toLowerCase() === mappedName.toLowerCase()
                );
              }

              // If still no match, try with original category name
              if (!exactMatch) {
                const categoryNameNormalized = category.name_en.trim();
                exactMatch = backgrounds.find(bg => bg.name === categoryNameNormalized);
              }

              // If still no match, try case-insensitive on original
              if (!exactMatch) {
                const categoryLower = category.name_en.toLowerCase();
                exactMatch = backgrounds.find(
                  bg => bg.name?.toLowerCase() === categoryLower
                );
              }

              if (exactMatch) {
                backgroundImage = exactMatch.image_url;
              }
            }

            return {
              ...category,
              background_image: backgroundImage || null
            };
          });

        setCategories(filtered);
      } catch (err) {
        console.error('Error fetching cake categories:', err);
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchCategories();
  }, [supabase]);

  return { categories, isLoading, error };
};
