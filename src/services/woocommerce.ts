import axios from 'axios';

interface WooCommerceConfig {
  domainUrl: string;
  consumerKey: string;
  consumerSecret: string;
}

export interface WooProduct {
  id: number;
  name: string;
  price: string;
  regular_price: string;
  sale_price: string;
  stock_quantity: number | null;
  stock_status: string;
  images: { id: number; src: string }[];
  categories: { id: number; name: string }[];
  manage_stock: boolean;
}

export interface WooCategory {
  id: number;
  name: string;
  count: number;
}

export interface WooOrder {
  id: number;
  status: string;
  total: string;
  date_created: string;
  billing: {
    first_name: string;
    last_name: string;
    email: string;
    phone: string;
  };
  line_items: {
    id: number;
    name: string;
    quantity: number;
    total: string;
    price: number;
  }[];
}

export interface OrderLineItem {
  product_id: number;
  quantity: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  totalPages: number;
  total: number;
}

export const createWooCommerceApi = (config: WooCommerceConfig) => {
  const baseURL = `${config.domainUrl.replace(/\/$/, '')}/wp-json/wc/v3`;
  
  const api = axios.create({
    baseURL,
    auth: {
      username: config.consumerKey,
      password: config.consumerSecret,
    },
    headers: {
      'Content-Type': 'application/json',
    },
  });

  return {
    // Products
    getProducts: async (params?: { 
      per_page?: number; 
      page?: number; 
      category?: number;
      search?: string;
    }): Promise<PaginatedResponse<WooProduct>> => {
      const response = await api.get('/products', { 
        params: { 
          per_page: params?.per_page || 20,
          page: params?.page || 1,
          category: params?.category,
          search: params?.search || undefined,
          status: 'publish',
        } 
      });
      return {
        data: response.data,
        totalPages: parseInt(response.headers['x-wp-totalpages'] || '1'),
        total: parseInt(response.headers['x-wp-total'] || '0'),
      };
    },

    getProduct: async (id: number): Promise<WooProduct> => {
      const response = await api.get(`/products/${id}`);
      return response.data;
    },

    updateProductStock: async (productId: number, stockQuantity: number): Promise<WooProduct> => {
      const response = await api.put(`/products/${productId}`, {
        stock_quantity: stockQuantity,
      });
      return response.data;
    },

    // Categories
    getCategories: async (): Promise<WooCategory[]> => {
      const response = await api.get('/products/categories', { 
        params: { per_page: 100 } 
      });
      return response.data;
    },

    // Orders
    getOrders: async (params?: { 
      per_page?: number; 
      page?: number;
      after?: string;
      before?: string;
    }): Promise<PaginatedResponse<WooOrder>> => {
      const response = await api.get('/orders', { 
        params: { 
          per_page: params?.per_page || 20,
          page: params?.page || 1,
          after: params?.after,
          before: params?.before,
        } 
      });
      return {
        data: response.data,
        totalPages: parseInt(response.headers['x-wp-totalpages'] || '1'),
        total: parseInt(response.headers['x-wp-total'] || '0'),
      };
    },

    createOrder: async (lineItems: OrderLineItem[], customerName?: string): Promise<WooOrder> => {
      const [firstName, ...lastNameParts] = (customerName || 'Walk-in Customer').split(' ');
      const response = await api.post('/orders', {
        status: 'processing',
        line_items: lineItems,
        set_paid: true,
        billing: {
          first_name: firstName,
          last_name: lastNameParts.join(' ') || '',
        },
      });
      return response.data;
    },

    // Test connection
    testConnection: async (): Promise<boolean> => {
      try {
        await api.get('/products', { params: { per_page: 1 } });
        return true;
      } catch {
        return false;
      }
    },

    // Create Product
    createProduct: async (productData: {
      name: string;
      regular_price: string;
      short_description?: string;
      description?: string;
      images?: { src: string }[];
      type?: string;
      attributes?: { name: string; options: string[]; variation: boolean; visible: boolean }[];
    }): Promise<WooProduct> => {
      const response = await api.post('/products', productData);
      return response.data;
    },
  };
};
