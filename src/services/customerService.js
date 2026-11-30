import { supabase } from '../lib/supabase';

export async function signUpCustomer({ email, password, fullName, phone }) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
        phone,
      },
    },
  });
  if (error) {
    if (error.status === 504 || error.message?.includes('504')) {
      throw new Error(
        'Signup request timed out (504). Please try signing in, or disable Email Confirmation / check SMTP settings in Supabase Auth.'
      );
    }
    if (error.message?.toLowerCase().includes('error sending confirmation email')) {
      throw new Error(
        'Error sending confirmation email. In your Supabase Dashboard (Authentication → Providers → Email), turn OFF "Confirm email" or configure valid SMTP settings.'
      );
    }
    throw error;
  }

  // If session is immediately active (email confirmation disabled), create the customers row now
  if (data.session && data.user) {
    await resolveCustomerRecord(data.user);
  }

  return data;
}

export async function signInCustomer({ email, password }) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;

  if (data.user) {
    await resolveCustomerRecord(data.user);
  }

  return data;
}

export async function signOutCustomer() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function sendPasswordReset(email) {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/auth/reset`,
  });
  if (error) throw error;
}

export async function resolveCustomerRecord(user) {
  if (!user) return null;

  const fullName = user.user_metadata?.full_name || user.email?.split('@')[0] || 'Customer';
  const [firstName, ...rest] = fullName.trim().split(' ');
  const lastName = rest.join(' ');
  const metaPhone = user.user_metadata?.phone || '';

  // 1. Try finding customer by auth_user_id
  const { data: byAuthId } = await supabase
    .from('customers')
    .select('id, auth_user_id, first_name, last_name, email, phone, avatar_url, created_at')
    .eq('auth_user_id', user.id)
    .maybeSingle();

  if (byAuthId) return byAuthId;

  // 2. Try finding existing customer by email (e.g. created by admin or prior signup)
  if (user.email) {
    const { data: byEmail } = await supabase
      .from('customers')
      .select('id, auth_user_id, first_name, last_name, email, phone, avatar_url, created_at')
      .eq('email', user.email)
      .maybeSingle();

    if (byEmail) {
      if (!byEmail.auth_user_id) {
        const { data: linked } = await supabase
          .from('customers')
          .update({ auth_user_id: user.id })
          .eq('id', byEmail.id)
          .select('id, auth_user_id, first_name, last_name, email, phone, avatar_url, created_at')
          .maybeSingle();
        if (linked) return linked;
      }
      return byEmail;
    }
  }

  // 3. Try creating a new customer row (with generated customer_code)
  const customerCode = `CUST-${user.id.replace(/-/g, '').slice(0, 8).toUpperCase()}`;
  const { data: created, error: insertErr } = await supabase
    .from('customers')
    .insert({
      customer_code: customerCode,
      auth_user_id: user.id,
      first_name: firstName,
      last_name: lastName,
      email: user.email,
      phone: metaPhone || null,
    })
    .select('id, customer_code, auth_user_id, first_name, last_name, email, phone, avatar_url, created_at')
    .maybeSingle();

  if (!insertErr && created) return created;
  if (insertErr) {
    console.error('Failed to insert into customers table:', insertErr.message, insertErr);
  }

  // 4. Fallback to profiles table + Supabase Auth user metadata so registered customer data always displays
  const { data: profileRow } = await supabase
    .from('profiles')
    .select('id, full_name, email, phone, avatar_url, created_at')
    .eq('id', user.id)
    .maybeSingle();

  const pName = profileRow?.full_name || fullName;
  const [pFirst, ...pRest] = pName.trim().split(' ');

  return {
    id: profileRow?.id || user.id,
    auth_user_id: user.id,
    first_name: pFirst || firstName,
    last_name: pRest.join(' ') || lastName,
    email: profileRow?.email || user.email,
    phone: profileRow?.phone || metaPhone || '',
    avatar_url: profileRow?.avatar_url || user.user_metadata?.avatar_url || null,
    created_at: profileRow?.created_at || user.created_at,
    _isFallbackProfile: true,
  };
}

export async function updateCustomerProfile(customerId, { firstName, lastName, phone, avatarUrl, isFallback }) {
  const fullName = `${firstName || ''} ${lastName || ''}`.trim();

  if (isFallback) {
    await supabase.auth.updateUser({
      data: { full_name: fullName, phone },
    });
    const { data: prof } = await supabase
      .from('profiles')
      .update({ full_name: fullName, phone })
      .eq('id', customerId)
      .select('id, full_name, email, phone, avatar_url, created_at')
      .maybeSingle();

    return {
      id: customerId,
      auth_user_id: customerId,
      first_name: firstName,
      last_name: lastName,
      email: prof?.email || '',
      phone: prof?.phone ?? phone,
      avatar_url: prof?.avatar_url || null,
      _isFallbackProfile: true,
    };
  }

  const { data, error } = await supabase
    .from('customers')
    .update({
      first_name: firstName,
      last_name: lastName,
      phone,
      ...(avatarUrl !== undefined ? { avatar_url: avatarUrl } : {}),
    })
    .eq('id', customerId)
    .select('id, auth_user_id, first_name, last_name, email, phone, avatar_url, created_at')
    .single();

  if (error) throw error;
  return data;
}

export async function fetchCustomerAddresses(customerId) {
  const { data, error } = await supabase
    .from('customer_addresses')
    .select(
      'id, customer_id, full_name, phone, address_line_1, address_line_2, city, state, postal_code, address_type, is_default'
    )
    .eq('customer_id', customerId)
    .order('is_default', { ascending: false });

  if (error) throw error;
  return data || [];
}

function normalizeAddressType(val) {
  const v = (val || '').toLowerCase();
  if (['shipping', 'billing', 'both'].includes(v)) return v;
  return 'shipping';
}

export async function createCustomerAddress(customerId, addr) {
  if (addr.is_default) {
    await supabase
      .from('customer_addresses')
      .update({ is_default: false })
      .eq('customer_id', customerId);
  }

  const basePayload = {
    customer_id: customerId,
    full_name: addr.full_name,
    phone: addr.phone,
    address_line_1: addr.address_line_1,
    address_line_2: addr.address_line_2 || null,
    city: addr.city,
    state: addr.state,
    postal_code: addr.postal_code,
    is_default: Boolean(addr.is_default),
  };

  const { data, error } = await supabase
    .from('customer_addresses')
    .insert({ ...basePayload, address_type: normalizeAddressType(addr.address_type) })
    .select()
    .single();

  if (error?.code === '23514') {
    const retry = await supabase
      .from('customer_addresses')
      .insert(basePayload)
      .select()
      .single();
    if (retry.error) throw retry.error;
    return retry.data;
  }

  if (error) throw error;
  return data;
}

export async function updateCustomerAddress(addressId, customerId, addr) {
  if (addr.is_default) {
    await supabase
      .from('customer_addresses')
      .update({ is_default: false })
      .eq('customer_id', customerId);
  }

  const basePayload = {
    full_name: addr.full_name,
    phone: addr.phone,
    address_line_1: addr.address_line_1,
    address_line_2: addr.address_line_2 || null,
    city: addr.city,
    state: addr.state,
    postal_code: addr.postal_code,
    is_default: Boolean(addr.is_default),
  };

  const { data, error } = await supabase
    .from('customer_addresses')
    .update({ ...basePayload, address_type: normalizeAddressType(addr.address_type) })
    .eq('id', addressId)
    .eq('customer_id', customerId)
    .select()
    .single();

  if (error?.code === '23514') {
    const retry = await supabase
      .from('customer_addresses')
      .update(basePayload)
      .eq('id', addressId)
      .eq('customer_id', customerId)
      .select()
      .single();
    if (retry.error) throw retry.error;
    return retry.data;
  }

  if (error) throw error;
  return data;
}

export async function deleteCustomerAddress(addressId, customerId) {
  const { error } = await supabase
    .from('customer_addresses')
    .delete()
    .eq('id', addressId)
    .eq('customer_id', customerId);

  if (error) throw error;
}
