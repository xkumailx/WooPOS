import { useState, useEffect } from 'react';
import { useSettings } from '@/contexts/SettingsContext';
import { ShoppingCart, Clock, Calendar } from 'lucide-react';

const POSHeader = () => {
  const { logo } = useSettings();
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  return (
    <header className="h-16 bg-card border-b border-border px-6 flex items-center justify-between pos-shadow">
      {/* Logo */}
      <div className="flex items-center gap-3">
        {logo ? (
          <img src={logo} alt="Logo" className="h-10 w-auto object-contain" />
        ) : (
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
              <ShoppingCart className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-bold text-lg text-foreground">WooPOS</span>
          </div>
        )}
      </div>

      {/* Date & Time */}
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2 text-muted-foreground">
          <Calendar className="w-4 h-4" />
          <span className="text-sm font-medium">{formatDate(currentTime)}</span>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-primary/5 rounded-lg">
          <Clock className="w-4 h-4 text-primary" />
          <span className="text-sm font-bold text-primary font-mono">
            {formatTime(currentTime)}
          </span>
        </div>
      </div>
    </header>
  );
};

export default POSHeader;
