import { supabase } from './supabase';

export async function upsertUser(user: any): Promise<void> {
  // Supabase auth fallback compatibility
}

export async function getUserByOpenId(openId: string) {
  return null;
}

export async function getContacts() {
  const { data, error } = await supabase
    .from('contacts')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('[Supabase] Failed to get contacts:', error);
    return [];
  }
  return data || [];
}

export async function addContact(name: string, phone: string) {
  const { data, error } = await supabase
    .from('contacts')
    .insert([{ name, phone }])
    .select()
    .single();

  if (error) {
    console.error('[Supabase] Failed to add contact:', error);
    throw new Error(error.message);
  }
  return data;
}

// Backward-compatible alias used by older serverless bundles and tests.
export const createContact = addContact;

export async function updateContact(id: number, name: string, phone: string) {
  const { data, error } = await supabase
    .from('contacts')
    .update({ name, phone })
    .eq('id', id)
    .select()
    .single();

  if (error) {
    console.error('[Supabase] Failed to update contact:', error);
    throw new Error(error.message);
  }
  return data;
}

export async function deleteContact(id: number) {
  const { error } = await supabase
    .from('contacts')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('[Supabase] Failed to delete contact:', error);
    throw new Error(error.message);
  }
  return { success: true };
}

export async function getConfig(key: string, defaultValue: string = '300') {
  const { data, error } = await supabase
    .from('config')
    .select('value')
    .eq('key', key)
    .single();

  if (error || !data) {
    return defaultValue;
  }
  return data.value;
}

export async function setConfig(key: string, value: string) {
  const { data, error } = await supabase
    .from('config')
    .upsert({ key, value })
    .select()
    .single();

  if (error) {
    console.error('[Supabase] Failed to set config:', error);
    throw new Error(error.message);
  }
  return data;
}
