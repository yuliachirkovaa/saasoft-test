export interface LabelObj { text: string }

export interface Account {
  id: string;
  labels?: string | LabelObj[];
  type: 'LDAP' | 'Локальная' | null;
  login: string;
  password?: string | null;
}

export interface AccountLocal {
  id: string;
  labels?: string;
  type: 'LDAP' | 'Локальная' | null;
  login: string;
  password?: string | null;
}
