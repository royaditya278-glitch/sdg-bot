require('dotenv').config();
const express = require('express');
const axios = require('axios');
const MessagingResponse = require('twilio').twiml.MessagingResponse;

const app = express();
app.use(express.urlencoded({ extended: false }));

const sdgData = {
  "13": { title: "Climate Action", keyword: "climate change" },
  "1": { title: "No Poverty", keyword: "poverty" },
  "5": { title: "Gender Equality", keyword: "gender equality" }
};

function getMenu() {
  return `🌍 SDG Bot

Type a number:
1 → Poverty
5 → Gender Equality
13 → Climate

Type MENU anytime`;
}

app.post('/webhook', async (req, res) => {
  const msg = req.body.Body.trim().toUpperCase();
  const twiml = new MessagingResponse();

  if (msg === "HI" || msg === "MENU") {
    twiml.message(getMenu());
    return res.send(twiml.toString());
  }

  if (sdgData[msg]) {
    const sdg = sdgData[msg];

    try {
      const response = await axios.get(
        `https://newsapi.org/v2/everything?q=${sdg.keyword}&apiKey=${process.env.NEWS_API_KEY}`
      );

      const articles = response.data.articles.slice(0, 2);

      let reply = `🌍 SDG ${msg}: ${sdg.title}\n\n`;

      articles.forEach((a, i) => {
        reply += `📰 ${i + 1}. ${a.title}\n`;
      });

      twiml.message(reply);

    } catch {
      twiml.message(`🌍 SDG ${msg}: ${sdg.title}\nDemo news here`);
    }

    return res.send(twiml.toString());
  }

  twiml.message("Type MENU");
  res.send(twiml.toString());
});

app.get('/', (req, res) => {
  res.send("Bot is running");
});

app.listen(3000);