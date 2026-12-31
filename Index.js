const TOKEN =
  process.env.TELEGRAM_BOT_TOKEN ||
  process.env.BOT_TOKEN ||
  process.env.TELEGRAM_TOKEN ||
  process.env.TOKEN;

const API = `https://api.telegram.org/bot${TOKEN}`;

const HOURS = "ሙና ቡና ቤት ከጠዋቱ ሁለት ሰዓት እስከ ምሽቱ አሥራ ሁለት ሰዓት ክፍት ነው።";
const PRICE = "ማኪያቶ 180 ብር ነው።";
const ADDRESS = "ሙና ቡና ቤት ሜክሲኮ ላይ ይገኛል።";
const WELCOME =
  "እንኳን ወደ ሙና ቡና ቤት በደህና መጡ! ስለ ሥራ ሰዓት፣ ዋጋ ወይም አድራሻ ይጠይቁኝ።";
const UNKNOWN = "ይቅርታ፣ አልገባኝም። ስለ ሥራ ሰዓት፣ ዋጋ ወይም አድራሻ ይጠይቁ።";

function pickAnswer(text) {
  const t = text.toLowerCase();
  const has = (words) => words.some((w) => t.includes(w));

  if (t.startsWith("/start")) return WELCOME;
  if (has(["ሰዓት", "ክፍት", "ይከፈታል", "ይዘጋል", "hour", "open", "close"])) return HOURS;
  if (has(["ዋጋ", "ስንት", "ብር", "ማኪያቶ", "price", "cost", "how much"])) return PRICE;
  if (has(["አድራሻ", "የት", "ሜክሲኮ", "where", "address", "location"])) return ADDRESS;
  return UNKNOWN;
}

async function call(method, body) {
  const res = await fetch(`${API}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return res.json();
}

async function main() {
  let offset = 0;
  console.log("Muna bot is polling for updates");

  while (true) {
    try {
      const data = await call("getUpdates", { offset, timeout: 30 });

      if (!data.ok) {
        console.log("Telegram said:", data.description);
        await new Promise((r) => setTimeout(r, 20000));
        continue;
      }

      for (const update of data.result) {
        offset = update.update_id + 1;
        const msg = update.message;
        if (msg && msg.text) {
          await call("sendMessage", {
            chat_id: msg.chat.id,
            text: pickAnswer(msg.text),
          });
        }
      }
    } catch (err) {
      console.log("Error:", err.message);
      await new Promise((r) => setTimeout(r, 5000));
    }
  }
}

main();
