import { useState } from 'react';
import { useCart } from '@/contexts/CartContext';
import { useSettings } from '@/contexts/SettingsContext';
import { createWooCommerceApi } from '@/services/woocommerce';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import { ShoppingCart, Plus, Minus, Trash2, Package, Loader2, User, Edit2 } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import ReceiptSlip from './ReceiptSlip';

const GST_RATE = 18; // 18% GST

const Cart = () => {
  const { items, updateQuantity, updateCustomPrice, removeFromCart, clearCart, getSubtotal } = useCart();
  const { wooSettings, isConfigured } = useSettings();
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [includeGst, setIncludeGst] = useState(true);
  const [editingPriceId, setEditingPriceId] = useState<number | null>(null);
  
  // Receipt state
  const [showReceipt, setShowReceipt] = useState(false);
  const [receiptData, setReceiptData] = useState<{
    orderId: number;
    customerName: string;
    items: { name: string; quantity: number; price: number; total: number }[];
    subtotal: number;
    gstAmount: number;
    total: number;
    date: Date;
  } | null>(null);

  const subtotal = getSubtotal();
  const gstAmount = includeGst ? (subtotal * GST_RATE) / 100 : 0;
  const total = subtotal + gstAmount;

  const getEffectivePrice = (item: typeof items[0]) => {
    return item.customPrice !== undefined ? item.customPrice : item.price;
  };

  const handleCheckout = async () => {
    if (!isConfigured) {
      toast({
        title: 'Error',
        description: 'Please configure WooCommerce settings first.',
        variant: 'destructive',
      });
      return;
    }

    if (items.length === 0) {
      toast({
        title: 'Cart Empty',
        description: 'Please add items to the cart before checkout.',
        variant: 'destructive',
      });
      return;
    }

    setIsCheckingOut(true);

    try {
      const api = createWooCommerceApi(wooSettings);
      
      // Create order
      const lineItems = items.map((item) => ({
        product_id: item.id,
        quantity: item.quantity,
      }));

      const order = await api.createOrder(lineItems, customerName);

      // Update stock for each product
      for (const item of items) {
        if (item.stock_quantity !== undefined) {
          const newStock = Math.max(0, item.stock_quantity - item.quantity);
          await api.updateProductStock(item.id, newStock);
        }
      }

      // Prepare receipt data with effective prices
      setReceiptData({
        orderId: order.id,
        customerName: customerName || 'Walk-in Customer',
        items: items.map((item) => {
          const effectivePrice = getEffectivePrice(item);
          return {
            name: item.name,
            quantity: item.quantity,
            price: effectivePrice,
            total: effectivePrice * item.quantity,
          };
        }),
        subtotal,
        gstAmount,
        total,
        date: new Date(),
      });

      clearCart();
      setCustomerName('');
      setShowReceipt(true);
    } catch (error) {
      toast({
        title: 'Checkout Failed',
        description: 'Failed to create order. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsCheckingOut(false);
    }
  };

  return (
    <>
      <div className="w-96 h-full bg-card border-l border-border flex flex-col cart-shadow">
        {/* Header */}
        <div className="p-4 bg-primary text-primary-foreground">
          <div className="flex items-center gap-3">
            <ShoppingCart className="w-5 h-5" />
            <h2 className="font-bold text-lg">Current Order</h2>
            <span className="ml-auto bg-primary-foreground/20 px-2 py-1 rounded text-sm font-medium">
              {items.length} items
            </span>
          </div>
        </div>

        {/* Customer Name Input */}
        <div className="p-4 border-b border-border bg-muted/20">
          <div className="flex items-center gap-2 mb-2">
            <User className="w-4 h-4 text-muted-foreground" />
            <Label htmlFor="customerName" className="text-sm font-medium">Customer Name</Label>
          </div>
          <Input
            id="customerName"
            placeholder="Enter customer name..."
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            className="h-9"
          />
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-auto p-4 space-y-3">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <Package className="w-16 h-16 text-muted-foreground/30 mb-4" />
              <p className="text-muted-foreground">Cart is empty</p>
              <p className="text-sm text-muted-foreground/60">Add products to get started</p>
            </div>
          ) : (
            items.map((item, index) => {
              const effectivePrice = getEffectivePrice(item);
              const hasCustomPrice = item.customPrice !== undefined && item.customPrice !== item.price;
              
              return (
                <Card
                  key={item.id}
                  className={cn(
                    'p-3 animate-slide-in-right',
                  )}
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <div className="flex gap-3">
                    {/* Product Image */}
                    <div className="w-16 h-16 rounded-lg bg-muted overflow-hidden shrink-0">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Package className="w-6 h-6 text-muted-foreground/50" />
                        </div>
                      )}
                    </div>

                    {/* Product Info */}
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-sm line-clamp-1">{item.name}</h4>
                      
                      {/* Price Section */}
                      <div className="flex items-center gap-2 mt-1">
                        {editingPriceId === item.id ? (
                          <Input
                            type="number"
                            value={effectivePrice}
                            onChange={(e) => updateCustomPrice(item.id, parseFloat(e.target.value) || 0)}
                            onBlur={() => setEditingPriceId(null)}
                            onKeyDown={(e) => e.key === 'Enter' && setEditingPriceId(null)}
                            className="h-7 w-20 text-sm"
                            autoFocus
                          />
                        ) : (
                          <>
                            <span className={cn("font-bold", hasCustomPrice ? "text-green-600" : "text-primary")}>
                              ₹{effectivePrice.toFixed(2)}
                            </span>
                            {hasCustomPrice && (
                              <span className="text-xs text-muted-foreground line-through">₹{item.price.toFixed(2)}</span>
                            )}
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6"
                              onClick={() => setEditingPriceId(item.id)}
                              title="Edit price for walk-in customer"
                            >
                              <Edit2 className="w-3 h-3" />
                            </Button>
                          </>
                        )}
                      </div>
                      
                      {/* Quantity Controls */}
                      <div className="flex items-center gap-2 mt-2">
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-7 w-7"
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        >
                          <Minus className="w-3 h-3" />
                        </Button>
                        <span className="w-8 text-center font-medium">{item.quantity}</span>
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-7 w-7"
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        >
                          <Plus className="w-3 h-3" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 ml-auto text-destructive hover:text-destructive"
                          onClick={() => removeFromCart(item.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })
          )}
        </div>

        {/* Totals */}
        <div className="p-4 border-t border-border bg-muted/30">
          {/* GST Toggle */}
          <div className="flex items-center justify-between mb-4">
            <Label htmlFor="gst-toggle" className="text-sm font-medium">Include GST ({GST_RATE}%)</Label>
            <Switch
              id="gst-toggle"
              checked={includeGst}
              onCheckedChange={setIncludeGst}
            />
          </div>

          <div className="space-y-2 mb-4">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Subtotal</span>
              <span className="font-medium">₹{subtotal.toFixed(2)}</span>
            </div>
            {includeGst && (
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">GST ({GST_RATE}%)</span>
                <span className="font-medium">₹{gstAmount.toFixed(2)}</span>
              </div>
            )}
            <Separator />
            <div className="flex justify-between text-lg font-bold">
              <span>Total</span>
              <span className="text-primary">₹{total.toFixed(2)}</span>
            </div>
          </div>

          <Button
            className="w-full h-12 text-base font-semibold"
            onClick={handleCheckout}
            disabled={isCheckingOut || items.length === 0}
          >
            {isCheckingOut ? (
              <span className="flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                Processing...
              </span>
            ) : (
              'Checkout'
            )}
          </Button>

          {items.length > 0 && (
            <Button
              variant="ghost"
              className="w-full mt-2 text-muted-foreground"
              onClick={clearCart}
            >
              Clear Cart
            </Button>
          )}
        </div>
      </div>

      {/* Receipt Slip */}
      {receiptData && (
        <ReceiptSlip
          open={showReceipt}
          onOpenChange={setShowReceipt}
          orderId={receiptData.orderId}
          customerName={receiptData.customerName}
          items={receiptData.items}
          subtotal={receiptData.subtotal}
          gstAmount={receiptData.gstAmount}
          gstRate={GST_RATE}
          total={receiptData.total}
          includeGst={includeGst}
          date={receiptData.date}
        />
      )}
    </>
  );
};

export default Cart;
