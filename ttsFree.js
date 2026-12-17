import gtts from "google-tts-api";
import axios from "axios";
import fs from "fs";

/* ===== TIL ANIQLASH ===== */
function detectLang(text) {
  if (/[а-яА-Я]/.test(text)) return "ru";
  if (/[a-zA-Z]/.test(text)) return "en";
  return "uz";
}

/* ===== UZB NORMALIZATSIYA ===== */
function uzbNormalize(text) {
  return text
    .replace(/o‘/g, "o")
    .replace(/g‘/g, "g")
    .replace(/O‘/g, "O")
    .replace(/G‘/g, "G")
    .replace(/sh/g, "sh")
    .replace(/ch/g, "ch")
    .replace(/ng/g, "ng");
}

/* ===== MATNNI YUMSHATISH ===== */
function humanize(text) {
  return text
    .replace(/\n+/g, ". ")
    .replace(/\s+/g, " ")
    .trim();
}

/* ===== MATNNI BO‘LIB TASHLASH ===== */
function splitText(text, maxLength = 180) {
  const parts = [];
  let current = "";

  for (const word of text.split(" ")) {
    if ((current + " " + word).length > maxLength) {
      parts.push(current.trim());
      current = word;
    } else {
      current += " " + word;
    }
  }

  if (current.trim()) parts.push(current.trim());
  return parts;
}

/* ===== ASOSIY TTS ===== */
export async function handleText(text, chatId, bot, opts = {}) {
  try {
    if (!opts.fast) {
      await new Promise(r => setTimeout(r, 1000));
    }

    // 🔹 TIL ANIQLANADI
    const lang = detectLang(text);

    // 🔹 AGAR UZB BO‘LSA — NORMALIZATSIYA
    if (lang === "uz") {
      text = uzbNormalize(text);
    }

    text = humanize(text);
    const parts = splitText(text);

    for (let i = 0; i < parts.length; i++) {
      const url = gtts.getAudioUrl(parts[i], {
        // 🔥 UZ → RU OVOZ (WORKAROUND)
        lang: lang === "uz" ? "ru" : lang,
        slow: false,
        host: "https://translate.google.com",
      });

      const path = `temp/free_${chatId}_${i}.mp3`;

      const res = await axios.get(url, { responseType: "stream" });

      await new Promise((resolve, reject) => {
        const stream = fs.createWriteStream(path);
        res.data.pipe(stream);
        stream.on("finish", resolve);
        stream.on("error", reject);
      });

      await bot.sendAudio(chatId, path);
      fs.unlinkSync(path);
    }

  } catch (err) {
    console.error("TTS ERROR:", err);
    bot.sendMessage(chatId, "❌ Audio chiqarishda xato");
  }
}
