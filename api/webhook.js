
export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).send("Method not allowed");
  }

  // Verify Telegram webhook secret
  if (
    req.headers["x-telegram-bot-api-secret-token"] !==
    process.env.TELEGRAM_SECRET
  ) {
    return res.status(401).send("Unauthorized");
  }

  const message = req.body?.message;

  if (!message) {
    return res.status(200).send("OK");
  }

  const chatId = message.chat.id;

  // Accept only private messages
  if (message.chat.type !== "private") {
    return res.status(200).send("OK");
  }

  const token = process.env.BOT_TOKEN;
  const adminId = process.env.ADMIN_CHAT_ID;

  async function telegram(method, data) {
    return fetch(
      `https://api.telegram.org/bot${token}/${method}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(data)
      }
    );
  }

  // Student starts the bot
  if (message.text === "/start") {
    await telegram("sendMessage", {
      chat_id: chatId,
      text:
        "Welcome to Student ID Collection.\n\n" +
        "Please send your student ID card photo privately."
    });

    return res.status(200).send("OK");
  }

  // Student sends a photo
  if (message.photo) {
    const photo = message.photo[message.photo.length - 1];

    // Forward photo to teacher
    await telegram("sendPhoto", {
      chat_id: adminId,
      photo: photo.file_id,
      caption:
        "Student ID Photo\n" +
        "Student: " + (message.from.first_name || "Unknown") +
        "\nTelegram ID: " + message.from.id
    });

    // Confirm to student
    await telegram("sendMessage", {
      chat_id: chatId,
      text: "Your ID photo has been received successfully."
    });
  }

  return res.status(200).send("OK");
}
