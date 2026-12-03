/**
 * WhatsApp & SMS Dispatch Notification Service
 * Note: Automated background delivery requires official WhatsApp Business Cloud API credentials
 * (WHATSAPP_CLOUD_TOKEN & WHATSAPP_PHONE_NUMBER_ID) in server environment variables.
 * Without Cloud API credentials, click-to-chat wa.me links are generated for manual tap-to-send.
 */

export interface NotificationLog {
  id: string;
  channel: 'whatsapp_cloud' | 'sms_webhook' | 'click_to_chat_prepared';
  recipient: 'rider' | 'admin' | 'customer';
  recipient_phone: string;
  order_id: string;
  message_content: string;
  status: 'sent_via_api' | 'prepared_link_only';
  timestamp: string;
  note?: string;
}

const notificationLogs: NotificationLog[] = [];

export function formatRiderWhatsAppMessage(order: any, stopNumber?: number): string {
  const itemsText = (order.items || [])
    .map((item: any) => `• ${item.urdu_name || item.product_name} — ${item.weight_grams || item.quantity * 1000}g (Rs.${item.subtotal})`)
    .join('\n');

  const collectAmount =
    order.payment_method === 'Cash on Delivery' || order.payment_status === 'COD Pending'
      ? `Rs. ${order.total_amount} (Cash to Collect)`
      : order.payment_status === 'Verified'
      ? 'Rs. 0 (Verified Paid)'
      : `Rs. 0 Online — Status: ${order.payment_status} (Confirm with Owner before handover)`;

  return `🛵 *KHANEWAL RIDER DISPATCH - STOP #${stopNumber || 1}*
Order: #${order.id}
Customer: ${order.customer_name} (${order.customer_phone})
Area: ${order.delivery_area}
Address: ${order.delivery_address}
Delivery Fee: Rs. ${order.delivery_fee} (${order.delivery_distance_km} km)
${collectAmount}

Items:
${itemsText}
${order.notes ? `\nNote: ${order.notes}` : ''}
Shop WhatsApp: +923007466664`;
}

function formatWeightLabel(item: any): string {
  const grams = Number(item.weight_grams || 0);
  if (grams > 0) {
    if (grams >= 1000) {
      const kg = Number((grams / 1000).toFixed(2));
      return `${kg} Kg (${grams}g)`;
    }
    return `${grams}g`;
  }
  const qty = Number(item.quantity || 1);
  return `${qty} ${item.unit || 'Kg'}`;
}

export function formatAdminOrderNotification(order: any): string {
  const itemsText = (order.items || [])
    .map((item: any, idx: number) => {
      const title = item.urdu_name
        ? `${item.urdu_name}${item.product_name ? ` (${item.product_name})` : ''}`
        : item.product_name;
      const weight = formatWeightLabel(item);
      const rate = item.unit_price ? ` @ Rs.${item.unit_price}/${item.unit || 'Kg'}` : '';
      return `${idx + 1}. ${title}\n   ${weight}${rate} = *Rs. ${item.subtotal}*`;
    })
    .join('\n');

  const coords = order.coordinates;
  const mapsLink =
    coords && Number.isFinite(Number(coords.lat)) && Number.isFinite(Number(coords.lng))
      ? `https://maps.google.com/?q=${Number(coords.lat).toFixed(5)},${Number(coords.lng).toFixed(5)}`
      : '';

  const pkTime = new Date(order.created_at || Date.now()).toLocaleString('en-PK', {
    timeZone: 'Asia/Karachi',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });

  const lines: string[] = [
    `📢 *NEW ORDER #${order.id} — MUSLIM VEGETABLE & FRUIT SHOP*`,
    `🕒 *Time:* ${pkTime} (PKT)`,
    ``,
    `👤 *Customer:* ${order.customer_name}`,
    `📞 *Phone:* ${order.customer_phone}`,
  ];
  if (order.customer_email) lines.push(`✉️ *Email:* ${order.customer_email}`);

  lines.push(
    ``,
    `📍 *Area:* ${order.delivery_area || 'Khanewal'}${order.delivery_distance_km ? ` (${order.delivery_distance_km} km)` : ''}`,
    `🏠 *Address:* ${order.delivery_address || 'Khanewal'}`
  );
  if (order.delivery_slot) lines.push(`⏰ *Delivery Slot:* ${order.delivery_slot}`);
  if (mapsLink) lines.push(`🗺️ *Google Maps:* ${mapsLink}`);

  if (itemsText) {
    lines.push(``, `🛒 *Order Items (${(order.items || []).length}):*`, itemsText);
  }

  lines.push(
    ``,
    `💰 *Bill Summary:*`,
    `• Items Subtotal: Rs. ${order.subtotal ?? order.total_amount}`,
    `• Delivery Fee: Rs. ${order.delivery_fee ?? 0}`
  );
  if (Number(order.discount || 0) > 0) {
    lines.push(
      `• Coupon Discount${order.coupon_code ? ` (${order.coupon_code})` : ''}: - Rs. ${order.discount}`
    );
  }
  const loyaltyDiscount = Number(order.loyalty_discount_rs ?? order.loyalty_points_used ?? 0);
  if (loyaltyDiscount > 0) {
    lines.push(`• Loyalty Points Used: - Rs. ${loyaltyDiscount}`);
  }
  lines.push(
    `*✅ Grand Total: Rs. ${order.total_amount}*`,
    ``,
    `💳 *Payment:* ${order.payment_method} (${order.payment_status})`
  );
  if (order.payment_reference) lines.push(`🔖 *TID / Ref:* ${order.payment_reference}`);
  if (order.notes) lines.push(`📝 *Customer Note:* ${order.notes}`);

  return lines.join('\n');
}

export async function dispatchNotification(
  recipient: 'rider' | 'admin' | 'customer',
  recipient_phone: string,
  order: any,
  stopNumber?: number
): Promise<NotificationLog> {
  const content =
    recipient === 'rider'
      ? formatRiderWhatsAppMessage(order, stopNumber)
      : formatAdminOrderNotification(order);

  const cloudToken = (process.env.WHATSAPP_CLOUD_TOKEN || '').trim();
  const phoneId = (process.env.WHATSAPP_PHONE_NUMBER_ID || '').trim();
  const callMeBotKey = (process.env.CALLMEBOT_API_KEY || '').trim();
  const callMeBotPhone = (process.env.CALLMEBOT_PHONE || recipient_phone || '').trim();
  const telegramToken = (process.env.TELEGRAM_BOT_TOKEN || '').trim();
  const telegramChatId = (process.env.TELEGRAM_CHAT_ID || '').trim();

  let status: NotificationLog['status'] = 'prepared_link_only';
  let channel: NotificationLog['channel'] = 'click_to_chat_prepared';
  let note = 'Automatic WhatsApp API not configured in env; order saved to Admin Panel & WhatsApp click-to-chat link prepared.';

  if (cloudToken && phoneId) {
    try {
      const toDigits = recipient_phone.replace(/\D/g, '').replace(/^0/, '92');
      const res = await fetch(`https://graph.facebook.com/v19.0/${phoneId}/messages`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${cloudToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          to: toDigits,
          type: 'text',
          text: { body: content },
        }),
        signal: AbortSignal.timeout(5000),
      });
      if (res.ok) {
        status = 'sent_via_api';
        channel = 'whatsapp_cloud';
        note = 'Sent via official Meta WhatsApp Business Cloud API.';
      } else {
        const errBody = (await res.json().catch(() => null)) as any;
        const errDetail = errBody?.error?.message ? ` (${errBody.error.message})` : '';
        note = `WhatsApp Cloud API returned HTTP ${res.status}${errDetail}`;
      }
    } catch (err: any) {
      note = `WhatsApp Cloud API network error: ${err?.message || 'unknown'}`;
    }
  } else if (recipient === 'admin' && callMeBotKey && callMeBotPhone) {
    try {
      const cleanPhone = callMeBotPhone.replace(/\D/g, '').replace(/^0/, '92');
      const url = `https://api.callmebot.com/whatsapp.php?phone=${encodeURIComponent(cleanPhone)}&text=${encodeURIComponent(content)}&apikey=${encodeURIComponent(callMeBotKey)}`;
      const res = await fetch(url, { method: 'GET', signal: AbortSignal.timeout(5000) });
      if (res.ok) {
        status = 'sent_via_api';
        channel = 'whatsapp_cloud';
        note = 'Sent automatically to owner WhatsApp via CallMeBot.';
      } else {
        note = `CallMeBot WhatsApp returned HTTP ${res.status}`;
      }
    } catch (err: any) {
      note = `CallMeBot WhatsApp network error: ${err?.message || 'unknown'}`;
    }
  }

  // Optional parallel Telegram bot alert for owner (never fails order creation)
  if (recipient === 'admin' && telegramToken && telegramChatId) {
    try {
      const tgRes = await fetch(`https://api.telegram.org/bot${telegramToken}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: telegramChatId, text: content }),
        signal: AbortSignal.timeout(5000),
      });
      if (tgRes.ok && status !== 'sent_via_api') {
        status = 'sent_via_api';
        channel = 'sms_webhook';
        note = 'Sent automatically via Telegram Bot.';
      }
    } catch {}
  }

  const log: NotificationLog = {
    id: `notif-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    channel,
    recipient,
    recipient_phone,
    order_id: order.id,
    message_content: content,
    status,
    timestamp: new Date().toISOString(),
    note,
  };

  notificationLogs.unshift(log);
  if (notificationLogs.length > 100) notificationLogs.pop();

  return log;
}

export function getNotificationLogs(): NotificationLog[] {
  return notificationLogs;
}
