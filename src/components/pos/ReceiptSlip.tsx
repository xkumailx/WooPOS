import { useRef } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Printer, Facebook, Instagram, Globe, MapPin } from "lucide-react";
import { useSettings } from "@/contexts/SettingsContext";

interface ReceiptItem {
  name: string;
  quantity: number;
  price: number;
  total: number;
}

interface ReceiptSlipProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  orderId: number;
  customerName: string;
  items: ReceiptItem[];
  subtotal: number;
  gstAmount: number;
  gstRate: number;
  total: number;
  includeGst: boolean;
  date: Date;
}

const ReceiptSlip = ({
  open,
  onOpenChange,
  orderId,
  customerName,
  items,
  subtotal,
  gstAmount,
  gstRate,
  total,
  includeGst,
  date,
}: ReceiptSlipProps) => {
  const receiptRef = useRef<HTMLDivElement>(null);
  const { logo, storeName, socialLinks, storeAddresses } = useSettings();

  const handlePrint = () => {
    const printContent = receiptRef.current;
    if (!printContent) return;

    const printWindow = window.open("", "_blank");
    if (!printWindow) return;

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Receipt #${orderId}</title>
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { 
              font-family: 'Segoe UI', system-ui, sans-serif; 
              padding: 20px; 
              max-width: 320px; 
              margin: 0 auto;
              background: #fff;
              color: #1a1a1a;
            }
            .receipt { text-align: center; }
            .header { 
              padding-bottom: 16px; 
              border-bottom: 2px solid #800000;
              margin-bottom: 16px;
            }
            .logo { max-width: 100px; height: auto; margin-bottom: 8px; }
            .store-name { 
              font-size: 22px; 
              font-weight: 700; 
              color: #800000;
              letter-spacing: 1px;
            }
            .website { font-size: 12px; color: #666; margin-top: 4px; }
            .order-info {
              background: #f8f8f8;
              padding: 12px;
              border-radius: 8px;
              margin-bottom: 16px;
            }
            .info-row { 
              display: flex; 
              justify-content: space-between; 
              font-size: 12px; 
              margin: 4px 0;
            }
            .info-label { color: #666; }
            .info-value { font-weight: 600; }
            .items-header {
              display: flex;
              justify-content: space-between;
              font-size: 11px;
              font-weight: 600;
              color: #666;
              text-transform: uppercase;
              padding: 8px 0;
              border-bottom: 1px solid #eee;
            }
            .item-row { 
              display: flex; 
              justify-content: space-between; 
              font-size: 13px; 
              padding: 10px 0;
              border-bottom: 1px dashed #eee;
            }
            .item-name { flex: 1; text-align: left; font-weight: 500; }
            .item-qty { width: 50px; text-align: center; color: #666; }
            .item-price { width: 70px; text-align: right; font-weight: 600; }
            .totals {
              margin-top: 16px;
              padding-top: 12px;
              border-top: 2px solid #eee;
            }
            .total-row { 
              display: flex; 
              justify-content: space-between; 
              margin: 8px 0; 
              font-size: 13px;
            }
            .grand-total { 
              font-size: 18px; 
              font-weight: 700;
              color: #800000;
              padding-top: 12px;
              margin-top: 8px;
              border-top: 2px solid #800000;
            }
            .footer {
              margin-top: 20px;
              padding-top: 16px;
              border-top: 1px solid #eee;
            }
            .social-links {
              display: flex;
              justify-content: center;
              gap: 16px;
              margin-bottom: 12px;
            }
            .social-item { 
              font-size: 11px; 
              color: #666;
              display: flex;
              align-items: center;
              gap: 4px;
            }
            .addresses {
              font-size: 10px;
              color: #888;
              line-height: 1.5;
              margin-top: 12px;
            }
            .address { margin-bottom: 8px; }
            .thank-you { 
              font-size: 16px; 
              font-weight: 600; 
              color: #800000;
              margin-top: 16px;
            }
            .sub-text { font-size: 11px; color: #888; margin-top: 4px; }
            @media print { 
              body { padding: 10px; } 
              .no-print { display: none; }
            }
          </style>
        </head>
        <body>
          ${printContent.innerHTML}
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  const formatDate = (d: Date) => {
    return d.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-center">Order Receipt</DialogTitle>
        </DialogHeader>

        <div
          ref={receiptRef}
          className="receipt bg-white text-foreground p-4 rounded-lg"
        >
          {/* Header */}
          <div className="header text-center pb-4 border-b-2 border-primary mb-4">
            {logo && (
              <img
                src={logo}
                alt="Store Logo"
                className="logo mx-auto h-14 mb-2"
              />
            )}
            <div className="store-name text-xl font-bold text-primary tracking-wide">
              {storeName}
            </div>
            {socialLinks.website && (
              <div className="website text-xs text-muted-foreground mt-1">
                {socialLinks.website}
              </div>
            )}
          </div>

          {/* Order Info */}
          <div className="order-info bg-muted/50 p-3 rounded-lg mb-4">
            <div className="info-row flex justify-between text-sm mb-1">
              <span className="info-label text-muted-foreground">Order #</span>
              <span className="info-value font-semibold">{orderId}</span>
            </div>
            <div className="info-row flex justify-between text-sm mb-1">
              <span className="info-label text-muted-foreground">Date</span>
              <span className="info-value">{formatDate(date)}</span>
            </div>
            <div className="info-row flex justify-between text-sm">
              <span className="info-label text-muted-foreground">Customer</span>
              <span className="info-value font-semibold">
                {customerName || "Walk-in Customer"}
              </span>
            </div>
          </div>

          {/* Items */}
          <div className="mb-4">
            <div className="items-header flex justify-between text-xs font-semibold text-muted-foreground uppercase pb-2 border-b">
              <span className="flex-1">Item</span>
              <span className="w-12 text-center">Qty</span>
              <span className="w-16 text-right">Price</span>
            </div>
            {items.map((item, index) => (
              <div
                key={index}
                className="item-row flex justify-between py-2 border-b border-dashed border-muted"
              >
                <span className="item-name flex-1 text-sm font-medium truncate pr-2">
                  {item.name}
                </span>
                <span className="item-qty w-12 text-center text-muted-foreground">
                  {item.quantity}
                </span>
                <span className="item-price w-16 text-right font-semibold">
                  ₹{item.total.toFixed(2)}
                </span>
              </div>
            ))}
          </div>

          {/* Totals */}
          <div className="totals pt-3 border-t-2">
            <div className="total-row flex justify-between text-sm mb-2">
              <span className="text-muted-foreground">Subtotal</span>
              <span className="font-medium">₹{subtotal.toFixed(2)}</span>
            </div>
            {includeGst && (
              <div className="total-row flex justify-between text-sm mb-2">
                <span className="text-muted-foreground">GST ({gstRate}%)</span>
                <span className="font-medium">₹{gstAmount.toFixed(2)}</span>
              </div>
            )}
            <div className="grand-total flex justify-between text-lg font-bold text-primary pt-3 mt-2 border-t-2 border-primary">
              <span>TOTAL</span>
              <span>₹{total.toFixed(2)}</span>
            </div>
          </div>

          {/* Footer */}
          <div className="footer mt-5 pt-4 border-t">
            {/* Social Links */}
            <div className="social-links flex justify-center gap-4 mb-3">
              {socialLinks.website && (
                <span className="social-item text-xs text-muted-foreground flex items-center gap-1">
                  <Globe className="w-3 h-3" /> {socialLinks.website}
                </span>
              )}
            </div>
            <div className="social-links flex justify-center gap-4 mb-3">
              {socialLinks.facebook && (
                <span className="social-item text-xs text-muted-foreground flex items-center gap-1">
                  <Facebook className="w-3 h-3" />{" "}
                  {socialLinks.facebook.replace("facebook.com/", "")}
                </span>
              )}
              {socialLinks.instagram && (
                <span className="social-item text-xs text-muted-foreground flex items-center gap-1">
                  <Instagram className="w-3 h-3" />{" "}
                  {socialLinks.instagram.replace("instagram.com/", "")}
                </span>
              )}
            </div>

            {/* Addresses */}
            {(storeAddresses.address1 || storeAddresses.address2) && (
              <div className="addresses text-center text-xs text-muted-foreground mt-3">
                {storeAddresses.address1 && (
                  <div className="address flex items-start justify-center gap-1 mb-2">
                    <MapPin className="w-3 h-3 mt-0.5 flex-shrink-0" />
                    <span>{storeAddresses.address1}</span>
                  </div>
                )}
                {storeAddresses.address2 && (
                  <div className="address flex items-start justify-center gap-1">
                    <MapPin className="w-3 h-3 mt-0.5 flex-shrink-0" />
                    <span>{storeAddresses.address2}</span>
                  </div>
                )}
              </div>
            )}

            <div className="thank-you text-center font-bold text-primary mt-4">
              Thank You For Shopping!
            </div>
            <div className="sub-text text-center text-xs text-muted-foreground mt-1">
              Please come again
            </div>
          </div>
        </div>

        <div className="flex gap-2 mt-4">
          <Button onClick={handlePrint} className="flex-1">
            <Printer className="w-4 h-4 mr-2" />
            Print Receipt
          </Button>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ReceiptSlip;
