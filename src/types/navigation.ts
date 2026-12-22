export interface NavItem {
  label: string;
  to: string;
  exact?: boolean;
}

export interface BreadcrumbEntry {
  label: string;
  to?: string;
}
