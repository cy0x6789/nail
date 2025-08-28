interface TelegramNotificationData {
  customerName: string;
  customerPhone: string;
  serviceName: string;
  appointmentDate: string;
  appointmentTime: string;
  language: string;
  additionalNotes?: string;
}

export async function sendTelegramNotification(data: TelegramNotificationData): Promise<void> {
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!botToken || !chatId) {
    console.warn("Telegram bot token or chat ID not configured");
    return;
  }

  try {
    const languageFlag = data.language === 'de' ? '🇩🇪' : '🇺🇸';
    const interfaceText = data.language === 'de' ? 'German' : 'English';
    
    const message = `📌 New booking

Name: ${data.customerName}
Phone: ${data.customerPhone}
Service: ${data.serviceName}
Time: ${data.appointmentTime}, ${data.appointmentDate}
${data.additionalNotes ? `Notes: ${data.additionalNotes}` : ''}
(Booked in ${interfaceText} interface ${languageFlag})`;

    const response = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        chat_id: chatId,
        text: message,
        parse_mode: 'HTML',
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error("Failed to send Telegram notification:", errorData);
    } else {
      console.log("Telegram notification sent successfully");
    }
  } catch (error) {
    console.error("Error sending Telegram notification:", error);
  }
}
