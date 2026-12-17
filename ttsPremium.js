import fs from "fs";
import OpenAI from "openai";
import { OPENAI_API_KEY } from "./config.js";

const openai = new OpenAI({ apiKey: OPENAI_API_KEY });

export async function handlePremiumText(text, chatId, bot) {
  const response = await openai.audio.speech.create({
    model: "gpt-4o-mini-tts",
    voice: "alloy",
    input: text,
  });

  const buffer = Buffer.from(await response.arrayBuffer());
  const path = `temp/premium_${chatId}.mp3`;

  fs.writeFileSync(path, buffer);
  await bot.sendAudio(chatId, path);
  fs.unlinkSync(path);
}
