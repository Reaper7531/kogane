const generateQuestion = (difficulty) => {
  // Using an array allows us to easily handle 2, 3, or more numbers
  let numbers = [];
  let operation, answer;

  switch (difficulty) {
    case "human":
      // Two-digit addition (10–99)
      numbers.push(Math.floor(Math.random() * 90) + 10);
      numbers.push(Math.floor(Math.random() * 90) + 10);
      operation = "+";
      break;

    case "spirit":
      // 3–4 digit addition (100–9999)
      numbers.push(Math.floor(Math.random() * 9900) + 100);
      numbers.push(Math.floor(Math.random() * 9900) + 100);
      operation = "+";
      break;

    case "sorcerer":
      // 3-Number Chain Addition
      // Mixing one 3-digit number and two 2-digit numbers for high cognitive load
      numbers.push(Math.floor(Math.random() * 900) + 100); // 100-999
      numbers.push(Math.floor(Math.random() * 90) + 10); // 10-99
      numbers.push(Math.floor(Math.random() * 90) + 10); // 10-99
      operation = "+";
      break;

    default:
      throw new Error("Invalid difficulty");
  }

  // Calculate the answer by summing all numbers in the array
  if (operation === "+") {
    answer = numbers.reduce((sum, num) => sum + num, 0);
  }

  // Automatically join the numbers with the operation for the question text
  // e.g., "What is **452 + 87 + 34**?"
  return {
    text: `What is **${numbers.join(` ${operation} `)}**?`,
    answer: String(answer),
  };
};

module.exports = { generateQuestion };
