import { useState, useMemo, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Search,
  Plus,
  Minus,
  Trash2,
  Printer,
  FileText,
  History,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useSettings } from "@/contexts/SettingsContext";
import { createWooCommerceApi, WooProduct } from "@/services/woocommerce";
import { toast } from "@/hooks/use-toast";
import QuotationSlip from "@/components/pos/QuotationSlip";

interface QuotationItem {
  product: WooProduct;
  quantity: number;
  customPrice: number;
}

export interface QuotationData {
  id: string;
  customerName: string;
  items: QuotationItem[];
  subtotal: number;
  gstAmount: number;
  total: number;
  includeGst: boolean;
  date: string;
  quotationNumber: string;
}

const GST_RATE = 0.18;
const QUOTATION_STORAGE_KEY = "pos_quotations";

// Generate unique quotation number
const generateQuotationNumber = (): string => {
  const savedQuotations = JSON.parse(
    localStorage.getItem(QUOTATION_STORAGE_KEY) || "[]"
  );
  const lastNumber =
    savedQuotations.length > 0
      ? Math.max(
          ...savedQuotations.map(
            (q: QuotationData) =>
              parseInt(q.quotationNumber.replace("QT-", "")) || 0
          )
        )
      : 0;
  return `QT-${String(lastNumber + 1).padStart(6, "0")}`;
};

const Quotation = () => {
  const { wooSettings, logo } = useSettings();
  const [searchTerm, setSearchTerm] = useState("");
  const [quotationItems, setQuotationItems] = useState<QuotationItem[]>([]);
  const [customerName, setCustomerName] = useState("");
  const [includeGst, setIncludeGst] = useState(false);
  const [quotationData, setQuotationData] = useState<QuotationData | null>(
    null
  );
  const [page, setPage] = useState(1);
  const [savedQuotations, setSavedQuotations] = useState<QuotationData[]>([]);
  const [showHistory, setShowHistory] = useState(false);

  // Load saved quotations from localStorage
  useEffect(() => {
    const saved = localStorage.getItem(QUOTATION_STORAGE_KEY);
    if (saved) {
      setSavedQuotations(JSON.parse(saved));
    }
  }, []);

  const api = useMemo(() => {
    if (
      wooSettings.domainUrl &&
      wooSettings.consumerKey &&
      wooSettings.consumerSecret
    ) {
      return createWooCommerceApi({
        domainUrl: wooSettings.domainUrl,
        consumerKey: wooSettings.consumerKey,
        consumerSecret: wooSettings.consumerSecret,
      });
    }
    return null;
  }, [wooSettings]);

  const { data: productsData, isLoading } = useQuery({
    queryKey: ["quotation-products", page, searchTerm],
    queryFn: () =>
      api?.getProducts({ per_page: 20, page, search: searchTerm || undefined }),
    enabled: !!api,
  });

  const addToQuotation = (product: WooProduct) => {
    const existingItem = quotationItems.find(
      (item) => item.product.id === product.id
    );
    if (existingItem) {
      setQuotationItems(
        quotationItems.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      );
    } else {
      setQuotationItems([
        ...quotationItems,
        { product, quantity: 1, customPrice: parseFloat(product.price) || 0 },
      ]);
    }
  };

  const updateQuantity = (productId: number, delta: number) => {
    setQuotationItems(
      quotationItems
        .map((item) =>
          item.product.id === productId
            ? { ...item, quantity: Math.max(0, item.quantity + delta) }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const updateCustomPrice = (productId: number, price: number) => {
    setQuotationItems(
      quotationItems.map((item) =>
        item.product.id === productId ? { ...item, customPrice: price } : item
      )
    );
  };

  const removeItem = (productId: number) => {
    setQuotationItems(
      quotationItems.filter((item) => item.product.id !== productId)
    );
  };

  const subtotal = quotationItems.reduce(
    (sum, item) => sum + item.customPrice * item.quantity,
    0
  );
  const gstAmount = includeGst ? subtotal * GST_RATE : 0;
  const total = subtotal + gstAmount;

  const saveQuotation = (quotation: QuotationData) => {
    const updated = [quotation, ...savedQuotations];
    setSavedQuotations(updated);
    localStorage.setItem(QUOTATION_STORAGE_KEY, JSON.stringify(updated));
  };

  const generateQuotation = () => {
    if (!customerName.trim()) {
      toast({
        title: "Customer Name Required",
        description: "Please enter a customer name for the quotation.",
        variant: "destructive",
      });
      return;
    }

    if (quotationItems.length === 0) {
      toast({
        title: "No Items",
        description: "Please add items to the quotation.",
        variant: "destructive",
      });
      return;
    }

    const quotationNumber = generateQuotationNumber();
    const quotation: QuotationData = {
      id: Date.now().toString(),
      customerName,
      items: quotationItems,
      subtotal,
      gstAmount,
      total,
      includeGst,
      date: new Date().toLocaleDateString(),
      quotationNumber,
    };

    // Save quotation
    saveQuotation(quotation);
    setQuotationData(quotation);

    toast({
      title: "Quotation Saved",
      description: `Quotation ${quotation.quotationNumber} saved successfully.`,
    });
  };

  const clearQuotation = () => {
    setQuotationItems([]);
    setCustomerName("");
    setIncludeGst(false);
    setQuotationData(null);
  };

  const viewSavedQuotation = (quotation: QuotationData) => {
    setQuotationData(quotation);
    setShowHistory(false);
  };

  const deleteSavedQuotation = (id: string) => {
    const updated = savedQuotations.filter((q) => q.id !== id);
    setSavedQuotations(updated);
    localStorage.setItem(QUOTATION_STORAGE_KEY, JSON.stringify(updated));
    toast({
      title: "Quotation Deleted",
      description: "Quotation has been removed.",
    });
  };

  if (!api) {
    return (
      <div className="flex items-center justify-center h-full">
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
    <div className="flex h-full gap-4 p-4">
      {/* Product Selection */}
      <div className="flex-1 flex flex-col overflow-auto">
        <Card className="flex-1 flex flex-col">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Create Quotation
              </CardTitle>
              <Dialog open={showHistory} onOpenChange={setShowHistory}>
                <DialogTrigger asChild>
                  <Button variant="outline" size="sm">
                    <History className="w-4 h-4 mr-2" />
                    History ({savedQuotations.length})
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl max-h-[80vh]">
                  <DialogHeader>
                    <DialogTitle>Saved Quotations</DialogTitle>
                  </DialogHeader>
                  <ScrollArea className="h-[60vh]">
                    {savedQuotations.length === 0 ? (
                      <p className="text-center text-muted-foreground py-8">
                        No saved quotations
                      </p>
                    ) : (
                      <div className="space-y-3 pr-4">
                        {savedQuotations.map((q) => (
                          <Card key={q.id} className="p-4">
                            <div className="flex justify-between items-start">
                              <div>
                                <p className="font-bold text-primary">
                                  {q.quotationNumber}
                                </p>
                                <p className="font-medium">{q.customerName}</p>
                                <p className="text-sm text-muted-foreground">
                                  {q.date}
                                </p>
                                <p className="text-sm">
                                  {q.items.length} items • ₹{q.total.toFixed(2)}
                                </p>
                              </div>
                              <div className="flex gap-2">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => viewSavedQuotation(q)}
                                >
                                  View
                                </Button>
                                <Button
                                  size="sm"
                                  variant="destructive"
                                  onClick={() => deleteSavedQuotation(q.id)}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              </div>
                            </div>
                          </Card>
                        ))}
                      </div>
                    )}
                  </ScrollArea>
                </DialogContent>
              </Dialog>
            </div>
            <div className="relative mt-2">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search products..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setPage(1);
                }}
                className="pl-10"
              />
            </div>
          </CardHeader>
          <CardContent className="flex-1 overflow-auto">
            {isLoading ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                {[...Array(8)].map((_, i) => (
                  <div
                    key={i}
                    className="h-32 bg-muted animate-pulse rounded-lg"
                  />
                ))}
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                  {productsData?.data.map((product) => (
                    <button
                      key={product.id}
                      onClick={() => addToQuotation(product)}
                      className="p-3 bg-card border border-border rounded-lg hover:border-primary hover:shadow-md transition-all text-left"
                    >
                      {product.images[0] && (
                        <img
                          src={product.images[0].src}
                          alt={product.name}
                          className="w-full h-20 object-cover rounded mb-2"
                        />
                      )}
                      <p className="font-medium text-sm line-clamp-2">
                        {product.name}
                      </p>
                      <p className="text-primary font-bold text-sm">
                        ₹{product.price}
                      </p>
                    </button>
                  ))}
                </div>
                {productsData && productsData.totalPages > 1 && (
                  <div className="flex justify-center gap-2 mt-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={page === 1}
                    >
                      Previous
                    </Button>
                    <span className="flex items-center px-3 text-sm">
                      Page {page} of {productsData.totalPages}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPage((p) => p + 1)}
                      disabled={page >= productsData.totalPages}
                    >
                      Next
                    </Button>
                  </div>
                )}
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quotation Cart */}
      <div className="w-96 flex flex-col overflow-auto">
        <Card className="flex-1 flex flex-col">
          <CardHeader className="pb-3">
            <CardTitle>Quotation Details</CardTitle>
            <Input
              placeholder="Customer Name"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="mt-2"
            />
          </CardHeader>
          <CardContent className="flex-1 overflow-auto space-y-3">
            {quotationItems.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">
                Add products to create quotation
              </p>
            ) : (
              quotationItems.map((item) => (
                <div
                  key={item.product.id}
                  className="p-3 bg-muted/50 rounded-lg space-y-2"
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <p className="font-medium text-sm line-clamp-1">
                        {item.product.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Original: ₹{item.product.price}
                      </p>
                    </div>
                    <button
                      onClick={() => removeItem(item.product.id)}
                      className="text-destructive hover:text-destructive/80"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="flex items-center gap-2">
                    <Label className="text-xs">Custom Price:</Label>
                    <Input
                      type="number"
                      value={item.customPrice}
                      onChange={(e) =>
                        updateCustomPrice(
                          item.product.id,
                          parseFloat(e.target.value) || 0
                        )
                      }
                      className="h-8 w-24"
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => updateQuantity(item.product.id, -1)}
                        className="w-7 h-7 rounded bg-background border flex items-center justify-center hover:bg-muted"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-8 text-center font-medium">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.product.id, 1)}
                        className="w-7 h-7 rounded bg-background border flex items-center justify-center hover:bg-muted"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <p className="font-bold text-primary">
                      ₹{(item.customPrice * item.quantity).toFixed(2)}
                    </p>
                  </div>
                </div>
              ))
            )}
          </CardContent>
          <div className="p-4 border-t border-border space-y-3">
            <div className="flex items-center justify-between">
              <Label htmlFor="gst-toggle" className="text-sm">
                Include GST (18%)
              </Label>
              <Switch
                id="gst-toggle"
                checked={includeGst}
                onCheckedChange={setIncludeGst}
              />
            </div>
            <div className="space-y-1 text-sm">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>₹{subtotal.toFixed(2)}</span>
              </div>
              {includeGst && (
                <div className="flex justify-between text-muted-foreground">
                  <span>GST (18%)</span>
                  <span>₹{gstAmount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-lg pt-2 border-t">
                <span>Total</span>
                <span className="text-primary">₹{total.toFixed(2)}</span>
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={clearQuotation}
                className="flex-1"
              >
                Clear
              </Button>
              <Button
                onClick={generateQuotation}
                className="flex-1"
                disabled={quotationItems.length === 0}
              >
                <Printer className="w-4 h-4 mr-2" />
                Save & Print
              </Button>
            </div>
          </div>
        </Card>
      </div>

      {/* Quotation Slip */}
      {quotationData && (
        <QuotationSlip
          data={quotationData}
          onClose={() => setQuotationData(null)}
        />
      )}
    </div>
  );
};

export default Quotation;
