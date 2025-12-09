import { useState, useEffect } from "react";
import { useSettings } from "@/contexts/SettingsContext";
import { useCart } from "@/contexts/CartContext";
import {
  createWooCommerceApi,
  WooProduct,
  WooCategory,
} from "@/services/woocommerce";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Search,
  Package,
  AlertCircle,
  Loader2,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

const ProductGrid = () => {
  const { wooSettings, isConfigured } = useSettings();
  const { addToCart } = useCart();
  const [products, setProducts] = useState<WooProduct[]>([]);
  const [categories, setCategories] = useState<WooCategory[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const perPage = 20;

  const fetchData = async (page: number = 1, search: string = "") => {
    if (!isConfigured) return;

    setIsLoading(true);
    setError(null);

    try {
      const api = createWooCommerceApi(wooSettings);
      const [productsResult, categoriesData] = await Promise.all([
        api.getProducts({
          category: selectedCategory || undefined,
          page,
          per_page: perPage,
          search: search || undefined,
        }),
        api.getCategories(),
      ]);
      setProducts(productsResult.data);
      setTotalPages(productsResult.totalPages);
      setCategories(categoriesData.filter((cat) => cat.count > 0));
    } catch (err) {
      setError("Failed to fetch products. Please check your API settings.");
      toast({
        title: "Error",
        description: "Failed to fetch products from WooCommerce.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    setCurrentPage(1);
    fetchData(1, searchTerm);
  }, [isConfigured, wooSettings, selectedCategory]);

  useEffect(() => {
    const debounce = setTimeout(() => {
      setCurrentPage(1);
      fetchData(1, searchTerm);
    }, 500);
    return () => clearTimeout(debounce);
  }, [searchTerm]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    fetchData(page, searchTerm);
  };

  const handleAddToCart = (product: WooProduct) => {
    const price =
      parseFloat(product.price) || parseFloat(product.regular_price) || 0;
    addToCart({
      id: product.id,
      name: product.name,
      price,
      quantity: 1,
      image: product.images[0]?.src,
      stock_quantity: product.stock_quantity ?? undefined,
    });
    toast({
      title: "Added to cart",
      description: `${product.name} added to cart.`,
    });
  };

  if (!isConfigured) {
    return (
      <div className="flex-1 flex items-center justify-center p-8">
        <Card className="p-8 text-center max-w-md pos-shadow">
          <AlertCircle className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-xl font-semibold mb-2">
            WooCommerce Not Configured
          </h3>
          <p className="text-muted-foreground mb-4">
            Please configure your WooCommerce API settings to start using the
            POS system.
          </p>
          <Button asChild>
            <a href="/settings">Go to Settings</a>
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col min-h-0">
      {/* Search and Categories */}
      <div className="p-4 space-y-4 border-b border-border bg-card">
        {/* Search */}
        <div className="flex items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search all products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Button
            variant="outline"
            size="icon"
            onClick={() => fetchData(currentPage, searchTerm)}
            disabled={isLoading}
          >
            <RefreshCw className={cn("w-4 h-4", isLoading && "animate-spin")} />
          </Button>
        </div>

        {/* Categories */}
        <div className="flex flex-wrap gap-2">
          <Button
            variant={selectedCategory === null ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedCategory(null)}
          >
            All
          </Button>
          {categories.map((category) => (
            <Button
              key={category.id}
              variant={selectedCategory === category.id ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedCategory(category.id)}
            >
              {category.name}
              <Badge variant="secondary" className="ml-2 text-xs">
                {category.count}
              </Badge>
            </Button>
          ))}
        </div>
      </div>

      {/* Products Grid */}
      <div className="flex-1 overflow-auto p-4">
        {isLoading ? (
          <div className="flex items-center justify-center h-full">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <AlertCircle className="w-12 h-12 text-destructive mb-4" />
            <p className="text-muted-foreground">{error}</p>
            <Button
              variant="outline"
              onClick={() => fetchData(currentPage, searchTerm)}
              className="mt-4"
            >
              Try Again
            </Button>
          </div>
        ) : products.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <Package className="w-12 h-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground">No products found</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {products.map((product, index) => (
                <Card
                  key={product.id}
                  className="overflow-hidden cursor-pointer hover:border-primary/50 transition-all duration-200 hover:pos-shadow animate-scale-in group"
                  style={{ animationDelay: `${index * 30}ms` }}
                  onClick={() => handleAddToCart(product)}
                >
                  <div className="aspect-square bg-muted relative overflow-hidden">
                    {product.images[0]?.src ? (
                      <img
                        src={product.images[0].src}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Package className="w-12 h-12 text-muted-foreground/50" />
                      </div>
                    )}
                    {product.stock_status === "outofstock" && (
                      <div className="absolute inset-0 bg-background/80 flex items-center justify-center">
                        <Badge variant="destructive">Out of Stock</Badge>
                      </div>
                    )}
                  </div>
                  <div className="p-3">
                    <h3 className="font-medium text-sm line-clamp-2 mb-1">
                      {product.name}
                    </h3>
                    <div className="flex items-center justify-between">
                      <span className="text-lg font-bold text-primary">
                        $
                        {parseFloat(
                          product.price || product.regular_price || "0"
                        ).toFixed(2)}
                      </span>
                      {product.stock_quantity !== null && (
                        <Badge variant="outline" className="text-xs">
                          {product.stock_quantity} left
                        </Badge>
                      )}
                    </div>
                  </div>
                </Card>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between mt-4 pt-4 border-t">
                <p className="text-sm text-muted-foreground">
                  Page {currentPage} of {totalPages}
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage <= 1 || isLoading}
                  >
                    <ChevronLeft className="w-4 h-4 mr-1" />
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage >= totalPages || isLoading}
                  >
                    Next
                    <ChevronRight className="w-4 h-4 ml-1" />
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default ProductGrid;
