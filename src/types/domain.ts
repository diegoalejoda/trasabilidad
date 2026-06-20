import type { Database } from "./database.types";

export type Tables<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Row"];
export type Insert<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Insert"];
export type Enums<T extends keyof Database["public"]["Enums"]> =
  Database["public"]["Enums"][T];
export type Views<T extends keyof Database["public"]["Views"]> =
  Database["public"]["Views"][T]["Row"];

export type Profile = Tables<"profiles">;
export type Client = Tables<"clients">;
export type CreditCase = Tables<"credit_cases">;
export type Employer = Tables<"employers">;
export type FinancialEntity = Tables<"financial_entities">;
export type PreAnalysis = Tables<"pre_analyses">;
export type RiskProfile = Tables<"risk_profiles">;
export type Offer = Tables<"offers">;
export type DebtToPurchase = Tables<"debts_to_purchase">;
export type BalanceCertificate = Tables<"balance_certificates">;
export type DocumentRow = Tables<"documents">;
export type Payment = Tables<"payments">;
export type PazYSalvo = Tables<"paz_y_salvos">;
export type Libranza = Tables<"libranzas">;
export type Disbursement = Tables<"disbursements">;
export type Task = Tables<"tasks">;
export type Communication = Tables<"communications">;
export type Note = Tables<"notes">;
export type FollowUp = Tables<"follow_ups">;
export type Notification = Tables<"notifications">;
export type AuditLog = Tables<"audit_logs">;

export type UserRole = Enums<"user_role">;
export type CaseStatus = Enums<"case_status">;
export type DocumentCategory = Enums<"document_category">;
export type DocumentStatus = Enums<"document_status">;
export type OfferStatus = Enums<"offer_status">;
export type TaskStatus = Enums<"task_status">;
export type TaskPriority = Enums<"task_priority">;
export type CommunicationType = Enums<"communication_type">;
export type CertificateStatus = Enums<"certificate_status">;
export type LibranzaStatus = Enums<"libranza_status">;
