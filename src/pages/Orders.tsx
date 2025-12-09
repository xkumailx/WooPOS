import { useState, useEffect } from 'react';
import { useSettings } from '@/contexts/SettingsContext';
import { createWooCommerceApi, WooOrder } from '@/services/woocommerce';
import POSHeader from '@/components/pos/POSHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { ShoppingBag, RefreshCw, Loader2, AlertCircle, ChevronLeft, ChevronRight, CalendarIcon, Filter } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format, startOfDay, endOfDay, subDays, subWeeks, subMonths, subYears } from 'date-fns';

type DateFilter = 'all' | 'today' | 'week' | 'month' | 'year' | 'custom';

const Orders = () => {
  const { wooSettings, isConfigured } = useSettings();
  const [orders, setOrders] = useState<WooOrder[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [dateFilter, setDateFilter] = useState<DateFilter>('all');
  const [customStartDate, setCustomStartDate] = useState<Date | undefined>();
  const [customEndDate, setCustomEndDate] = useState<Date | undefined>();
  const perPage = 20;

  const getDateRange = () => {
    const now = new Date();
    switch (dateFilter) {
      case 'today':
        return { after: startOfDay(now).toISOString(), before: endOfDay(now).toISOString() };
      case 'week':
        return { after: startOfDay(subWeeks(now, 1)).toISOString(), before: endOfDay(now).toISOString() };
      case 'month':
        return { after: startOfDay(subMonths(now, 1)).toISOString(), before: endOfDay(now).toISOString() };
      case 'year':
        return { after: startOfDay(subYears(now, 1)).toISOString(), before: endOfDay(now).toISOString() };
      case 'custom':
        if (customStartDate && customEndDate) {
          return { after: startOfDay(customStartDate).toISOString(), before: endOfDay(customEndDate).toISOString() };
        }
        return {};
      default:
        return {};
    }
  };

  const fetchOrders = async (page: number = 1) => {
    if (!isConfigured) return;

    setIsLoading(true);
    try {
      const api = createWooCommerceApi(wooSettings);
      const dateRange = getDateRange();
      const result = await api.getOrders({ 
        per_page: perPage, 
        page,
        ...dateRange
      });
      setOrders(result.data);
      setTotalPages(result.totalPages);
      setTotal(result.total);
    } catch (error) {
      console.error('Failed to fetch orders:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    setCurrentPage(1);
    fetchOrders(1);
  }, [isConfigured, wooSettings, dateFilter, customStartDate, customEndDate]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    fetchOrders(page);
  };

  const getStatusBadge = (status: string) => {
    const statusMap: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; label: string }> = {
      pending: { variant: 'secondary', label: 'Pending' },
      processing: { variant: 'default', label: 'Processing' },
      'on-hold': { variant: 'outline', label: 'On Hold' },
      completed: { variant: 'default', label: 'Completed' },
      cancelled: { variant: 'destructive', label: 'Cancelled' },
      refunded: { variant: 'destructive', label: 'Refunded' },
      failed: { variant: 'destructive', label: 'Failed' },
    };

    const config = statusMap[status] || { variant: 'secondary', label: status };
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="flex flex-col h-screen">
      <POSHeader />
      <div className="flex-1 overflow-auto p-6">
        <Card className="pos-shadow">
          <CardHeader>
            <div className="flex items-center justify-between flex-wrap gap-4">
              <CardTitle className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5" />
                Order History
                {total > 0 && (
                  <Badge variant="secondary" className="ml-2">
                    {total} orders
                  </Badge>
                )}
              </CardTitle>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => fetchOrders(currentPage)}
                  disabled={isLoading || !isConfigured}
                >
                  <RefreshCw className={cn('w-4 h-4 mr-2', isLoading && 'animate-spin')} />
                  Refresh
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {!isConfigured ? (
              <div className="flex flex-col items-center justify-center py-12">
                <AlertCircle className="w-12 h-12 text-muted-foreground mb-4" />
                <p className="text-muted-foreground">Please configure WooCommerce settings first.</p>
              </div>
            ) : (
              <>
                {/* Date Filter */}
                <div className="flex flex-wrap items-end gap-4 mb-4 p-4 bg-muted/50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Filter className="w-4 h-4 text-muted-foreground" />
                    <Label className="text-sm font-medium">Filter by date:</Label>
                  </div>
                  <Select value={dateFilter} onValueChange={(v) => setDateFilter(v as DateFilter)}>
                    <SelectTrigger className="w-[160px]">
                      <SelectValue placeholder="Select period" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Orders</SelectItem>
                      <SelectItem value="today">Today</SelectItem>
                      <SelectItem value="week">Last 7 Days</SelectItem>
                      <SelectItem value="month">Last 30 Days</SelectItem>
                      <SelectItem value="year">Last Year</SelectItem>
                      <SelectItem value="custom">Custom Range</SelectItem>
                    </SelectContent>
                  </Select>

                  {dateFilter === 'custom' && (
                    <div className="flex items-center gap-2">
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button variant="outline" size="sm" className="w-[130px] justify-start">
                            <CalendarIcon className="w-4 h-4 mr-2" />
                            {customStartDate ? format(customStartDate, 'MMM d, yyyy') : 'Start date'}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0">
                          <Calendar
                            mode="single"
                            selected={customStartDate}
                            onSelect={setCustomStartDate}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                      <span className="text-muted-foreground">to</span>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button variant="outline" size="sm" className="w-[130px] justify-start">
                            <CalendarIcon className="w-4 h-4 mr-2" />
                            {customEndDate ? format(customEndDate, 'MMM d, yyyy') : 'End date'}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0">
                          <Calendar
                            mode="single"
                            selected={customEndDate}
                            onSelect={setCustomEndDate}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                    </div>
                  )}
                </div>

                {isLoading ? (
                  <div className="flex items-center justify-center py-12">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                  </div>
                ) : (
                  <>
                    <div className="rounded-lg border overflow-hidden">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Order ID</TableHead>
                            <TableHead>Customer</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead>Items</TableHead>
                            <TableHead>Total</TableHead>
                            <TableHead>Status</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {orders.map((order) => (
                            <TableRow key={order.id}>
                              <TableCell className="font-medium">#{order.id}</TableCell>
                              <TableCell>
                                {order.billing?.first_name || order.billing?.last_name
                                  ? `${order.billing.first_name || ''} ${order.billing.last_name || ''}`.trim()
                                  : 'Walk-in Customer'}
                              </TableCell>
                              <TableCell>{formatDate(order.date_created)}</TableCell>
                              <TableCell>
                                <div className="max-w-xs">
                                  {order.line_items.slice(0, 2).map((item) => (
                                    <div key={item.id} className="text-sm truncate">
                                      {item.name} × {item.quantity}
                                    </div>
                                  ))}
                                  {order.line_items.length > 2 && (
                                    <span className="text-xs text-muted-foreground">
                                      +{order.line_items.length - 2} more
                                    </span>
                                  )}
                                </div>
                              </TableCell>
                              <TableCell className="font-semibold">${parseFloat(order.total).toFixed(2)}</TableCell>
                              <TableCell>{getStatusBadge(order.status)}</TableCell>
                            </TableRow>
                          ))}
                          {orders.length === 0 && (
                            <TableRow>
                              <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                                No orders found
                              </TableCell>
                            </TableRow>
                          )}
                        </TableBody>
                      </Table>
                    </div>

                    {/* Pagination */}
                    {totalPages > 1 && (
                      <div className="flex items-center justify-between mt-4">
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
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Orders;
