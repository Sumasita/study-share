require("dotenv").config();
const { generateQuiz } = require("./Services/aiService");

const sample =
  "DNS (Domain Name System) translates domain names such as example.com into IP addresses. " +
  "A recursive resolver asks root servers, then TLD servers, then authoritative servers. " +
  "Results are cached for a time called TTL to make later lookups faster. " +
  "Common record types are A (IPv4), AAAA (IPv6), MX (mail) and CNAME (alias).";

(async () => {
  console.log("Quiz ban raha hai...");
  const quiz = await generateQuiz({ title: "DNS", category: "Computer Networks", text: sample });
  console.log(JSON.stringify(quiz, null, 2));
})().catch((e) => console.error("Failed:", e.message));