import { useRef } from 'react';
import { X, Printer, Facebook, Instagram, Globe, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSettings } from '@/contexts/SettingsContext';

interface QuotationItem {
  product: { id: number; name: string; price: string };
  quantity: number;
  customPrice: number;
}

interface QuotationData {
  customerName: string;
  items: QuotationItem[];
  subtotal: number;
  gstAmount: number;
  total: number;
  includeGst: boolean;
  date: string;
  quotationNumber: string;
}

interface QuotationSlipProps {
  data: QuotationData;
  onClose: () => void;
}

const QuotationSlip = ({ data, onClose }: QuotationSlipProps) => {
  const printRef = useRef<HTMLDivElement>(null);
  const { logo, storeName, socialLinks, storeAddresses } = useSettings();

  const handlePrint = () => {
    const printContent = printRef.current;
    if (!printContent) return;

    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Quotation - ${data.quotationNumber}</title>
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { 
              font-family: 'Segoe UI', system-ui, sans-serif; 
              padding: 24px; 
              max-width: 340px; 
              margin: 0 auto;
              background: #fff;
              color: #1a1a1a;
            }
            .header { 
              text-align: center; 
              padding-bottom: 16px;
              border-bottom: 3px solid #800000;
              margin-bottom: 20px;
            }
            .logo { max-width: 100px; height: auto; margin-bottom: 10px; }
            .title { 
              font-size: 24px; 
              font-weight: 700; 
              color: #800000;
              letter-spacing: 2px;
              margin-bottom: 4px;
            }
            .store-name { font-size: 14px; color: #666; }
            .quotation-info {
              background: linear-gradient(135deg, #f8f4f4 0%, #fff 100%);
              padding: 14px;
              border-radius: 10px;
              border-left: 4px solid #800000;
              margin-bottom: 20px;
            }
            .info-row { 
              display: flex; 
              justify-content: space-between; 
              font-size: 12px; 
              margin: 6px 0;
            }
            .info-label { color: #888; }
            .info-value { font-weight: 600; color: #333; }
            .items-section { margin-bottom: 20px; }
            .items-header {
              display: flex;
              justify-content: space-between;
              font-size: 10px;
              font-weight: 600;
              color: #888;
              text-transform: uppercase;
              letter-spacing: 0.5px;
              padding: 8px 0;
              border-bottom: 1px solid #eee;
            }
            .item { 
              padding: 12px 0;
              border-bottom: 1px dashed #e0e0e0;
            }
            .item-main {
              display: flex;
              justify-content: space-between;
              align-items: flex-start;
            }
            .item-name { 
              flex: 1; 
              font-weight: 500;
              font-size: 13px;
            }
            .item-total { 
              font-weight: 600;
              font-size: 13px;
              color: #800000;
            }
            .item-details { 
              font-size: 11px; 
              color: #888;
              margin-top: 4px;
            }
            .original-price { 
              text-decoration: line-through; 
              color: #bbb;
              margin-left: 8px;
            }
            .totals {
              background: #fafafa;
              padding: 16px;
              border-radius: 10px;
              margin-bottom: 20px;
            }
            .total-row { 
              display: flex; 
              justify-content: space-between; 
              margin: 8px 0;
              font-size: 13px;
            }
            .total-label { color: #666; }
            .grand-total { 
              font-size: 20px; 
              font-weight: 700;
              color: #800000;
              padding-top: 12px;
              margin-top: 8px;
              border-top: 2px solid #800000;
            }
            .validity { 
              background: linear-gradient(135deg, #fff5f5 0%, #fff 100%);
              padding: 14px;
              border-radius: 10px;
              text-align: center;
              border: 1px dashed #800000;
              margin-bottom: 20px;
            }
            .validity-title { 
              font-weight: 600; 
              font-size: 12px;
              color: #800000;
            }
            .validity-text { 
              font-size: 10px; 
              color: #888;
              margin-top: 4px;
            }
            .footer { 
              text-align: center;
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
              font-size: 10px; 
              color: #666;
            }
            .addresses {
              font-size: 9px;
              color: #999;
              line-height: 1.6;
              margin-top: 12px;
            }
            .address { margin-bottom: 6px; }
            .thank-you { 
              font-size: 14px; 
              font-weight: 600;
              color: #800000;
              margin-top: 12px;
            }
            @media print { 
              body { padding: 12px; }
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
    printWindow.close();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-background rounded-xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-auto">
        <div className="flex items-center justify-between p-4 border-b bg-muted/30">
          <h2 className="font-semibold text-lg">Quotation Preview</h2>
          <div className="flex gap-2">
            <Button size="sm" onClick={handlePrint} className="bg-primary hover:bg-primary/90">
              <Printer className="w-4 h-4 mr-2" />
              Print
            </Button>
            <button onClick={onClose} className="text-muted-foreground hover:text-foreground p-1">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div ref={printRef} className="p-6">
          {/* Header */}
          <div className="header text-center pb-4 border-b-2 border-primary mb-5">
            {logo && (
              <img src={logo} alt="Store Logo" className="h-14 mx-auto mb-2" />
            )}
            <h1 className="title text-2xl font-bold text-primary tracking-widest">QUOTATION</h1>
            <p className="store-name text-sm text-muted-foreground">{storeName}</p>
          </div>

          {/* Quotation Info */}
          <div className="quotation-info bg-gradient-to-r from-muted/50 to-background p-4 rounded-lg border-l-4 border-primary mb-5">
            <div className="info-row flex justify-between text-sm mb-2">
              <span className="info-label text-muted-foreground">Quotation No.</span>
              <span className="info-value font-bold text-primary">{data.quotationNumber}</span>
            </div>
            <div className="info-row flex justify-between text-sm mb-2">
              <span className="info-label text-muted-foreground">Date</span>
              <span className="info-value">{data.date}</span>
            </div>
            <div className="info-row flex justify-between text-sm">
              <span className="info-label text-muted-foreground">Customer</span>
              <span className="info-value font-semibold">{data.customerName}</span>
            </div>
          </div>

          {/* Items */}
          <div className="items-section mb-5">
            <div className="items-header flex justify-between text-xs font-semibold text-muted-foreground uppercase pb-2 border-b">
              <span className="flex-1">Item</span>
              <span className="w-20 text-right">Amount</span>
            </div>
            {data.items.map((item) => (
              <div key={item.product.id} className="item py-3 border-b border-dashed">
                <div className="item-main flex justify-between">
                  <span className="item-name flex-1 font-medium">{item.product.name}</span>
                  <span className="item-total font-semibold text-primary">₹{(item.customPrice * item.quantity).toFixed(2)}</span>
                </div>
                <div className="item-details text-xs text-muted-foreground mt-1">
                  {item.quantity} × ₹{item.customPrice.toFixed(2)}
                  {parseFloat(item.product.price) !== item.customPrice && (
                    <span className="original-price line-through ml-2">₹{item.product.price}</span>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Totals */}
          <div className="totals bg-muted/30 p-4 rounded-lg mb-5">
            <div className="total-row flex justify-between text-sm mb-2">
              <span className="total-label text-muted-foreground">Subtotal</span>
              <span className="font-medium">₹{data.subtotal.toFixed(2)}</span>
            </div>
            {data.includeGst && (
              <div className="total-row flex justify-between text-sm mb-2">
                <span className="total-label text-muted-foreground">GST (18%)</span>
                <span className="font-medium">₹{data.gstAmount.toFixed(2)}</span>
              </div>
            )}
            <div className="grand-total flex justify-between text-xl font-bold text-primary pt-3 mt-2 border-t-2 border-primary">
              <span>Total</span>
              <span>₹{data.total.toFixed(2)}</span>
            </div>
          </div>

          {/* Validity Notice */}
          <div className="validity bg-primary/5 p-4 rounded-lg text-center border border-dashed border-primary mb-5">
            <p className="validity-title font-semibold text-primary">Valid for 7 days</p>
            <p className="validity-text text-xs text-muted-foreground mt-1">Prices subject to change after validity period</p>
          </div>

          {/* Footer */}
          <div className="footer text-center pt-4 border-t">
            <p className="thank-you font-semibold text-primary mb-3">Thank you for your interest!</p>
            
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
                  <Facebook className="w-3 h-3" /> {socialLinks.facebook.replace('facebook.com/', '')}
                </span>
              )}
              {socialLinks.instagram && (
                <span className="social-item text-xs text-muted-foreground flex items-center gap-1">
                  <Instagram className="w-3 h-3" /> {socialLinks.instagram.replace('instagram.com/', '')}
                </span>
              )}
            </div>

            {/* Addresses */}
            {(storeAddresses.address1 || storeAddresses.address2) && (
              <div className="addresses text-xs text-muted-foreground mt-4">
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
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuotationSlip;
