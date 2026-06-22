export type ColumnType = 'text' | 'image' | 'actions' | 'status' | 'date' | 'currency' | 'number' | 'multi-badge' | 'link';
 
export interface TableColumn {
  key: string;                // Field in the data object
  label: string;              // Header text
  type: ColumnType;           // How to render the cell
  align?: 'left' | 'center' | 'right';
  sortable?: boolean;
  width?: string;             // Optional CSS width (e.g., '100px', '20%')
  config?: any;               // Extra config (e.g., currency code, date format, image class)
  
  // Advanced rendering
  transform?: (item: any) => any;
  subValue?: (item: any) => string;
  cssClass?: string | ((item: any) => string);
  
  // Link feature
  onClick?: (item: any) => void;
  
  // Component-specific features
  avatar?: {
    background?: string | ((item: any) => string);
    color?: string;
    label?: (item: any) => string;
    image?: (item: any) => string | undefined | null;
    online?: (item: any) => boolean;
    icon?: string;
  };
  indicator?: (item: any) => { color: string; pulse: boolean } | null;
  icon?: string;
  badge?: (item: any) => { label: string; variant: string } | null;
  multiBadge?: (item: any) => { label: string; variant: string }[];
}

export type ActionType = 'view' | 'edit' | 'delete' | 'toggle' | 'lock' | 'unlock' | 'custom' | 'download' | 'audit' | 'confirm' | 'prepare' | 'ship' | 'complete' | 'cancel' | 'status';

export interface TableAction {
  id?: string;
  type: ActionType;
  label?: string | ((item: any) => string);
  icon?: string | ((item: any) => string);
  variant?: string | ((item: any) => string);
  onClick: (item: any) => void;
  visible?: (item: any) => boolean;
  disabled?: (item: any) => boolean;
  title?: string | ((item: any) => string);
  
  // For dynamic states
  dynamic?: {
    getValue: (item: any) => boolean;
    trueState: { label: string; icon: string; variant: string };
    falseState: { label: string; icon: string; variant: string };
  };
}

export interface TableBulkAction {
  label: string;
  icon: string;
  variant?: 'primary' | 'danger' | 'warning' | 'emerald' | 'ghost' | 'success';
  onClick: (selectedItems: any[]) => void;
  visible?: (selectedItems: any[]) => boolean;
}
