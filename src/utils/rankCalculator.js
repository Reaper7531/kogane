const User = require("../models/User");

const getRankName = (points, isTopOne) => {
  if (isTopOne && points > 0) return "Special Grade Sorcerer";
  if (points >= 100) return "Grade 1";
  if (points >= 75) return "Semi-Grade 1";
  if (points >= 50) return "Grade 2";
  if (points >= 30) return "Semi-Grade 2";
  if (points >= 10) return "Grade 3";
  return "Grade 4";
};

const getUserStats = async (discordId) => {
  const topUser = await User.findOne().sort({ points: -1, joinedAt: 1 });
  const user = await User.findOne({ discordId });

  if (!user) return null;

  const isTopOne = topUser && topUser.discordId === discordId;
  const rankName = getRankName(user.points, isTopOne);

  const globalRank = await User.countDocuments({
    points: { $gt: user.points },
  });

  return {
    username: user.username,
    points: user.points,
    rankName,
    globalRank,
  };
};

module.exports = { getUserStats, getRankName };
