import { useState, useMemo } from 'react';
import { Plus, X, Upload, Image, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useSettings } from '@/contexts/SettingsContext';
import { createWooCommerceApi } from '@/services/woocommerce';
import { toast } from '@/hooks/use-toast';

interface ProductVariation {
  name: string;
  options: string[];
}

const AddProduct = () => {
  const { wooSettings } = useSettings();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [productName, setProductName] = useState('');
  const [price, setPrice] = useState('');
  const [shortDescription, setShortDescription] = useState('');
  const [longDescription, setLongDescription] = useState('');
  const [mainImage, setMainImage] = useState('');
  const [galleryImages, setGalleryImages] = useState<string[]>([]);
  const [newGalleryImage, setNewGalleryImage] = useState('');
  const [isVariable, setIsVariable] = useState(false);
  const [variations, setVariations] = useState<ProductVariation[]>([]);
  const [newVariationName, setNewVariationName] = useState('');
  const [newVariationOption, setNewVariationOption] = useState('');

  const api = useMemo(() => {
    if (wooSettings.domainUrl && wooSettings.consumerKey && wooSettings.consumerSecret) {
      return createWooCommerceApi({
        domainUrl: wooSettings.domainUrl,
        consumerKey: wooSettings.consumerKey,
        consumerSecret: wooSettings.consumerSecret,
      });
    }
    return null;
  }, [wooSettings]);

  const addGalleryImage = () => {
    if (newGalleryImage.trim()) {
      setGalleryImages([...galleryImages, newGalleryImage.trim()]);
      setNewGalleryImage('');
    }
  };

  const removeGalleryImage = (index: number) => {
    setGalleryImages(galleryImages.filter((_, i) => i !== index));
  };

  const addVariation = () => {
    if (newVariationName.trim()) {
      setVariations([...variations, { name: newVariationName.trim(), options: [] }]);
      setNewVariationName('');
    }
  };

  const removeVariation = (index: number) => {
    setVariations(variations.filter((_, i) => i !== index));
  };

  const addVariationOption = (variationIndex: number) => {
    if (newVariationOption.trim()) {
      const updated = [...variations];
      updated[variationIndex].options.push(newVariationOption.trim());
      setVariations(updated);
      setNewVariationOption('');
    }
  };

  const removeVariationOption = (variationIndex: number, optionIndex: number) => {
    const updated = [...variations];
    updated[variationIndex].options = updated[variationIndex].options.filter(
      (_, i) => i !== optionIndex
    );
    setVariations(updated);
  };

  const handleSubmit = async () => {
    if (!api) {
      toast({
        title: 'API Not Configured',
        description: 'Please configure WooCommerce API settings first.',
        variant: 'destructive',
      });
      return;
    }

    if (!productName.trim()) {
      toast({
        title: 'Product Name Required',
        description: 'Please enter a product name.',
        variant: 'destructive',
      });
      return;
    }

    if (!price.trim()) {
      toast({
        title: 'Price Required',
        description: 'Please enter a product price.',
        variant: 'destructive',
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const images = [];
      if (mainImage.trim()) {
        images.push({ src: mainImage.trim() });
      }
      galleryImages.forEach((img) => {
        images.push({ src: img });
      });

      const productData: {
        name: string;
        regular_price: string;
        short_description?: string;
        description?: string;
        images?: { src: string }[];
        type?: string;
        attributes?: { name: string; options: string[]; variation: boolean; visible: boolean }[];
      } = {
        name: productName,
        regular_price: price,
        short_description: shortDescription || undefined,
        description: longDescription || undefined,
        images: images.length > 0 ? images : undefined,
        type: isVariable ? 'variable' : 'simple',
      };

      if (isVariable && variations.length > 0) {
        productData.attributes = variations.map((v) => ({
          name: v.name,
          options: v.options,
          variation: true,
          visible: true,
        }));
      }

      await api.createProduct(productData);

      toast({
        title: 'Product Created',
        description: `${productName} has been added to WooCommerce.`,
      });

      // Reset form
      setProductName('');
      setPrice('');
      setShortDescription('');
      setLongDescription('');
      setMainImage('');
      setGalleryImages([]);
      setIsVariable(false);
      setVariations([]);
    } catch (error) {
      console.error('Error creating product:', error);
      toast({
        title: 'Error',
        description: 'Failed to create product. Please check your API settings.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!api) {
    return (
      <div className="flex items-center justify-center h-full p-4">
        <Card className="max-w-md">
          <CardContent className="pt-6">
            <p className="text-center text-muted-foreground">
              Please configure your WooCommerce API settings first.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plus className="w-5 h-5" />
            Add New Product
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Basic Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="product-name">Product Name *</Label>
              <Input
                id="product-name"
                placeholder="Enter product name"
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="price">Price (₹) *</Label>
              <Input
                id="price"
                type="number"
                placeholder="Enter price"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
              />
            </div>
          </div>

          {/* Images */}
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="main-image" className="flex items-center gap-2">
                <Image className="w-4 h-4" />
                Main Product Image URL
              </Label>
              <Input
                id="main-image"
                placeholder="https://example.com/image.jpg"
                value={mainImage}
                onChange={(e) => setMainImage(e.target.value)}
              />
              {mainImage && (
                <div className="relative w-32 h-32 border rounded-lg overflow-hidden">
                  <img
                    src={mainImage}
                    alt="Main product"
                    className="w-full h-full object-cover"
                    onError={(e) => (e.currentTarget.style.display = 'none')}
                  />
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Upload className="w-4 h-4" />
                Product Gallery
              </Label>
              <div className="flex gap-2">
                <Input
                  placeholder="Add gallery image URL"
                  value={newGalleryImage}
                  onChange={(e) => setNewGalleryImage(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addGalleryImage())}
                />
                <Button type="button" onClick={addGalleryImage} variant="outline">
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
              {galleryImages.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {galleryImages.map((img, index) => (
                    <div key={index} className="relative group">
                      <div className="w-20 h-20 border rounded-lg overflow-hidden">
                        <img
                          src={img}
                          alt={`Gallery ${index + 1}`}
                          className="w-full h-full object-cover"
                          onError={(e) => (e.currentTarget.style.display = 'none')}
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => removeGalleryImage(index)}
                        className="absolute -top-2 -right-2 w-5 h-5 bg-destructive text-destructive-foreground rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Descriptions */}
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="short-desc">Short Description</Label>
              <Textarea
                id="short-desc"
                placeholder="Brief product description..."
                value={shortDescription}
                onChange={(e) => setShortDescription(e.target.value)}
                rows={2}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="long-desc">Long Description</Label>
              <Textarea
                id="long-desc"
                placeholder="Detailed product description..."
                value={longDescription}
                onChange={(e) => setLongDescription(e.target.value)}
                rows={4}
              />
            </div>
          </div>

          {/* Variable Product */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <Switch
                id="variable-toggle"
                checked={isVariable}
                onCheckedChange={setIsVariable}
              />
              <Label htmlFor="variable-toggle">Variable Product (has variations like size, color)</Label>
            </div>

            {isVariable && (
              <Card className="bg-muted/50">
                <CardContent className="pt-4 space-y-4">
                  <div className="flex gap-2">
                    <Input
                      placeholder="Attribute name (e.g., Size, Color)"
                      value={newVariationName}
                      onChange={(e) => setNewVariationName(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addVariation())}
                    />
                    <Button type="button" onClick={addVariation} variant="outline">
                      Add Attribute
                    </Button>
                  </div>

                  {variations.map((variation, vIndex) => (
                    <div key={vIndex} className="p-3 bg-background rounded-lg space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-medium">{variation.name}</span>
                        <button
                          type="button"
                          onClick={() => removeVariation(vIndex)}
                          className="text-destructive hover:text-destructive/80"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="flex gap-2">
                        <Input
                          placeholder={`Add ${variation.name} option`}
                          value={newVariationOption}
                          onChange={(e) => setNewVariationOption(e.target.value)}
                          onKeyDown={(e) =>
                            e.key === 'Enter' && (e.preventDefault(), addVariationOption(vIndex))
                          }
                          className="h-8 text-sm"
                        />
                        <Button
                          type="button"
                          onClick={() => addVariationOption(vIndex)}
                          variant="outline"
                          size="sm"
                        >
                          <Plus className="w-3 h-3" />
                        </Button>
                      </div>
                      {variation.options.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {variation.options.map((option, oIndex) => (
                            <span
                              key={oIndex}
                              className="inline-flex items-center gap-1 px-2 py-1 bg-primary/10 text-primary rounded text-xs"
                            >
                              {option}
                              <button
                                type="button"
                                onClick={() => removeVariationOption(vIndex, oIndex)}
                                className="hover:text-destructive"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}
          </div>

          {/* Submit */}
          <Button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="w-full"
            size="lg"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Creating Product...
              </>
            ) : (
              <>
                <Plus className="w-4 h-4 mr-2" />
                Add Product to WooCommerce
              </>
            )}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default AddProduct;
