import POSHeader from '@/components/pos/POSHeader';
import ProductGrid from '@/components/pos/ProductGrid';
import Cart from '@/components/pos/Cart';

const Dashboard = () => {
  return (
    <div className="flex flex-col h-screen">
      <POSHeader />
      <div className="flex flex-1 min-h-0">
        <ProductGrid />
        <Cart />
      </div>
    </div>
  );
};

export default Dashboard;
