export type AnalyticsEventName =
  | 'page_view'
  | 'formation_view'
  | 'centre_view'
  | 'registration_intent'
  | 'whatsapp_click'
  | 'email_click'
  | 'catalog_filter_change'
  | 'contact_form_submit';

export interface AnalyticsEvent {
  name: AnalyticsEventName;
  payload?: Record<string, string | number | boolean>;
  timestamp: string;
}
