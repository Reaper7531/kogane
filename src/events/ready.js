const { ActivityType, Events } = require("discord.js");
module.exports = {
  name: Events.ClientReady,
  once: true,
  execute(client) {
    console.log(
      `━━> Bot Context Initialized. Authenticated as ${client.user.tag}`,
    );
    client.user.setActivity("Glorifying our great lord and savior Kenjaku", {
      type: ActivityType.Competing,
    });
  },
};
