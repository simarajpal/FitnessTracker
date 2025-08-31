import { Menu, User } from "lucide-react";

interface MobileHeaderProps {
  onMenuToggle: () => void;
}

export default function MobileHeader({ onMenuToggle }: MobileHeaderProps) {
  return (
    <header className="lg:hidden bg-card border-b border-border px-4 py-3 flex items-center justify-between">
      <div className="flex items-center space-x-3">
        <button 
          onClick={onMenuToggle}
          className="text-muted-foreground hover:text-foreground"
          data-testid="button-mobile-menu"
        >
          <Menu className="h-6 w-6" />
        </button>
        <h1 className="text-xl font-bold text-primary">FitTracker Pro</h1>
      </div>
      <div className="flex items-center space-x-2">
        <span className="text-sm text-muted-foreground">John Doe</span>
        <div className="w-8 h-8 bg-muted rounded-full flex items-center justify-center">
          <User className="w-4 h-4 text-muted-foreground" />
        </div>
      </div>
    </header>
  );
}
