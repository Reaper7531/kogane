const {
  SlashCommandBuilder,
  EmbedBuilder,
  MessageFlags,
} = require("discord.js");
const User = require("../../models/User");
const { getRankName } = require("../../utils/rankCalculator");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("leaderboard")
    .setDescription("View the global rankings of the top 10 Sorcerers.")
    .setDMPermission(true),

  async execute(interaction) {
    // Fetch the top 10 users from the database, sorted by points descending
    const topUsers = await User.find()
      .sort({ points: -1, joinedAt: 1 })
      .limit(10);

    if (topUsers.length === 0) {
      return interaction.reply({
        content:
          "📜 The registry is currently empty. Be the first to play using `/play`!",
        flags: MessageFlags.Ephemeral,
      });
    }

    const embed = new EmbedBuilder()
      .setTitle("🏆 Jujutsu Global Leaderboard")
      .setColor("#FFD700")
      .setDescription("The top 10 strongest sorcerers in the world.");

    let leaderboardText = "";

    topUsers.forEach((user, index) => {
      // Determine if they are the #1 player to pass into our rank calculator
      const isTopOne = index === 0;
      const rankName = getRankName(user.points, isTopOne);

      // Assign medals for the top 3
      let medal = "🏅";
      if (index === 0) medal = "🥇";
      if (index === 1) medal = "🥈";
      if (index === 2) medal = "🥉";

      // Build the string for each user
      leaderboardText += `${medal} **#${index + 1} ${user.username}**\n`;
      leaderboardText += `> 💠 Grade: ${rankName}\n`;
      leaderboardText += `> ✨ Points: ${user.points}\n\n`;
    });

    embed.addFields({ name: "Rankings", value: leaderboardText });

    await interaction.reply({ embeds: [embed] });
  },
};
