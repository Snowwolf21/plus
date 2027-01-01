
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "graphql_public": {
          Tables: {
            [_ in never]: never
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "graphql":
{ Args: { "extensions"?: Json,"operationName"?: string,"query"?: string,"variables"?: Json }; Returns: Json
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        },"public": {
          Tables: {
            "activity": {
                  Row: {
                    "created_at": string,"id": string,"message": string,"name": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"message": string,"name": string
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"message"?: string,"name"?: string
                  }
                  Relationships: [
                    
                  ]
                },"job_events": {
                  Row: {
                    "actor_id": string,"actor_name": string,"actor_role": Database["public"]['Enums']["app_role"],"assignment": string | null,"created_at": string,"id": string,"job_id": string,"kind": string,"new_member_id": string | null,"new_status": Database["public"]['Enums']["job_status"] | null,"previous_member_id": string | null,"previous_status": Database["public"]['Enums']["job_status"] | null,"supersedes_event_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "actor_id": string,"actor_name": string,"actor_role": Database["public"]['Enums']["app_role"],"assignment"?: string | null,"created_at"?: string,"id"?: string,"job_id": string,"kind": string,"new_member_id"?: string | null,"new_status"?: Database["public"]['Enums']["job_status"] | null,"previous_member_id"?: string | null,"previous_status"?: Database["public"]['Enums']["job_status"] | null,"supersedes_event_id"?: string | null
                  }
                  Update: {
                    "actor_id"?: string,"actor_name"?: string,"actor_role"?: Database["public"]['Enums']["app_role"],"assignment"?: string | null,"created_at"?: string,"id"?: string,"job_id"?: string,"kind"?: string,"new_member_id"?: string | null,"new_status"?: Database["public"]['Enums']["job_status"] | null,"previous_member_id"?: string | null,"previous_status"?: Database["public"]['Enums']["job_status"] | null,"supersedes_event_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "job_events_job_id_fkey"
      columns: ["job_id"]
isOneToOne: false
      referencedRelation: "jobs"
      referencedColumns: ["task_id"]
    }
                  ]
                },"jobs": {
                  Row: {
                    "created_at": string,"customer": string,"customer_email": string,"customer_phone": string,"designer_id": string,"due_date": string,"height": number,"material": string,"operator_id": string | null,"order_id": string,"product": string,"quantity": number,"status": Database["public"]['Enums']["job_status"],"task_id": string,"unit": string,"unit_price_cents": number,"width": number
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"customer": string,"customer_email": string,"customer_phone": string,"designer_id": string,"due_date": string,"height": number,"material": string,"operator_id"?: string | null,"order_id"?: string,"product": string,"quantity": number,"status"?: Database["public"]['Enums']["job_status"],"task_id"?: string,"unit": string,"unit_price_cents": number,"width": number
                  }
                  Update: {
                    "created_at"?: string,"customer"?: string,"customer_email"?: string,"customer_phone"?: string,"designer_id"?: string,"due_date"?: string,"height"?: number,"material"?: string,"operator_id"?: string | null,"order_id"?: string,"product"?: string,"quantity"?: number,"status"?: Database["public"]['Enums']["job_status"],"task_id"?: string,"unit"?: string,"unit_price_cents"?: number,"width"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "jobs_designer_id_fkey"
      columns: ["designer_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "jobs_operator_id_fkey"
      columns: ["operator_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"profiles": {
                  Row: {
                    "active": boolean,"email": string,"id": string,"name": string,"role": Database["public"]['Enums']["app_role"]
                  }
                  ComputedFields: never
                  Insert: {
                    "active"?: boolean,"email": string,"id": string,"name": string,"role"?: Database["public"]['Enums']["app_role"]
                  }
                  Update: {
                    "active"?: boolean,"email"?: string,"id"?: string,"name"?: string,"role"?: Database["public"]['Enums']["app_role"]
                  }
                  Relationships: [
                    
                  ]
                },"team_admin_events": {
                  Row: {
                    "decided_at": string,"decided_by_id": string,"decided_by_name": string,"id": string,"kind": string,"member_id": string,"member_name": string,"new_value": string,"outcome": string,"previous_value": string,"reason": string | null,"request_id": string | null,"requested_by_name": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "decided_at"?: string,"decided_by_id": string,"decided_by_name": string,"id"?: string,"kind": string,"member_id": string,"member_name": string,"new_value": string,"outcome": string,"previous_value": string,"reason"?: string | null,"request_id"?: string | null,"requested_by_name"?: string | null
                  }
                  Update: {
                    "decided_at"?: string,"decided_by_id"?: string,"decided_by_name"?: string,"id"?: string,"kind"?: string,"member_id"?: string,"member_name"?: string,"new_value"?: string,"outcome"?: string,"previous_value"?: string,"reason"?: string | null,"request_id"?: string | null,"requested_by_name"?: string | null
                  }
                  Relationships: [
                    
                  ]
                },"team_change_requests": {
                  Row: {
                    "decided_at": string | null,"decided_by_id": string | null,"decided_by_name": string | null,"id": string,"kind": string,"member_id": string,"previous_value": string,"proposed_value": string,"reason": string | null,"requested_at": string,"requested_by_id": string,"requested_by_name": string,"status": string
                  }
                  ComputedFields: never
                  Insert: {
                    "decided_at"?: string | null,"decided_by_id"?: string | null,"decided_by_name"?: string | null,"id"?: string,"kind": string,"member_id": string,"previous_value": string,"proposed_value": string,"reason"?: string | null,"requested_at"?: string,"requested_by_id": string,"requested_by_name": string,"status"?: string
                  }
                  Update: {
                    "decided_at"?: string | null,"decided_by_id"?: string | null,"decided_by_name"?: string | null,"id"?: string,"kind"?: string,"member_id"?: string,"previous_value"?: string,"proposed_value"?: string,"reason"?: string | null,"requested_at"?: string,"requested_by_id"?: string,"requested_by_name"?: string,"status"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "team_change_requests_member_id_fkey"
      columns: ["member_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                }
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "apply_team_change":
{ Args: { "p_kind": string,"p_member_id": string,"p_value": string }; Returns: undefined
                           },
"approve_signup":
{ Args: { "p_role": Database["public"]['Enums']["app_role"],"p_user_id": string }; Returns: string
                           },
"assign_job":
{ Args: { "p_kind": string,"p_member_id"?: string,"p_task_id": string }; Returns: undefined
                           },
"assignment_locks":
{ Args: Record<PropertyKey, never>; Returns: {
              "assignment": string,"job_id": string
            }[]
                           },
"change_member":
{ Args: { "p_kind": string,"p_member_id": string,"p_value": string }; Returns: string
                           },
"create_job":
{ Args: { "p_customer": string,"p_customer_email": string,"p_customer_phone": string,"p_designer_id": string,"p_due_date": string,"p_height": number,"p_material": string,"p_product": string,"p_quantity": number,"p_unit": string,"p_unit_price_cents": number,"p_width": number }; Returns: string
                           },
"decide_team_request":
{ Args: { "p_approve": boolean,"p_reason"?: string,"p_request_id": string }; Returns: string
                           },
"design_queue_size":
{ Args: Record<PropertyKey, never>; Returns: number
                           },
"move_job":
{ Args: { "p_next": Database["public"]['Enums']["job_status"],"p_task_id": string }; Returns: undefined
                           },
"my_role":
{ Args: Record<PropertyKey, never>; Returns: Database["public"]['Enums']["app_role"]
                           },
"pending_signups":
{ Args: Record<PropertyKey, never>; Returns: {
              "email": string,"id": string,"name": string,"requested_at": string
            }[]
                           },
"reject_signup":
{ Args: { "p_user_id": string }; Returns: string
                           },
"require_actor":
{ Args: { "allowed": (Database["public"]['Enums']["app_role"])[] }; Returns: {
              "active": boolean,
"email": string,
"id": string,
"name": string,
"role": Database["public"]['Enums']["app_role"]
            }
                          SetofOptions: {
        from: "*"
        to: "profiles"
        isOneToOne: true
        isSetofReturn: false
      } },
"signup_name":
{ Args: { "email": string,"metadata": Json }; Returns: string
                           },
"team_change_problem":
{ Args: { "member": Omit<Database["public"]['Tables']["profiles"]['Row'], Database["public"]['Tables']["profiles"]['ComputedFields']>,"p_kind": string,"p_value": string }; Returns: string
                           },
"team_value_label":
{ Args: { "p_kind": string,"p_value": string }; Returns: string
                           }
          }
          Enums: {
            "app_role": "ceo"|"manager"|"designer"|"operator","job_status": "awaiting_design"|"in_design"|"needs_clarification"|"ready_for_print"|"printing"|"complete"
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
      Row: infer R
    }
    ? R
    : never
  : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Insert: infer I
    }
    ? I
    : never
  : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Update: infer U
    }
    ? U
    : never
  : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
  ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
  : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "graphql_public": {
          Enums: {
            
          }
        },"public": {
          Enums: {
            "app_role": ["ceo", "manager", "designer", "operator"],"job_status": ["awaiting_design", "in_design", "needs_clarification", "ready_for_print", "printing", "complete"]
          }
        }
} as const
