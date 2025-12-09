import { useState, useRef } from 'react';
import { useSettings } from '@/contexts/SettingsContext';
import { useAuth } from '@/contexts/AuthContext';
import { createWooCommerceApi } from '@/services/woocommerce';
import POSHeader from '@/components/pos/POSHeader';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';
import { Settings as SettingsIcon, Globe, Key, Image, CheckCircle, XCircle, Loader2, Upload, Trash2, Facebook, Instagram, MapPin, User, Lock } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

const Settings = () => {
  const { wooSettings, logo, storeName, socialLinks, storeAddresses, updateWooSettings, updateLogo, updateStoreName, updateSocialLinks, updateStoreAddresses, isConfigured } = useSettings();
  const { adminCredentials, updateAdminCredentials } = useAuth();
  
  const [formData, setFormData] = useState(wooSettings);
  const [storeNameForm, setStoreNameForm] = useState(storeName);
  const [socialLinksForm, setSocialLinksForm] = useState(socialLinks);
  const [addressesForm, setAddressesForm] = useState(storeAddresses);
  const [credentialsForm, setCredentialsForm] = useState(adminCredentials);
  const [isTesting, setIsTesting] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setConnectionStatus('idle');
  };

  const handleSave = () => {
    updateWooSettings(formData);
    toast({
      title: 'Settings saved',
      description: 'Your WooCommerce API settings have been saved.',
    });
  };

  const handleTestConnection = async () => {
    if (!formData.domainUrl || !formData.consumerKey || !formData.consumerSecret) {
      toast({
        title: 'Missing fields',
        description: 'Please fill in all API settings fields.',
        variant: 'destructive',
      });
      return;
    }

    setIsTesting(true);
    setConnectionStatus('idle');

    try {
      const api = createWooCommerceApi(formData);
      const success = await api.testConnection();
      
      if (success) {
        setConnectionStatus('success');
        toast({
          title: 'Connection successful',
          description: 'Successfully connected to WooCommerce API.',
        });
      } else {
        setConnectionStatus('error');
        toast({
          title: 'Connection failed',
          description: 'Failed to connect to WooCommerce API.',
          variant: 'destructive',
        });
      }
    } catch (error) {
      setConnectionStatus('error');
      toast({
        title: 'Connection failed',
        description: 'Failed to connect to WooCommerce API. Please check your settings.',
        variant: 'destructive',
      });
    } finally {
      setIsTesting(false);
    }
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        toast({
          title: 'File too large',
          description: 'Please select an image under 2MB.',
          variant: 'destructive',
        });
        return;
      }

      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        updateLogo(result);
        toast({
          title: 'Logo uploaded',
          description: 'Your logo has been updated successfully.',
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveLogo = () => {
    updateLogo(null);
    toast({
      title: 'Logo removed',
      description: 'Your logo has been removed.',
    });
  };

  const handleSaveHeaderSettings = () => {
    updateStoreName(storeNameForm);
    updateSocialLinks(socialLinksForm);
    toast({
      title: 'Header settings saved',
      description: 'Store name and social links have been updated.',
    });
  };

  const handleSaveFooterSettings = () => {
    updateStoreAddresses(addressesForm);
    toast({
      title: 'Footer settings saved',
      description: 'Store addresses have been updated.',
    });
  };

  const handleSaveCredentials = () => {
    if (!credentialsForm.username || !credentialsForm.password) {
      toast({
        title: 'Invalid credentials',
        description: 'Username and password cannot be empty.',
        variant: 'destructive',
      });
      return;
    }
    updateAdminCredentials(credentialsForm);
    toast({
      title: 'Credentials updated',
      description: 'Admin credentials have been saved.',
    });
  };

  return (
    <div className="flex flex-col h-screen">
      <POSHeader />
      <div className="flex-1 overflow-auto p-6">
        <div className="max-w-2xl mx-auto space-y-6">
          {/* Admin Credentials */}
          <Card className="pos-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="w-5 h-5" />
                Admin Credentials
              </CardTitle>
              <CardDescription>
                Update your admin login credentials. These will be saved and used for future logins.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="adminUsername" className="flex items-center gap-2">
                    <User className="w-4 h-4" />
                    Username
                  </Label>
                  <Input
                    id="adminUsername"
                    value={credentialsForm.username}
                    onChange={(e) => setCredentialsForm(prev => ({ ...prev, username: e.target.value }))}
                    placeholder="admin"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="adminPassword" className="flex items-center gap-2">
                    <Lock className="w-4 h-4" />
                    Password
                  </Label>
                  <Input
                    id="adminPassword"
                    type="password"
                    value={credentialsForm.password}
                    onChange={(e) => setCredentialsForm(prev => ({ ...prev, password: e.target.value }))}
                    placeholder="••••••••"
                  />
                </div>
              </div>
              <Button onClick={handleSaveCredentials}>
                Save Credentials
              </Button>
            </CardContent>
          </Card>

          {/* Header Settings - Logo, Store Name, Social Links */}
          <Card className="pos-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Image className="w-5 h-5" />
                Receipt Header Settings
              </CardTitle>
              <CardDescription>
                Configure logo, store name, and social links displayed on receipts and quotations.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Logo Upload */}
              <div className="flex items-start gap-6">
                <div className="w-24 h-24 rounded-lg border-2 border-dashed border-border bg-muted/30 flex items-center justify-center overflow-hidden">
                  {logo ? (
                    <img src={logo} alt="Logo" className="w-full h-full object-contain" />
                  ) : (
                    <div className="text-center">
                      <Image className="w-6 h-6 mx-auto text-muted-foreground/50 mb-1" />
                      <span className="text-xs text-muted-foreground">No logo</span>
                    </div>
                  )}
                </div>
                <div className="flex-1 space-y-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleLogoUpload}
                    className="hidden"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    Upload Logo
                  </Button>
                  {logo && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleRemoveLogo}
                      className="text-destructive hover:text-destructive ml-2"
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      Remove
                    </Button>
                  )}
                  <p className="text-xs text-muted-foreground">PNG or JPG, max 2MB</p>
                </div>
              </div>

              <Separator />

              {/* Store Name */}
              <div className="space-y-2">
                <Label htmlFor="storeName">Store Name</Label>
                <Input
                  id="storeName"
                  value={storeNameForm}
                  onChange={(e) => setStoreNameForm(e.target.value)}
                  placeholder="Your Store Name"
                />
              </div>

              {/* Social Links */}
              <div className="space-y-4">
                <Label>Social Links</Label>
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Globe className="w-4 h-4 text-muted-foreground" />
                    <Input
                      value={socialLinksForm.website}
                      onChange={(e) => setSocialLinksForm(prev => ({ ...prev, website: e.target.value }))}
                      placeholder="yourstore.com"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <Facebook className="w-4 h-4 text-muted-foreground" />
                    <Input
                      value={socialLinksForm.facebook}
                      onChange={(e) => setSocialLinksForm(prev => ({ ...prev, facebook: e.target.value }))}
                      placeholder="facebook.com/yourstore"
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <Instagram className="w-4 h-4 text-muted-foreground" />
                    <Input
                      value={socialLinksForm.instagram}
                      onChange={(e) => setSocialLinksForm(prev => ({ ...prev, instagram: e.target.value }))}
                      placeholder="instagram.com/yourstore"
                    />
                  </div>
                </div>
              </div>

              <Button onClick={handleSaveHeaderSettings}>
                Save Header Settings
              </Button>
            </CardContent>
          </Card>

          {/* Footer Settings - Addresses */}
          <Card className="pos-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="w-5 h-5" />
                Receipt Footer Settings
              </CardTitle>
              <CardDescription>
                Configure store addresses displayed on receipts and quotations.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="address1">Address 1</Label>
                <Textarea
                  id="address1"
                  value={addressesForm.address1}
                  onChange={(e) => setAddressesForm(prev => ({ ...prev, address1: e.target.value }))}
                  placeholder="123 Main Street, City, State 12345"
                  rows={2}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="address2">Address 2</Label>
                <Textarea
                  id="address2"
                  value={addressesForm.address2}
                  onChange={(e) => setAddressesForm(prev => ({ ...prev, address2: e.target.value }))}
                  placeholder="456 Second Street, City, State 67890"
                  rows={2}
                />
              </div>
              <Button onClick={handleSaveFooterSettings}>
                Save Footer Settings
              </Button>
            </CardContent>
          </Card>

          {/* API Settings */}
          <Card className="pos-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <SettingsIcon className="w-5 h-5" />
                WooCommerce API Settings
              </CardTitle>
              <CardDescription>
                Configure your WooCommerce store connection. You can find these credentials in WooCommerce → Settings → Advanced → REST API.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="domainUrl" className="flex items-center gap-2">
                  <Globe className="w-4 h-4" />
                  Domain URL
                </Label>
                <Input
                  id="domainUrl"
                  name="domainUrl"
                  placeholder="https://yourstore.com"
                  value={formData.domainUrl}
                  onChange={handleInputChange}
                />
                <p className="text-xs text-muted-foreground">Enter your WordPress site URL (e.g., https://yourstore.com)</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="consumerKey" className="flex items-center gap-2">
                  <Key className="w-4 h-4" />
                  Consumer Key
                </Label>
                <Input
                  id="consumerKey"
                  name="consumerKey"
                  placeholder="ck_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                  value={formData.consumerKey}
                  onChange={handleInputChange}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="consumerSecret" className="flex items-center gap-2">
                  <Key className="w-4 h-4" />
                  Consumer Secret
                </Label>
                <Input
                  id="consumerSecret"
                  name="consumerSecret"
                  type="password"
                  placeholder="cs_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                  value={formData.consumerSecret}
                  onChange={handleInputChange}
                />
              </div>

              <Separator />

              <div className="flex items-center gap-3">
                <Button onClick={handleSave}>
                  Save Settings
                </Button>
                <Button
                  variant="outline"
                  onClick={handleTestConnection}
                  disabled={isTesting}
                >
                  {isTesting ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : connectionStatus === 'success' ? (
                    <CheckCircle className="w-4 h-4 mr-2 text-success" />
                  ) : connectionStatus === 'error' ? (
                    <XCircle className="w-4 h-4 mr-2 text-destructive" />
                  ) : null}
                  Test Connection
                </Button>
              </div>

              {/* Connection Status */}
              {connectionStatus !== 'idle' && (
                <div
                  className={cn(
                    'p-3 rounded-lg flex items-center gap-2 text-sm animate-fade-in',
                    connectionStatus === 'success' && 'bg-success/10 text-success',
                    connectionStatus === 'error' && 'bg-destructive/10 text-destructive'
                  )}
                >
                  {connectionStatus === 'success' ? (
                    <>
                      <CheckCircle className="w-4 h-4" />
                      <span>Successfully connected to WooCommerce!</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-4 h-4" />
                      <span>Connection failed. Please check your settings.</span>
                    </>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Status Card */}
          <Card className={cn(
            'border-2 transition-colors',
            isConfigured ? 'border-success/50 bg-success/5' : 'border-muted'
          )}>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                {isConfigured ? (
                  <>
                    <CheckCircle className="w-6 h-6 text-success" />
                    <div>
                      <p className="font-semibold text-success">POS System Ready</p>
                      <p className="text-sm text-muted-foreground">Your WooCommerce connection is configured.</p>
                    </div>
                  </>
                ) : (
                  <>
                    <XCircle className="w-6 h-6 text-muted-foreground" />
                    <div>
                      <p className="font-semibold">Configuration Required</p>
                      <p className="text-sm text-muted-foreground">Please enter your WooCommerce API settings above.</p>
                    </div>
                  </>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Settings;
