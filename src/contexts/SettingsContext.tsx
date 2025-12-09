import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface WooCommerceSettings {
  domainUrl: string;
  consumerKey: string;
  consumerSecret: string;
}

interface SocialLinks {
  facebook: string;
  instagram: string;
  website: string;
}

interface StoreAddresses {
  address1: string;
  address2: string;
}

interface SettingsContextType {
  wooSettings: WooCommerceSettings;
  logo: string | null;
  storeName: string;
  socialLinks: SocialLinks;
  storeAddresses: StoreAddresses;
  updateWooSettings: (settings: WooCommerceSettings) => void;
  updateLogo: (logoData: string | null) => void;
  updateStoreName: (name: string) => void;
  updateSocialLinks: (links: SocialLinks) => void;
  updateStoreAddresses: (addresses: StoreAddresses) => void;
  isConfigured: boolean;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

const defaultSettings: WooCommerceSettings = {
  domainUrl: '',
  consumerKey: '',
  consumerSecret: '',
};

const defaultSocialLinks: SocialLinks = {
  facebook: 'facebook.com/hacsons',
  instagram: 'instagram.com/hacsons',
  website: 'hacsons.com',
};

const defaultAddresses: StoreAddresses = {
  address1: '',
  address2: '',
};

export const SettingsProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [wooSettings, setWooSettings] = useState<WooCommerceSettings>(defaultSettings);
  const [logo, setLogo] = useState<string | null>(null);
  const [storeName, setStoreName] = useState<string>('HACSONS');
  const [socialLinks, setSocialLinks] = useState<SocialLinks>(defaultSocialLinks);
  const [storeAddresses, setStoreAddresses] = useState<StoreAddresses>(defaultAddresses);

  useEffect(() => {
    const savedSettings = localStorage.getItem('woo_settings');
    const savedLogo = localStorage.getItem('pos_logo');
    const savedStoreName = localStorage.getItem('pos_store_name');
    const savedSocialLinks = localStorage.getItem('pos_social_links');
    const savedAddresses = localStorage.getItem('pos_store_addresses');
    
    if (savedSettings) {
      setWooSettings(JSON.parse(savedSettings));
    }
    if (savedLogo) {
      setLogo(savedLogo);
    }
    if (savedStoreName) {
      setStoreName(savedStoreName);
    }
    if (savedSocialLinks) {
      setSocialLinks(JSON.parse(savedSocialLinks));
    }
    if (savedAddresses) {
      setStoreAddresses(JSON.parse(savedAddresses));
    }
  }, []);

  const updateWooSettings = (settings: WooCommerceSettings) => {
    setWooSettings(settings);
    localStorage.setItem('woo_settings', JSON.stringify(settings));
  };

  const updateLogo = (logoData: string | null) => {
    setLogo(logoData);
    if (logoData) {
      localStorage.setItem('pos_logo', logoData);
    } else {
      localStorage.removeItem('pos_logo');
    }
  };

  const updateStoreName = (name: string) => {
    setStoreName(name);
    localStorage.setItem('pos_store_name', name);
  };

  const updateSocialLinks = (links: SocialLinks) => {
    setSocialLinks(links);
    localStorage.setItem('pos_social_links', JSON.stringify(links));
  };

  const updateStoreAddresses = (addresses: StoreAddresses) => {
    setStoreAddresses(addresses);
    localStorage.setItem('pos_store_addresses', JSON.stringify(addresses));
  };

  const isConfigured = !!(wooSettings.domainUrl && wooSettings.consumerKey && wooSettings.consumerSecret);

  return (
    <SettingsContext.Provider
      value={{
        wooSettings,
        logo,
        storeName,
        socialLinks,
        storeAddresses,
        updateWooSettings,
        updateLogo,
        updateStoreName,
        updateSocialLinks,
        updateStoreAddresses,
        isConfigured,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
};

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};
