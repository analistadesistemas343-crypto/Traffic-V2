
export interface IRoleActionsStyle {
    message: string;
    icon: string;
    messageButton: string;
    action: string;
    styleButton: string;
    headerModal?: string;
}


export interface categoryActions {
    id: number;
  
    fullName: string;
  
    prefix: string;
  
    expanded?: boolean;
  
    selected?: boolean;
  
    items?: categoryActions[];
  }