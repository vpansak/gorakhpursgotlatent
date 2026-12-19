export interface BookingEmailParams {
  customerName: string;
  customerEmail: string;
  orderNumber: string;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  ticketNumber: string;
  eventTitle: string;
  eventDate: string;
  startTime: string;
  venueName: string;
  categoryName: string;
  quantity: number;
  totalAmount: number;
  currency?: string;
}

export async function sendBookingConfirmationEmail(params: BookingEmailParams): Promise<{ success: boolean; message?: string }> {
  const verifyUrl = `https://www.gkpgotlatent.in/ticket/verify/${encodeURIComponent(params.ticketNumber)}`;
  const qrImageUrl = `https://quickchart.io/qr?text=${encodeURIComponent(verifyUrl)}&size=260&margin=2&ecLevel=H`;
  const logoUrl = 'https://www.gkpgotlatent.in/logo-transparent.png';

  const body = `Hi ${params.customerName},

Your GGL ticket booking is confirmed successfully.

Ticket ID: ${params.ticketNumber}
Booking ID: ${params.orderNumber}
Event: ${params.eventTitle}
Date: ${params.eventDate}
Time: ${params.startTime}
Venue: ${params.venueName}
Category: ${params.categoryName}
Quantity: ${params.quantity}
Amount Paid: ${params.totalAmount} ${params.currency || 'INR'}

View and download your ticket:
${verifyUrl}

Support: help.gglatent@gmail.com
WhatsApp: +91 84238 58424

Regards,
Gorakhpur's Got Latent Team`;

  const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>Ticket Confirmed | Gorakhpur's Got Latent</title>
</head>
<body style="margin:0;padding:0;background:#08080b;font-family:Arial,Helvetica,sans-serif;color:#fff;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">Your Gorakhpur's Got Latent ticket is confirmed — ${escapeEmailHtml(params.ticketNumber)}</div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%;background:#08080b;">
    <tr>
      <td align="center" style="padding:24px 10px;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:620px;background:#111217;border:1px solid #3b2a08;border-radius:18px;overflow:hidden;">
          <tr>
            <td style="padding:24px 20px;text-align:center;background:linear-gradient(135deg,#120d05,#09090b,#1a0707);">
              <img src="${logoUrl}" alt="Gorakhpur's Got Latent" width="82" style="display:block;width:82px;height:auto;margin:0 auto 10px;border:0;">
              <div style="font-size:12px;letter-spacing:2px;font-weight:800;color:#ffd45a;">GORAKHPUR'S GOT LATENT</div>
              <div style="margin-top:8px;font-size:24px;line-height:30px;font-weight:900;color:#fff;">TICKET CONFIRMED</div>
              <div style="margin-top:5px;font-size:12px;color:#b7b7bd;">Your official admission pass is ready.</div>
            </td>
          </tr>
          <tr>
            <td style="padding:18px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:#090a0e;border:1px solid #d19b25;border-radius:16px;overflow:hidden;">
                <tr>
                  <td style="padding:18px 16px 12px;border-bottom:1px dashed #6d531b;">
                    <div style="font-size:10px;letter-spacing:2px;color:#ffd45a;font-weight:800;">OFFICIAL ADMISSION PASS</div>
                    <div style="margin-top:5px;font-size:20px;font-weight:900;color:#fff;">GORAKHPUR'S <span style="color:#ffd45a;">GOT LATENT</span></div>
                    <div style="margin-top:4px;font-size:10px;color:#8f9199;letter-spacing:1px;">TALENT • COMEDY • ROAST • VIBES</div>
                  </td>
                </tr>
                <tr>
                  <td style="padding:16px;">
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                      <tr>
                        <td valign="top" style="padding-right:12px;">
                          <div style="font-size:9px;color:#8f9199;letter-spacing:1px;">NAME</div>
                          <div style="font-size:14px;font-weight:800;color:#fff;margin-top:3px;">${escapeEmailHtml(params.customerName)}</div>
                          <div style="margin-top:12px;font-size:9px;color:#8f9199;letter-spacing:1px;">TICKET ID</div>
                          <div style="font-size:14px;font-weight:900;color:#ffd45a;margin-top:3px;font-family:monospace;">${escapeEmailHtml(params.ticketNumber)}</div>
                          <div style="margin-top:12px;font-size:9px;color:#8f9199;letter-spacing:1px;">BOOKING ID</div>
                          <div style="font-size:12px;color:#ddd;margin-top:3px;font-family:monospace;word-break:break-all;">${escapeEmailHtml(params.orderNumber)}</div>
                          <div style="margin-top:12px;font-size:9px;color:#8f9199;letter-spacing:1px;">QUANTITY / PAID</div>
                          <div style="font-size:13px;font-weight:800;color:#fff;margin-top:3px;">${escapeEmailHtml(String(params.quantity))} Ticket(s) • ₹${escapeEmailHtml(String(params.totalAmount))}</div>
                        </td>
                        <td width="150" valign="top" align="center" style="padding-left:8px;">
                          <div style="background:#fff;border:3px solid #d19b25;border-radius:12px;padding:7px;display:inline-block;">
                            <img src="${qrImageUrl}" alt="Ticket QR Code" width="130" height="130" style="display:block;width:130px;height:130px;border:0;">
                          </div>
                          <div style="font-size:8px;color:#9a9ca4;letter-spacing:1px;margin-top:7px;">SCAN TO VERIFY</div>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
                <tr>
                  <td style="padding:13px 16px;background:#101116;border-top:1px dashed #6d531b;">
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                      <tr>
                        <td style="font-size:10px;color:#8f9199;">STATUS</td>
                        <td align="right" style="font-size:11px;font-weight:900;color:#55e39b;">PAID • VALID</td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>

              <div style="text-align:center;margin:22px 0 8px;">
                <a href="${verifyUrl}" style="display:inline-block;background:#ffd45a;color:#08080b;text-decoration:none;font-size:13px;font-weight:900;padding:14px 24px;border-radius:10px;">VIEW &amp; DOWNLOAD TICKET</a>
              </div>
              <div style="text-align:center;font-size:11px;line-height:18px;color:#8f9199;">
                Open the button above to view your full ticket and download it as an image.
              </div>
            </td>
          </tr>
          <tr>
            <td style="padding:18px 20px;background:#0c0d10;border-top:1px solid #24252a;text-align:center;">
              <div style="font-size:12px;color:#9b9da5;">Need help?</div>
              <div style="margin-top:5px;font-size:12px;">
                <a href="mailto:help.gglatent@gmail.com" style="color:#ffd45a;text-decoration:none;font-weight:800;">help.gglatent@gmail.com</a>
                &nbsp; • &nbsp;
                <a href="https://wa.me/918423858424" style="color:#ffd45a;text-decoration:none;font-weight:800;">WhatsApp</a>
              </div>
              <div style="margin-top:8px;font-size:10px;color:#666;">© Gorakhpur's Got Latent • Official Ticket Email</div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const adminBody = `New GGL ticket booking confirmed.\n\nTicket ID: ${params.ticketNumber}\nBooking ID: ${params.orderNumber}\nCustomer: ${params.customerName}\nCustomer Email: ${params.customerEmail}\nQuantity: ${params.quantity}\nAmount Paid: ₹${params.totalAmount}\nEvent: ${params.eventTitle}\nDate: ${params.eventDate}\nTime: ${params.startTime}\nVenue: ${params.venueName}\n\nPayment ID: ${params.razorpayPaymentId}\nRazorpay Order ID: ${params.razorpayOrderId}\n\nPlease review this booking in the GGL admin panel.\n\nGorakhpur's Got Latent Admin`;

  const adminResult = await sendPrimitiveAdminEmail(`🎟️ Ticket Booking | ${params.ticketNumber}`, adminBody);
  if (!adminResult.success) console.warn(`Primitive ticket admin delivery failed for ${params.ticketNumber}: ${adminResult.message}`);

  // Nitro sends the customer-facing ticket confirmation.

  if (process.env.NITROSEND_API_KEY) {
    return sendNitrosendEmail(
      params.customerEmail,
      `🎟️ Ticket Confirmed | ${params.ticketNumber} | Gorakhpur's Got Latent`,
      body,
      html
    );
  }

  // Keep the existing EmailJS path as a fallback when Nitro is unavailable.
  const serviceId = process.env.EMAILJS_SERVICE_ID;
  const templateId = process.env.EMAILJS_TEMPLATE_ID;
  const publicKey = process.env.EMAILJS_PUBLIC_KEY;
  const privateKey = process.env.EMAILJS_PRIVATE_KEY;

  if (!serviceId || !templateId || !publicKey || !privateKey) {
    console.warn('⚠️ No ticket email provider is configured.');
    return { success: false, message: 'No ticket email provider configured' };
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://www.gkpgotlatent.in';
  const payload = {
    service_id: serviceId,
    template_id: templateId,
    user_id: publicKey,
    accessToken: privateKey,
    template_params: {
      to_name: params.customerName,
      to_email: params.customerEmail,
      email: params.customerEmail,
      user_email: params.customerEmail,
      reply_to: 'help.gglatent@gmail.com',
      customer_name: params.customerName,
      customer_email: params.customerEmail,
      order_id: params.orderNumber,
      razorpay_order_id: params.razorpayOrderId,
      razorpay_payment_id: params.razorpayPaymentId,
      ticket_id: params.ticketNumber,
      event_name: params.eventTitle,
      event_date: params.eventDate,
      event_time: params.startTime,
      venue: params.venueName,
      ticket_category: params.categoryName,
      quantity: String(params.quantity),
      amount_paid: String(params.totalAmount),
      currency: params.currency || 'INR',
      ticket_verify_url: verifyUrl,
      ticket_download_url: verifyUrl,
      website_url: appUrl,
      subject: `🎟️ Booking Confirmed — Gorakhpur's Got Latent | ${params.eventTitle}`,
      help_email: 'help.gglatent@gmail.com',
      help_whatsapp: '+91 84238 58424',
      instagram_url: 'https://www.instagram.com/gkp_got_latent/',
    },
  };

  try {
    const res = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) return { success: true };
    return { success: false, message: `EmailJS HTTP ${res.status}: ${await res.text()}` };
  } catch (err: any) {
    return { success: false, message: err?.message || 'Network error sending ticket email' };
  }
}

export interface PerformerEmailParams {
  skipAdminNotification?: boolean;
  application_id: string;
  created_at?: string;
  full_name: string;
  age: number | string;
  email: string;
  mobile_number: string;
  whatsapp_number: string;
  call_number?: string;
  alternate_contact?: string;
  city: string;
  performance_category: string;
  performance_title: string;
  performance_description: string;
  performance_type: string;
  performer_count: number | string;
  performance_duration: string;
  performance_language: string;
  special_requirements?: string;
  instagram_url: string;
  youtube_url?: string;
  facebook_url?: string;
  discovery_source?: string;
  additional_message?: string;
  payment_status: string;
  payment_amount: number | string;
  payment_currency?: string;
  order_id: string;
  payment_id: string;
  payment_verified_at: string;
  application_status: string;
  admin_notes?: string;
}

export async function sendPerformerApplicationEmail(params: PerformerEmailParams): Promise<{ success: boolean; message?: string }> {
  if (process.env.NITROSEND_API_KEY) {
    const adminBody = `New Performer Audition Application Received

Application ID: ${params.application_id}
Application Status: ${params.application_status || 'SUBMITTED'}
Submitted At: ${params.created_at || 'N/A'}

Name: ${params.full_name}
Email: ${params.email}
Mobile: ${params.mobile_number}
WhatsApp: ${params.whatsapp_number}
Age: ${params.age}
City / Address: ${params.city || 'N/A'}

Category: ${params.performance_category}
Act Title: ${params.performance_title}
Why Should We Select You?: ${params.additional_message || 'N/A'}
Act Description: ${params.performance_description || 'N/A'}
Performance Type: ${params.performance_type || 'N/A'}
Number of Performers: ${params.performer_count || 1}
Duration: ${params.performance_duration || 'N/A'}
Language: ${params.performance_language || 'N/A'}

Instagram: ${params.instagram_url || 'N/A'}

Payment Status: ${params.payment_status}
Amount: ₹${params.payment_amount || 0}
Order ID: ${params.order_id || 'N/A'}
Payment ID: ${params.payment_id || 'N/A'}

Please review this application in the GGL admin panel.

Gorakhpur's Got Latent Admin`;

    const userBody = `Hi ${params.full_name},

Thank you for applying to Gorakhpur's Got Latent.

Your performer audition application has been received successfully.

Application ID: ${params.application_id}
Status: ${params.application_status || 'SUBMITTED'}

Please keep your Application ID for future communication. If you are shortlisted, the GGL team will contact you through the details provided.

Support: help.gglatent@gmail.com
WhatsApp: +91 84238 58424

Regards,
Gorakhpur's Got Latent Team`;

    const sendEmailJsFallback = async (to: string, subject: string, message: string) => {
      const serviceId = process.env.EMAILJS_SERVICE_ID;
      const templateId = process.env.EMAILJS_TEMPLATE_ID;
      const publicKey = process.env.EMAILJS_PUBLIC_KEY;
      const privateKey = process.env.EMAILJS_PRIVATE_KEY;
      if (!serviceId || !templateId || !publicKey || !privateKey) {
        return { success: false, message: 'EmailJS fallback credentials not configured' };
      }
      try {
        const res = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            service_id: serviceId,
            template_id: templateId,
            user_id: publicKey,
            accessToken: privateKey,
            template_params: {
              to_email: to, email: to, user_email: to, to_name: params.full_name,
              name: params.full_name, full_name: params.full_name,
              application_id: params.application_id, app_id: params.application_id,
              application_status: params.application_status || 'SUBMITTED',
              status: params.application_status || 'SUBMITTED', subject, message,
              help_email: 'help.gglatent@gmail.com', support_email: 'help.gglatent@gmail.com',
              help_whatsapp: '+91 84238 58424', whatsapp: '+91 84238 58424',
              instagram_url: 'https://www.instagram.com/gkp_got_latent/',
            },
          }),
        });
        return res.ok ? { success: true } : { success: false, message: `EmailJS HTTP ${res.status}` };
      } catch (err: any) {
        return { success: false, message: err?.message || 'EmailJS fallback failed' };
      }
    };

    const adminResult = params.skipAdminNotification ? {success:true} : await sendPrimitiveAdminEmail(`🎤 Performer Application | ${params.application_id}`, adminBody);
    if (!adminResult.success) console.warn(`Primitive admin delivery failed for ${params.application_id}: ${adminResult.message}`);

    let applicantResult: { success: boolean; message?: string } = { success: false, message: 'Applicant email not attempted' };
    if (params.email.toLowerCase() !== 'alooksingh1@gmail.com') {
      applicantResult = await sendNitrosendEmail(params.email, `🎤 GGL Performer Application Received | ${params.application_id}`, userBody);

      // If Nitrosend cannot admit the applicant message, use the existing
      // EmailJS applicant configuration as a delivery fallback.
      if (!applicantResult.success) {
        const serviceId = process.env.EMAILJS_SERVICE_ID;
        const templateId = process.env.EMAILJS_TEMPLATE_ID;
        const publicKey = process.env.EMAILJS_PUBLIC_KEY;
        const privateKey = process.env.EMAILJS_PRIVATE_KEY;

        if (serviceId && templateId && publicKey && privateKey) {
          try {
            const fallbackRes = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                service_id: serviceId,
                template_id: templateId,
                user_id: publicKey,
                accessToken: privateKey,
                template_params: {
                  to_email: params.email,
                  email: params.email,
                  user_email: params.email,
                  to_name: params.full_name,
                  full_name: params.full_name,
                  name: params.full_name,
                  application_id: params.application_id,
                  app_id: params.application_id,
                  application_status: params.application_status || 'SUBMITTED',
                  status: params.application_status || 'SUBMITTED',
                  subject: `🎤 GGL Performer Application Received | ${params.application_id}`,
                  message: userBody,
                  help_email: 'help.gglatent@gmail.com',
                  support_email: 'help.gglatent@gmail.com',
                  help_whatsapp: '+91 84238 58424',
                  whatsapp: '+91 84238 58424',
                  instagram_url: 'https://www.instagram.com/gkp_got_latent/',
                },
              }),
            });
            if (fallbackRes.ok) {
              applicantResult = { success: true };
              console.log(`📧 EmailJS fallback: applicant email sent to ${params.email}`);
            } else {
              applicantResult = { success: false, message: `EmailJS fallback HTTP ${fallbackRes.status}` };
            }
          } catch (err: any) {
            applicantResult = { success: false, message: err?.message || 'EmailJS fallback failed' };
          }
        }
      }
    }

    return (adminResult.success || applicantResult.success)
      ? { success: true }
      : { success: false, message: [adminResult.message, applicantResult.message].filter(Boolean).join(' | ') };
  }

  // Credentials for Admin Notification Email (vpansak / template_b3h1egs)
  const adminServiceId = process.env.EMAILJS_PERFORMER_SERVICE_ID;
  const adminTemplateId = process.env.EMAILJS_PERFORMER_TEMPLATE_ID;
  const adminPublicKey = process.env.EMAILJS_PERFORMER_PUBLIC_KEY;
  const adminPrivateKey = process.env.EMAILJS_PERFORMER_PRIVATE_KEY;

  // Credentials for Applicant Welcome / Confirmation Email (service_15li5i6 / template_41t6fmb)
  const userServiceId = process.env.EMAILJS_SERVICE_ID;
  const userTemplateId = process.env.EMAILJS_TEMPLATE_ID;
  const userPublicKey = process.env.EMAILJS_PUBLIC_KEY;
  const userPrivateKey = process.env.EMAILJS_PRIVATE_KEY;

  if (!adminServiceId || !adminTemplateId || !adminPublicKey || !adminPrivateKey || !userServiceId || !userTemplateId || !userPublicKey || !userPrivateKey) {
    console.warn('⚠️ Performer EmailJS credentials are not fully configured.');
    return { success: false, message: 'EmailJS performer credentials not configured' };
  }

  // Format social URLs with "Not Provided" fallback for optional ones
  const youtubeUrlFormatted = (params.youtube_url && params.youtube_url.trim()) ? params.youtube_url.trim() : 'Not Provided';
  const facebookUrlFormatted = (params.facebook_url && params.facebook_url.trim()) ? params.facebook_url.trim() : 'Not Provided';
  const specialReqFormatted = (params.special_requirements && params.special_requirements.trim()) ? params.special_requirements.trim() : 'Not Provided';
  const addMsgFormatted = (params.additional_message && params.additional_message.trim()) ? params.additional_message.trim() : 'Not Provided';
  const callNumFormatted = params.call_number || params.alternate_contact || params.mobile_number || 'N/A';

  const summaryMessage = `🎤 NEW PERFORMER AUDITION APPLICATION RECEIVED!

🆔 Application ID: ${params.application_id}
👤 Performer Name: ${params.full_name}
📱 Mobile Number: ${params.mobile_number}
💬 WhatsApp Number: ${params.whatsapp_number}
📧 Performer Email: ${params.email}
🎂 Age: ${params.age || 'N/A'}
📍 City: ${params.city}
📸 Instagram: ${params.instagram_url}

🎭 Performance Category: ${params.performance_category}
🎵 Act Title: ${params.performance_title}
📝 Act Details: ${params.performance_description}
⌛ Duration: ${params.performance_duration || 'N/A'}

💰 Payment Status: ${params.payment_status} (Amount: ₹${params.payment_amount || 0})
--------------------------------------------------
Gorakhpur's Got Latent Admin Notification System`;

  let adminSuccess = false;
  let userSuccess = false;
  let lastError = '';

  const headers = {
    'Content-Type': 'application/json',
    'Origin': 'https://gorakhpursgotlatent.vercel.app',
    'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  };

  // 1. DISPATCH TO ADMIN (alooksingh1@gmail.com) -> New Performer Application Notification Template (template_b3h1egs)
  try {
    const adminPayload = {
      service_id: adminServiceId,
      template_id: adminTemplateId,
      user_id: adminPublicKey,
      accessToken: adminPrivateKey,
      template_params: {
        to_email: 'alooksingh1@gmail.com',
        to_name: 'Gorakhpur’s Got Latent Admin Team',
        admin_email: 'alooksingh1@gmail.com',
        email: 'alooksingh1@gmail.com',
        user_email: 'alooksingh1@gmail.com',
        customer_email: 'alooksingh1@gmail.com',
        performer_email: params.email,
        applicant_email: params.email,
        reply_to: params.email,
        subject: `🎤 GGL Performer Application | ${params.application_id} | ${params.full_name}`,
        application_id: params.application_id,
        created_at: params.created_at || new Date().toISOString(),
        application_status: params.application_status,
        full_name: params.full_name,
        name: params.full_name,
        customer_name: params.full_name,
        age: String(params.age || 'N/A'),
        mobile_number: params.mobile_number,
        whatsapp_number: params.whatsapp_number,
        call_number: callNumFormatted,
        alternate_contact: callNumFormatted,
        city: params.city,
        performance_category: params.performance_category,
        performance_title: params.performance_title,
        performance_description: params.performance_description,
        performance_type: params.performance_type || 'Solo',
        performer_count: String(params.performer_count || 1),
        performance_duration: params.performance_duration || 'N/A',
        performance_language: params.performance_language || 'Hindi / English',
        special_requirements: specialReqFormatted,
        instagram_url: params.instagram_url,
        youtube_url: youtubeUrlFormatted,
        facebook_url: facebookUrlFormatted,
        discovery_source: params.discovery_source || 'Not Provided',
        additional_message: addMsgFormatted,
        payment_status: params.payment_status,
        payment_amount: String(params.payment_amount || 0),
        payment_currency: params.payment_currency || 'INR',
        razorpay_order_id: params.order_id || 'N/A',
        razorpay_payment_id: params.payment_id || 'N/A',
        payment_verified_at: params.payment_verified_at || new Date().toISOString(),
        admin_notes: params.admin_notes || '',
        message: summaryMessage,
        instagram_handle: '@gkp_got_latent',
        official_instagram: 'https://www.instagram.com/gkp_got_latent/',
      },
    };

    const resAdmin = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      headers,
      body: JSON.stringify(adminPayload),
    });

    if (resAdmin.ok) {
      console.log(`📧 EmailJS: Admin notification email sent successfully to alooksingh1@gmail.com`);
      adminSuccess = true;
    } else {
      const errText = await resAdmin.text();
      console.error(`❌ EmailJS Error sending to admin (${resAdmin.status}): ${errText}`);
      lastError = `Admin email HTTP ${resAdmin.status}: ${errText}`;
    }
  } catch (err: any) {
    console.error('❌ EmailJS Exception sending to admin:', err);
    lastError = err.message;
  }

  // 2. DISPATCH TO APPLICANT (params.email) -> Welcome / Application Received Template (template_41t6fmb)
  const applicantEmail = (params.email || '').trim();
  if (applicantEmail && applicantEmail.includes('@') && applicantEmail.toLowerCase() !== 'alooksingh1@gmail.com') {
    try {
      const userPayload = {
        service_id: userServiceId,
        template_id: userTemplateId,
        user_id: userPublicKey,
        accessToken: userPrivateKey,
        template_params: {
          to_email: applicantEmail,
          to_name: params.full_name || 'Performer Applicant',
          full_name: params.full_name || 'Performer Applicant',
          name: params.full_name || 'Performer Applicant',
          customer_name: params.full_name || 'Performer Applicant',
          user_name: params.full_name || 'Performer Applicant',
          performer_name: params.full_name || 'Performer Applicant',
          applicant_name: params.full_name || 'Performer Applicant',
          user_full_name: params.full_name || 'Performer Applicant',
          performer_full_name: params.full_name || 'Performer Applicant',
          display_name: params.full_name || 'Performer Applicant',
          first_name: (params.full_name || 'Performer').split(' ')[0],
          Name: params.full_name || 'Performer Applicant',
          FullName: params.full_name || 'Performer Applicant',
          UserName: params.full_name || 'Performer Applicant',
          PerformerName: params.full_name || 'Performer Applicant',
          ApplicantName: params.full_name || 'Performer Applicant',
          CustomerName: params.full_name || 'Performer Applicant',
          email: applicantEmail,
          user_email: applicantEmail,
          customer_email: applicantEmail,
          reply_to: 'alooksingh1@gmail.com',
          subject: `🎟️ Welcome to Gorakhpur’s Got Latent | Performer Application ${params.application_id}`,
          application_id: params.application_id,
          app_id: params.application_id,
          order_id: params.application_id,
          ticket_id: params.application_id,
          Application_ID: params.application_id,
          App_ID: params.application_id,
          talent_category: params.performance_category,
          performance_category: params.performance_category,
          category: params.performance_category,
          ticket_category: params.performance_category,
          Talent_Category: params.performance_category,
          Performance_Category: params.performance_category,
          city: params.city,
          venue: params.city,
          location: params.city,
          City: params.city,
          application_status: params.application_status || 'SUBMITTED',
          status: params.application_status || 'SUBMITTED',
          payment_status: params.payment_status || 'SUBMITTED',
          Application_Status: params.application_status || 'SUBMITTED',
          Status: params.application_status || 'SUBMITTED',
          mobile_number: params.mobile_number,
          mobile: params.mobile_number,
          phone: params.mobile_number,
          created_at: params.created_at || new Date().toISOString(),
          help_email: 'help.gglatent@gmail.com',
          support_email: 'help.gglatent@gmail.com',
          contact_email: 'help.gglatent@gmail.com',
          Email: 'help.gglatent@gmail.com',
          Help_Email: 'help.gglatent@gmail.com',
          Support_Email: 'help.gglatent@gmail.com',
          help_whatsapp: '+91 84238 58424',
          support_whatsapp: '+91 84238 58424',
          whatsapp: '+91 84238 58424',
          WhatsApp: '+91 84238 58424',
          Help_WhatsApp: '+91 84238 58424',
          Support_WhatsApp: '+91 84238 58424',
          helpline: '+91 84238 58424',
          instagram_handle: '@gkp_got_latent',
          instagram_url: 'https://www.instagram.com/gkp_got_latent/',
          official_instagram: 'https://www.instagram.com/gkp_got_latent/',
          Helpline: '+91 84238 58424',
        },
      };

      const resUser = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
        method: 'POST',
        headers,
        body: JSON.stringify(userPayload),
      });

      if (resUser.ok) {
        console.log(`📧 EmailJS: Performer welcome email sent successfully to ${applicantEmail}`);
        userSuccess = true;
      } else {
        const errText = await resUser.text();
        console.error(`❌ EmailJS Error sending welcome email to applicant ${applicantEmail} (${resUser.status}): ${errText}`);
      }
    } catch (err: any) {
      console.error(`❌ EmailJS Exception sending welcome email to ${applicantEmail}:`, err);
    }
  }

  return (adminSuccess || userSuccess) ? { success: true } : { success: false, message: lastError };
}

export interface AdminOtpEmailParams {
  toEmail: string;
  otp: string;
}

/**
 * Send secure 6-digit OTP to authorized admin email address using EmailJS
 */
export async function sendAdminLoginOtpEmail(params: AdminOtpEmailParams): Promise<{ success: boolean; message?: string }> {
  const { toEmail, otp } = params;
  const otpBody = `GORAKHPUR'S GOT LATENT — ADMIN PORTAL\n\nVerification requested for: ${toEmail}\n\nYOUR 6-DIGIT VERIFICATION CODE:\n${otp}\n\nThis code will expire in 5 minutes. If you did not request this code, please ignore this email.`;
  const otpHtml = `<div style="background:#08090d;color:#fff;padding:24px;font-family:Arial,sans-serif;border-radius:16px;max-width:500px;border:1px solid #d19b25;">
    <h2 style="color:#ffd45a;margin-top:0;">GORAKHPUR'S GOT LATENT</h2>
    <h3 style="color:#fff;">ADMIN PORTAL VERIFICATION CODE</h3>
    <p style="color:#aaa;font-size:14px;">Verification requested for: <strong>${escapeEmailHtml(toEmail)}</strong></p>
    <div style="background:#111217;border:2px border #ffd45a;padding:16px;text-align:center;font-size:32px;font-weight:900;letter-spacing:6px;color:#ffd45a;border-radius:12px;margin:20px 0;">${otp}</div>
    <p style="color:#888;font-size:12px;">This verification code expires in 5 minutes.</p>
  </div>`;

  // Prefer AgentMail for administrator verification messages.
  const agentMailKey = process.env.AGENTMAIL_API_KEY;
  const agentMailInbox = process.env.AGENTMAIL_INBOX_ID;
  if (agentMailKey && agentMailInbox) {
    try {
      const response = await fetch(
        `https://api.agentmail.to/v0/inboxes/${encodeURIComponent(agentMailInbox)}/messages/send`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${agentMailKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            to: toEmail,
            subject: 'GGL Admin Verification Code',
            text: otpBody,
            html: otpHtml,
          }),
          signal: AbortSignal.timeout(10000),
        }
      );
      if (response.ok) return { success: true };
      console.warn('AgentMail admin OTP delivery failed:', response.status);
    } catch {
      console.warn('AgentMail admin OTP request failed.');
    }
  }

  // Prefer dedicated OTP EmailJS settings; fall back to the site's general EmailJS
  // settings so OTP delivery still works when only the standard provider is configured.
  const serviceId = process.env.EMAILJS_OTP_SERVICE_ID || process.env.EMAILJS_SERVICE_ID;
  const templateId = process.env.EMAILJS_OTP_TEMPLATE_ID || process.env.EMAILJS_TEMPLATE_ID;
  const publicKey = process.env.EMAILJS_OTP_PUBLIC_KEY || process.env.EMAILJS_PUBLIC_KEY;
  const privateKey = process.env.EMAILJS_OTP_PRIVATE_KEY || process.env.EMAILJS_PRIVATE_KEY;

  if (!serviceId || !templateId || !publicKey || !privateKey) {
    // If EmailJS credentials are missing but Primitive tried above or emergency fallback
    console.warn('⚠️ Admin OTP EmailJS credentials missing (OTP-specific and general fallback settings).');
    return { success: false, message: 'EmailJS OTP credentials not configured' };
  }

  const templateParams = {
    to_email: toEmail,
    email: toEmail,
    user_email: toEmail,
    customer_email: toEmail,
    reply_to: toEmail,
    to_name: 'Administrator',
    otp: otp,
    verification_code: otp,
    subject: `GORAKHPUR’S GOT LATENT — Admin Verification Code: ${otp}`,
    title: "GORAKHPUR'S GOT LATENT",
    heading: 'ADMIN PORTAL',
    system_name: "GORAKHPUR'S GOT LATENT ADMIN PORTAL",
    message: otpBody,
  };

  const payload = {
    service_id: serviceId,
    template_id: templateId,
    user_id: publicKey,
    accessToken: privateKey,
    template_params: templateParams,
  };

  try {
    const res = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Origin': 'https://gorakhpursgotlatent.vercel.app',
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      console.log(`📧 EmailJS: Admin OTP sent successfully to ${toEmail}`);
      return { success: true };
    }

    const errText = await res.text();
    console.warn(`⚠️ Primary EmailJS failed (${res.status}): ${errText}.`);
    return { success: false, message: errText };
  } catch (err: any) {
    console.error('❌ EmailJS OTP exception:', err);
    return { success: false, message: err.message || 'Network error sending OTP' };
  }
}


export interface GenericApplicationEmailParams {
  applicationType: 'GUEST' | 'SPONSOR' | 'TEAM';
  applicationId: string;
  name: string;
  email: string;
  mobile?: string;
  summary?: string;
}

function escapeEmailHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

export async function sendPrimitiveAdminEmail(subject: string, body: string, html?: string): Promise<{ success: boolean; message?: string }> {
  const apiKey = process.env.PRIMITIVE_API_KEY;
  const from = process.env.PRIMITIVE_FROM_EMAIL || 'agent@raw-trout.primitive.email';
  if (!apiKey) return { success: false, message: 'PRIMITIVE_API_KEY not configured' };
  try {
    const response = await fetch('https://api.primitive.dev/v1/send-mail', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json', 'Idempotency-Key': `ggl-admin-${Date.now()}-${Math.random().toString(36).slice(2, 10)}` },
      body: JSON.stringify({ from, to: 'alooksingh1@gmail.com', reply_to: 'help.gglatent@gmail.com', subject, body_text: body, ...(html ? { body_html: html } : {}), wait: true, wait_timeout_ms: 10000, tags: [{ name: 'source', value: 'ggl-website' }, { name: 'recipient', value: 'admin' }] }),
    });
    const data = await response.json().catch(() => null);
    if (!response.ok) return { success: false, message: `Primitive HTTP ${response.status}: ${JSON.stringify(data)}` };
    return { success: true };
  } catch (err: any) {
    return { success: false, message: err?.message || 'Primitive admin email failed' };
  }
}

export async function sendNitrosendEmail(to: string, subject: string, body: string, htmlOverride?: string, stableIdempotencyKey?: string): Promise<{ success: boolean; message?: string }> {
  const apiKey = process.env.NITROSEND_API_KEY;
  if (!apiKey) return { success: false, message: 'NITROSEND_API_KEY not configured' };

  const logoUrl = 'https://www.gkpgotlatent.in/logo-transparent.png';

  // One consistent, responsive HTML design for every Nitrosend email.
  // The source body stays plain text for deliverability/fallbacks, while the
  // HTML version turns headings and "Label: value" lines into a clean card.
  const bodyLines = body.split(/\r?\n/);
  const firstNonEmpty = bodyLines.findIndex(line => line.trim().length > 0);
  const heading = firstNonEmpty >= 0 ? bodyLines[firstNonEmpty].trim() : "Gorakhpur's Got Latent";
  const contentLines = firstNonEmpty >= 0 ? bodyLines.slice(firstNonEmpty + 1) : [];

  const contentHtml = contentLines.map(line => {
    const trimmed = line.trim();
    if (!trimmed) return '<div style="height:8px;line-height:8px;">&nbsp;</div>';

    const match = trimmed.match(/^([^:]{1,45}):\s*(.*)$/);
    if (match) {
      const label = escapeEmailHtml(match[1]);
      const value = escapeEmailHtml(match[2]);
      return `<div style="margin:0 0 8px;padding:10px 12px;background:#fafafa;border:1px solid #eeeeee;border-radius:8px;">
        <div style="font-size:11px;line-height:16px;color:#777;text-transform:uppercase;letter-spacing:.5px;font-weight:700;">${label}</div>
        <div style="margin-top:2px;font-size:14px;line-height:21px;color:#1f1f1f;word-break:break-word;overflow-wrap:anywhere;">${value || '—'}</div>
      </div>`;
    }

    const escaped = escapeEmailHtml(trimmed);
    const emphasized = escaped.startsWith('Please ') || escaped.startsWith('Thank you') || escaped.startsWith('Our team');
    return `<p style="margin:0 0 10px;font-size:14px;line-height:22px;color:#333;">${emphasized ? `<strong>${escaped}</strong>` : escaped}</p>`;
  }).join('');

  const defaultHtml = `<!doctype html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="color-scheme" content="dark">
  <title>${escapeEmailHtml(subject)}</title>
</head>
<body style="margin:0;padding:0;background:#08090d;font-family:Arial,Helvetica,sans-serif;color:#f7f7f7;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${escapeEmailHtml(subject)}</div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="width:100%;background:#08090d;">
    <tr>
      <td align="center" style="padding:18px 8px;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;background:#101116;border:1px solid #30240d;border-radius:18px;overflow:hidden;">
          <tr>
            <td style="padding:24px 18px 20px;text-align:center;background:#0d0d10;border-bottom:1px solid #3a2b0e;">
              <img src="${logoUrl}" alt="Gorakhpur's Got Latent logo" width="92" style="display:block;width:92px;max-width:92px;height:auto;margin:0 auto 12px;border:0;">
              <div style="font-size:11px;line-height:16px;letter-spacing:2px;color:#f2c14e;font-weight:800;">GORAKHPUR'S GOT LATENT</div>
              <div style="margin-top:8px;font-size:10px;line-height:15px;letter-spacing:1.2px;color:#8e9099;text-transform:uppercase;">RAW TALENT • REAL REACTIONS • ONE BIG STAGE</div>
            </td>
          </tr>
          <tr>
            <td style="padding:22px 18px 8px;">
              <div style="display:inline-block;padding:5px 9px;border:1px solid #6e4f10;border-radius:999px;background:#1a1408;color:#f2c14e;font-size:9px;line-height:12px;font-weight:800;letter-spacing:1px;text-transform:uppercase;">OFFICIAL COMMUNICATION</div>
              <div style="margin-top:12px;font-size:23px;line-height:29px;font-weight:900;color:#ffffff;">${escapeEmailHtml(heading)}</div>
              <div style="margin-top:7px;font-size:13px;line-height:20px;color:#a9abb3;">Gorakhpur's Got Latent • Official Update</div>
            </td>
          </tr>
          <tr>
            <td style="padding:12px 18px 22px;">
              <div style="background:#0a0b0f;border:1px solid #292b32;border-radius:14px;padding:14px 12px;">
                ${contentHtml}
              </div>
            </td>
          </tr>
          <tr>
            <td style="padding:0 18px 22px;text-align:center;">
              <a href="https://www.gkpgotlatent.in/" style="display:inline-block;min-width:190px;box-sizing:border-box;background:#f2c14e;color:#090a0d;text-decoration:none;font-size:13px;line-height:18px;font-weight:900;padding:13px 20px;border-radius:10px;">OPEN GGL WEBSITE</a>
            </td>
          </tr>
          <tr>
            <td style="padding:18px;background:#0b0c0f;border-top:1px solid #25262c;text-align:center;">
              <div style="font-size:12px;line-height:19px;color:#9b9da5;">Need help?</div>
              <div style="margin-top:3px;font-size:12px;line-height:19px;">
                <a href="mailto:help.gglatent@gmail.com" style="color:#f2c14e;text-decoration:none;font-weight:800;">help.gglatent@gmail.com</a>
              </div>
              <div style="margin-top:5px;font-size:12px;line-height:19px;color:#777a83;">WhatsApp: +91 84238 58424</div>
              <div style="margin-top:8px;font-size:11px;line-height:18px;">
                <a href="https://www.gkpgotlatent.in/" style="color:#d7d8dc;text-decoration:none;">Website</a>
                <span style="color:#555;"> &nbsp;•&nbsp; </span>
                <a href="https://www.instagram.com/gkp_got_latent/" style="color:#d7d8dc;text-decoration:none;">Instagram</a>
                <span style="color:#555;"> &nbsp;•&nbsp; </span>
                <a href="https://wa.me/918423858424" style="color:#d7d8dc;text-decoration:none;">WhatsApp</a>
              </div>
              <div style="margin-top:10px;font-size:9px;line-height:15px;color:#62646c;">© Gorakhpur's Got Latent • Official Email</div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const html = htmlOverride || defaultHtml;

  try {
    const idempotencyKey = stableIdempotencyKey || `ggl-${Date.now()}-${crypto.randomUUID()}`;
    const res = await fetch('https://api.nitrosend.com/v1/my/messages', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'Idempotency-Key': idempotencyKey,
      },
      body: JSON.stringify({ channel: 'email', to, subject, html, body }),
    });

    if (res.ok) return { success: true };
    const errorText = await res.text();

    // Nitrosend may temporarily defer admission (503), sometimes returning a
    // retry_at timestamp. Respect that hint when it is short enough to wait for,
    // then retry the same idempotent request a few times with backoff.
    if (res.status === 503) {
      let retryAtMs = 0;
      try {
        const parsed = JSON.parse(errorText);
        if (parsed?.retry_at) {
          const t = Date.parse(parsed.retry_at);
          if (Number.isFinite(t)) retryAtMs = t;
        }
      } catch {}

      // Nitrosend can defer admission for close to a minute while it gathers
      // delivery evidence. Follow retry_at instead of failing too early.
      const delays = [8000, 16000, 24000];
      for (let attempt = 0; attempt < delays.length; attempt++) {
        const backoffMs = delays[attempt];
        const hintedWait = retryAtMs ? Math.max(0, retryAtMs - Date.now()) : 0;
        const waitMs = Math.min(Math.max(backoffMs, hintedWait), 45000);
        await new Promise(resolve => setTimeout(resolve, waitMs));

        const retry = await fetch('https://api.nitrosend.com/v1/my/messages', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
            'Idempotency-Key': idempotencyKey,
          },
          body: JSON.stringify({ channel: 'email', to, subject, html, body }),
        });

        if (retry.ok) return { success: true };

        const retryText = await retry.text();
        console.error(`❌ Nitrosend retry ${attempt + 1} error:`, retry.status, retryText);
        if (retry.status !== 503) {
          return { success: false, message: `Nitrosend HTTP ${retry.status}: ${retryText}` };
        }

        retryAtMs = 0;
        try {
          const retryParsed = JSON.parse(retryText);
          if (retryParsed?.retry_at) {
            const t = Date.parse(retryParsed.retry_at);
            if (Number.isFinite(t)) retryAtMs = t;
          }
        } catch {}
      }

      return { success: false, message: `Nitrosend HTTP 503: ${errorText}` };
    }
    console.error('❌ Nitrosend error:', res.status, errorText);
    return { success: false, message: `Nitrosend HTTP ${res.status}: ${errorText}` };
  } catch (err: any) {
    console.error('❌ Nitrosend exception:', err);
    return { success: false, message: err?.message || 'Nitrosend network error' };
  }
}

export async function sendGenericApplicationEmails(params: GenericApplicationEmailParams): Promise<{ success: boolean; message?: string }> {
  const adminSubject = `GGL ${params.applicationType} Application | ${params.applicationId} | ${params.name}`;
  const userSubject = `GGL Application Received | ${params.applicationId}`;

  const adminBody = `A new ${params.applicationType.toLowerCase()} application has been submitted.

Application ID: ${params.applicationId}
Name: ${params.name}
Email: ${params.email}
Mobile: ${params.mobile || 'N/A'}

Details:
${params.summary || 'Submitted through the official GGL website.'}

Please review this application in the GGL admin panel.

Gorakhpur's Got Latent Admin`;

  const userBody = `Hi ${params.name},

Thank you for contacting Gorakhpur's Got Latent.

Your ${params.applicationType.toLowerCase()} application has been received successfully.

Application ID: ${params.applicationId}
Status: SUBMITTED

Our team will review the information and contact you if further action is required.

For support:
help.gglatent@gmail.com
WhatsApp: +91 84238 58424

Regards,
Gorakhpur's Got Latent Team`;

  if (process.env.NITROSEND_API_KEY) {
    const sendWithFallback = async (to: string, subject: string, message: string) => {
      const primary = await sendNitrosendEmail(to, subject, message);
      if (primary.success) return primary;

      const serviceId = process.env.EMAILJS_SERVICE_ID;
      const templateId = process.env.EMAILJS_TEMPLATE_ID;
      const publicKey = process.env.EMAILJS_PUBLIC_KEY;
      const privateKey = process.env.EMAILJS_PRIVATE_KEY;
      if (!serviceId || !templateId || !publicKey || !privateKey) return primary;

      try {
        const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            service_id: serviceId,
            template_id: templateId,
            user_id: publicKey,
            accessToken: privateKey,
            template_params: {
              to_email: to, email: to, user_email: to,
              to_name: params.name, name: params.name, customer_name: params.name,
              application_id: params.applicationId, app_id: params.applicationId,
              application_status: 'SUBMITTED', status: 'SUBMITTED',
              subject, message,
              help_email: 'help.gglatent@gmail.com',
              support_email: 'help.gglatent@gmail.com',
              help_whatsapp: '+91 84238 58424',
              instagram_handle: '@gkp_got_latent',
              instagram_url: 'https://www.instagram.com/gkp_got_latent/',
            },
          }),
        });
        if (response.ok) return { success: true };
        return { success: false, message: `Nitrosend failed; EmailJS fallback HTTP ${response.status}` };
      } catch (err: any) {
        return { success: false, message: `Nitrosend failed; EmailJS fallback error: ${err?.message || 'unknown'}` };
      }
    };

    const adminResult = await sendPrimitiveAdminEmail(adminSubject, adminBody);
    const applicantResult = params.email.toLowerCase() !== 'alooksingh1@gmail.com'
      ? await sendNitrosendEmail(params.email, userSubject, userBody)
      : { success: false, message: 'Applicant is admin address' };
    if (!adminResult.success) console.warn(`Primitive admin delivery failed for ${params.applicationId}: ${adminResult.message}`);
    if (!applicantResult.success) console.warn(`Nitrosend applicant delivery failed for ${params.applicationId}: ${applicantResult.message}`);
    const results = [adminResult, applicantResult];
    return results.some(r => r.success)
      ? { success: true }
      : { success: false, message: results.map(r => r.message).filter(Boolean).join(' | ') };
  }

  const serviceId = process.env.EMAILJS_SERVICE_ID;
  const templateId = process.env.EMAILJS_TEMPLATE_ID;
  const publicKey = process.env.EMAILJS_PUBLIC_KEY;
  const privateKey = process.env.EMAILJS_PRIVATE_KEY;

  if (!serviceId || !templateId || !publicKey || !privateKey) {
    return { success: false, message: 'No transactional email provider is configured' };
  }

  const sendEmailJs = async (to: string, subject: string, message: string) => {
    const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        service_id: serviceId,
        template_id: templateId,
        user_id: publicKey,
        accessToken: privateKey,
        template_params: {
          to_email: to,
          email: to,
          user_email: to,
          to_name: params.name,
          customer_name: params.name,
          name: params.name,
          application_id: params.applicationId,
          app_id: params.applicationId,
          application_status: 'SUBMITTED',
          status: 'SUBMITTED',
          subject,
          message,
          help_email: 'help.gglatent@gmail.com',
          support_email: 'help.gglatent@gmail.com',
          help_whatsapp: '+91 84238 58424',
          instagram_handle: '@gkp_got_latent',
          instagram_url: 'https://www.instagram.com/gkp_got_latent/',
        },
      }),
    });
    return response.ok;
  };

  const results = await Promise.all([
    sendEmailJs('alooksingh1@gmail.com', adminSubject, adminBody),
    params.email.toLowerCase() !== 'alooksingh1@gmail.com'
      ? sendEmailJs(params.email, userSubject, userBody)
      : Promise.resolve(false),
  ]);

  return results.some(Boolean) ? { success: true } : { success: false, message: 'EmailJS delivery failed' };
}
