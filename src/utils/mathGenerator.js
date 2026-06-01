const generateQuestion = (difficulty) => {
  let num1, num2, operation, answer;

  switch (difficulty) {
    case "human":
      // Two-digit addition (10–99)
      num1 = Math.floor(Math.random() * 90) + 10;
      num2 = Math.floor(Math.random() * 90) + 10;
      operation = "+";
      break;

    case "spirit":
      // 3–4 digit addition (100–9999)
      num1 = Math.floor(Math.random() * 9900) + 100;
      num2 = Math.floor(Math.random() * 9900) + 100;
      operation = "+";
      break;

    case "sorcerer":
      // Keep multiplication as is
      num1 = Math.floor(Math.random() * 100) + 20;
      num2 = Math.floor(Math.random() * 30) + 5;
      operation = "*";
      break;

    default:
      throw new Error("Invalid difficulty");
  }

  if (operation === "+") answer = num1 + num2;
  if (operation === "*") answer = num1 * num2;

  return {
    text: `What is **${num1} ${operation} ${num2}**?`,
    answer: String(answer),
  };
};

module.exports = { generateQuestion };
