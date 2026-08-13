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


export async function logVisit(ip: string, userAgent: string, path: string) {
  // Mask IP for privacy (e.g. 192.168.1.45 -> 192.168.1.xxx)
  let maskedIp = 'Unknown';
  if (ip) {
    const parts = ip.split('.');
    if (parts.length === 4) {
      maskedIp = `${parts[0]}.${parts[1]}.${parts[2]}.xxx`;
    } else {
      // IPv6 or proxy format
      maskedIp = ip.length > 8 ? ip.substring(0, 8) + '...' : ip;
    }
  }

  // Basic threat detection heuristic
  const uaLower = (userAgent || '').toLowerCase();
  const isSuspicious = uaLower.includes('sqlmap') || uaLower.includes('nikto') || uaLower.includes('scanner') || uaLower.includes('bot') && !uaLower.includes('googlebot');

  const { error } = await supabase
    .from('visits')
    .insert([{
      ip_masked: maskedIp,
      user_agent: userAgent || 'Unknown',
      path: path || '/',
      is_suspicious: isSuspicious,
      created_at: new Date().toISOString()
    }]);

  if (error) {
    // If table doesn't exist yet or other error, fail gracefully without breaking requests
    console.warn('[Supabase] Failed to log visit:', error.message);
  }
}

export async function getVisitAnalytics() {
  const { data, error } = await supabase
    .from('visits')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(100);

  if (error) {
    console.warn('[Supabase] Failed to fetch visits:', error.message);
    return { totalVisits: 0, suspiciousCount: 0, recentVisits: [] };
  }

  const visits = data || [];
  const totalVisits = visits.length;
  const suspiciousCount = visits.filter((v: any) => v.is_suspicious).length;

  return {
    totalVisits,
    suspiciousCount,
    recentVisits: visits.map((v: any) => ({
      id: v.id,
      ipMasked: v.ip_masked || 'xxx.xxx.xxx.xxx',
      userAgent: v.user_agent || 'Unknown',
      path: v.path || '/',
      isSuspicious: Boolean(v.is_suspicious),
      createdAt: v.created_at ? new Date(v.created_at).getTime() : Date.now(),
    })),
  };
}
