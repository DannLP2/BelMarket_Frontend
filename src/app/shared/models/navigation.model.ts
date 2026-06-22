export interface NavigationItem {
  label: string;
  icon: string;
  route?: string;
  action?: () => void;
  color?: string; // Optional custom color for the item
  badge?: () => {
    text?: string;
    style?: 'default' | 'dev' | 'new'; // Customizable badge styles
  } | undefined;
  count?: () => number; // Numerical counter badge (e.g. pending reservations)
  visible?: () => boolean; // Allows evaluating if the item should be rendered
}

export interface NavigationGroup {
  title: string;          // e.g. "Principal", "Gestión Operativa"
  titleColor?: string;    // Custom color for the title
  badge?: {
    text: string;
    style?: 'default' | 'dev';
  };
  items: NavigationItem[];
  visible?: () => boolean;
}

export interface NavigationConfig {
  groups: NavigationGroup[];
}
