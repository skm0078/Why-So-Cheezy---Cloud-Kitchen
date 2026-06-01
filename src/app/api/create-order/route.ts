import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase-server';
import { generateOrderNumber, buildWhatsAppUrl } from '@/lib/utils';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { form, items, delivery_charge, total_amount, settings } = body;

    if (!form?.name || !form?.phone || !form?.address || !items?.length) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const supabase = await createAdminClient();
    const orderNumber = generateOrderNumber();

    // Find or create customer
    const cleanPhone = form.phone.replace(/[^0-9]/g, '');
    let customerId: string | null = null;

    const { data: existingCustomer } = await supabase
      .from('customers')
      .select('id')
      .eq('phone', cleanPhone)
      .single();

    if (existingCustomer) {
      customerId = existingCustomer.id;
      // Increment total_orders
      const { data: currentCust } = await supabase
        .from('customers')
        .select('total_orders')
        .eq('id', customerId)
        .single();
      if (currentCust) {
        await supabase
          .from('customers')
          .update({ total_orders: (currentCust.total_orders || 0) + 1 })
          .eq('id', customerId);
      }
    } else {
      const { data: newCustomer } = await supabase
        .from('customers')
        .insert({ phone: cleanPhone, name: form.name })
        .select('id')
        .single();
      if (newCustomer) customerId = newCustomer.id;
    }

    // Create order
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert({
        order_number: orderNumber,
        customer_id: customerId,
        customer_name: form.name,
        customer_phone: cleanPhone,
        customer_address: form.address,
        customer_landmark: form.landmark || null,
        delivery_charge,
        total_amount,
        payment_method: form.payment_method,
        payment_status: form.payment_method === 'upi' ? 'pending' : 'pending',
        order_status: 'new',
        notes: form.notes || null,
      })
      .select()
      .single();

    if (orderError || !order) {
      return NextResponse.json({ error: 'Failed to create order' }, { status: 500 });
    }

    // Create order items
    const orderItems = items.map((item: any) => ({
      order_id: order.id,
      menu_item_id: item.menu_item_id,
      item_name: item.item_name,
      quantity: item.quantity,
      unit_price: item.unit_price,
      total_price: item.unit_price * item.quantity,
    }));

    const { error: itemsError } = await supabase
      .from('order_items')
      .insert(orderItems);

    if (itemsError) {
      // Cleanup order on failure
      await supabase.from('orders').delete().eq('id', order.id);
      return NextResponse.json({ error: 'Failed to create order items' }, { status: 500 });
    }

    // Build order summary for WhatsApp
    const itemsSummary = items
      .map((i: any) => `${i.item_name} x${i.quantity} = ₹${i.unit_price * i.quantity}`)
      .join('\n');

    const orderSummary =
      `🆕 *New Order!* ${orderNumber}\n\n` +
      `👤 *Customer:* ${form.name}\n` +
      `📞 *Phone:* ${cleanPhone}\n` +
      `📍 *Address:* ${form.address}${form.landmark ? ` (${form.landmark})` : ''}\n\n` +
      `📋 *Items:*\n${itemsSummary}\n\n` +
      `🚚 *Delivery:* ₹${delivery_charge}\n` +
      `💰 *Total:* ₹${total_amount}\n` +
      `💳 *Payment:* ${form.payment_method === 'cod' ? 'Cash on Delivery' : 'UPI'}\n\n` +
      `🔗 Track: https://why-socheezy.vercel.app/orders/${orderNumber}`;

    const adminWhatsApp = settings?.whatsapp_number
      ? buildWhatsAppUrl(settings.whatsapp_number, orderSummary)
      : null;

    return NextResponse.json({
      id: order.id,
      order_number: orderNumber,
      customer_name: form.name,
      customer_phone: cleanPhone,
      total_amount,
      payment_method: form.payment_method,
      admin_whatsapp_url: adminWhatsApp,
    });
  } catch (err) {
    console.error('Create order error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
