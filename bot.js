import TelegramBot from "node-telegram-bot-api";
import { BOT_TOKEN, ADMIN_ID } from "./config.js";
import { handleText } from "./ttsFree.js";
import { extractTextFromImage } from "./ocr.js";
import { addPremium, removePremium, isPremium } from "./users.js";
import fs from "fs";

const bot = new TelegramBot(BOT_TOKEN, { polling: true });

/* ===== START ===== */
bot.onText(/\/start/, (msg) => {
  bot.sendMessage(
    msg.chat.id,
`🎧 OqiBot

📝 Matn yoki 🖼 Rasm yuboring
🇺🇿 🇷🇺 🇬🇧 o‘qib beraman

💡 O‘zbek tili hozircha beta`
  );
});

/* ===== STATUS ===== */
bot.onText(/\/status/, (msg) => {
  const text = isPremium(msg.chat.id)
    ? "💎 Siz PREMIUM usersiz"
    : "🆓 Siz bepul usersiz";

  bot.sendMessage(msg.chat.id, text);
});

/* ===== ADMIN: PREMIUM BOSHQARUV ===== */
bot.onText(/\/premium (\d+)/, (msg, match) => {
  if (msg.chat.id !== ADMIN_ID) return;

  const userId = Number(match[1]);
  addPremium(userId);

  bot.sendMessage(msg.chat.id, `✅ ${userId} premium qilindi`);
});

bot.onText(/\/unpremium (\d+)/, (msg, match) => {
  if (msg.chat.id !== ADMIN_ID) return;

  const userId = Number(match[1]);
  removePremium(userId);

  bot.sendMessage(msg.chat.id, `❌ ${userId} premium olib tashlandi`);
});

/* ===== MESSAGE HANDLER ===== */
bot.on("message", async (msg) => {
  const chatId = msg.chat.id;

  try {
    const premium = isPremium(chatId);

    /* 🖼 RASM */
    if (msg.photo) {
      const photo = msg.photo.at(-1);
      const filePath = await bot.downloadFile(photo.file_id, "./temp");

      const text = await extractTextFromImage(filePath);
      fs.unlinkSync(filePath);

      if (!text) {
        return bot.sendMessage(chatId, "❌ Rasmda matn topilmadi");
      }

      return await handleText(text, chatId, bot, {
        fast: premium
      });
    }

    /* 📝 TEXT */
    if (msg.text && !msg.text.startsWith("/")) {
      return await handleText(msg.text, chatId, bot, {
        fast: premium
      });
    }

  } catch (e) {
    console.error("BOT ERROR:", e);
    bot.sendMessage(chatId, "❌ Xatolik yuz berdi");
  }
});
