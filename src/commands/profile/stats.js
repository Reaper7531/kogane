const {
  SlashCommandBuilder,
  EmbedBuilder,
  MessageFlags,
} = require("discord.js");
const { getUserStats } = require("../../utils/rankCalculator");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("stats")
    .setDescription(
      "View your current Culling Game standing and accumulated points.",
    )
    .setDMPermission(true),

  async execute(interaction) {
    const stats = await getUserStats(interaction.user.id);

    if (!stats) {
      return interaction.reply({
        content:
          "🔔 **Kogane:** Player data not found.\n\nParticipation in the Culling Game has not been confirmed.\n\nUse `/play` to register as a player.",
        flags: MessageFlags.Ephemeral,
      });
    }

    const statsEmbed = new EmbedBuilder()
      .setTitle("🔔 Kogane: Player Information")
      .setDescription(
        `Current status for player **${stats.username}** has been retrieved.`,
      )
      .addFields(
        {
          name: "Player Grade",
          value: `**${stats.rankName}**`,
          inline: false,
        },
        {
          name: "Culling Points",
          value: `**${stats.points}** Point(s)`,
          inline: true,
        },
        {
          name: "Player Ranking",
          value: `#${stats.globalRank}`,
          inline: true,
        },
      )
      .setFooter({
        text: "Rule: A player's accumulated points determine their standing within the Culling Game.",
      })
      .setTimestamp();

    return interaction.reply({
      embeds: [statsEmbed],
    });
  },
};
