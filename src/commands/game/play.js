const {
  SlashCommandBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  AttachmentBuilder,
  MessageFlags,
} = require("discord.js");
const path = require("path");
const User = require("../../models/User");
const { generateQuestion } = require("../../utils/mathGenerator");

const CONFIG = {
  human: { points: 1, time: 10000, label: "Human" },
  spirit: { points: 3, time: 15000, label: "Spirit" },
  sorcerer: { points: 5, time: 20000, label: "Sorcerer" },
};

module.exports = {
  data: new SlashCommandBuilder()
    .setName("play")
    .setDescription(
      "Challenge a difficulty-based math problem to earn Culling Game points.",
    )
    .addStringOption((option) =>
      option
        .setName("difficulty")
        .setDescription("Select your challenge grade")
        .setRequired(true)
        .addChoices(
          { name: "Human (1 pt | 10s)", value: "human" },
          { name: "Spirit (3 pts | 15s)", value: "spirit" },
          { name: "Sorcerer (5 pts | 20s)", value: "sorcerer" },
        ),
    )
    .setDMPermission(true),

  async execute(interaction) {
    let user = await User.findOne({
      discordId: interaction.user.id,
    });

    // Registration Gate
    if (!user) {
      const registerRow = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId("join_yes")
          .setLabel("Enter Culling Game")
          .setStyle(ButtonStyle.Success),

        new ButtonBuilder()
          .setCustomId("join_no")
          .setLabel("Decline")
          .setStyle(ButtonStyle.Danger),
      );

      // Build the attachment from your local assets folder
      // process.cwd() gets the root directory of your project where you ran 'node src/index.js'
      const koganeGif = new AttachmentBuilder(
        path.join(process.cwd(), "assets", "kogane.gif"),
      );

      const prompt = await interaction.reply({
        content:
          "🔔 **Kogane:** DING-DONG DING-DONG DING-DONG\n\nI am Kogane\n\nWould you like to enter the Culling Games?",
        files: [koganeGif], // Attach the local GIF here
        components: [registerRow],
        flags: MessageFlags.Ephemeral,
      });

      const filter = (m) => {
        return (
          m.author.id === interaction.user.id &&
          /^-?\d+$/.test(m.content.trim())
        );
      };
      try {
        const conf = await prompt.awaitMessageComponent({
          filter,
          time: 30000,
        });

        if (conf.customId === "join_yes") {
          user = await User.create({
            discordId: interaction.user.id,
            username: interaction.user.username,
          });

          await conf.update({
            content:
              "🔔 **Kogane:** Registration complete.\n\nThe player has officially entered the Culling Game.",
            components: [],
            files: [], // Clear the file so it doesn't send the GIF again on update
          });
        } else {
          return await conf.update({
            content:
              "🔔 **Kogane:** Entry request denied.\n\nThe player has chosen not to participate.",
            components: [],
            files: [],
          });
        }
      } catch {
        return await interaction.editReply({
          content:
            "🔔 **Kogane:** Registration window expired.\n\nEntry request has been nullified.",
          components: [],
          files: [],
        });
      }

      return;
    }

    const diff = interaction.options.getString("difficulty");
    const gameConfig = CONFIG[diff];
    const question = generateQuestion(diff);

    await interaction.reply({
      content:
        `🔔 **Kogane:** Challenge initiated.\n\n` +
        `Rule: The player must solve the presented challenge before the time limit expires.\n\n` +
        `Difficulty Grade: **${gameConfig.label}**\n` +
        `Reward: **${gameConfig.points} Point(s)**\n` +
        `Time Limit: **${gameConfig.time / 1000} Seconds**\n\n` +
        `${question.text}`,
    });

    const msgFilter = (m) => m.author.id === interaction.user.id;

    try {
      const collected = await interaction.channel.awaitMessages({
        filter: msgFilter,
        max: 1,
        time: gameConfig.time,
        errors: ["time"],
      });

      const reply = collected.first();

      if (reply.content.trim() === question.answer) {
        user.points += gameConfig.points;
        await user.save();

        await reply.reply(
          `🔔 **Kogane:** Correct answer confirmed.\n\n` +
            `${gameConfig.points} Point(s) have been awarded.\n` +
            `Current Total: **${user.points} Point(s)**.`,
        );
      } else {
        await reply.reply(
          `🔔 **Kogane:** Incorrect answer detected.\n\n` +
            `Correct Answer: \`${question.answer}\`.\n\n` +
            `Challenge failed.`,
        );
      }
    } catch {
      await interaction.followUp({
        content:
          `🔔 **Kogane:** Time limit exceeded.\n\n` +
          `The player failed to submit a valid answer within ${gameConfig.time / 1000} seconds.\n\n` +
          `Challenge failed.`,
      });
    }
  },
};
