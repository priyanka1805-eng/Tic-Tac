import { checkwinner } from "./winner"; // so we can use it in minimax

export const getAIMoverFromOpenRouter = async (board) => {
  const systemPrompt = `
    You are a smart tic tac toe AI playing as "O".
    Your goal:
    1. Win if possible
    2. Block the opponent if they are about to win
    3. Otherwise: choose center > corner > side
    Only return ONE number (0-8). Do not explain.
  `;

  const userPrompt = `
    Current board: ${JSON.stringify(board)}
    Each cell is indexed like this:
    [0][1][2]
    [3][4][5]
    [6][7][8]
    "O" = you (AI)
    "X" = human
    null = empty
    What's your move?
  `;

  const getMoveFromClaude = async () => {
    try {
      const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${import.meta.env.VITE_OPENROUTER_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "deepseek/deepseek-r1",
          temperature: 0.2,
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt },
          ],
        }),
      });

      if (!response.ok) {
        console.warn(`OpenRouter API failed with status ${response.status}`);
        return null;
      }

      const data = await response.json();
      const text = data.choices?.[0]?.message?.content?.trim();
      const match = text?.match(/\d+/);
      return match ? parseInt(match[0], 10) : null;
    } catch (error) {
      console.log("AI Error:", error);
      return null;
    }
  };

  let move = await getMoveFromClaude();

  // ✅ Fallback #1: Preferred moves order (center → corners → sides)
 /*  if (move === null || board[move] !== null) {
    const preferred = [4, 0, 2, 6, 8, 1, 3, 5, 7];
    const preferredMove = preferred.find(i => board[i] === null);
    if (preferredMove !== undefined) {
      move = preferredMove;
      console.log("Using preferred move fallback:", move);
    }
  } */

  // ✅ Fallback #2: Minimax if still no move
  if (move === null || board[move] !== null) {
    console.log("Using Minimax AI fallback");
    move = getBestMoveMinimax(board);
  }

  return move;
};

// --------------------
// Minimax Fallback AI
// --------------------
function getBestMoveMinimax(board) {
  let bestScore = -Infinity;
  let move;

  for (let i = 0; i < board.length; i++) {
    if (board[i] === null) {
      board[i] = "O";
      let score = minimax(board, 0, false);
      board[i] = null;
      if (score > bestScore) {
        bestScore = score;
        move = i;
      }
    }
  }
  return move;
}

function minimax(board, depth, isMaximizing) {
  let result = checkwinner(board);
  if (result) {
    if (result.winner === "O") return 10 - depth;
    if (result.winner === "X") return depth - 10;
    return 0; // draw
  }

  if (isMaximizing) {
    let bestScore = -Infinity;
    for (let i = 0; i < board.length; i++) {
      if (board[i] === null) {
        board[i] = "O";
        let score = minimax(board, depth + 1, false);
        board[i] = null;
        bestScore = Math.max(score, bestScore);
      }
    }
    return bestScore;
  } else {
    let bestScore = Infinity;
    for (let i = 0; i < board.length; i++) {
      if (board[i] === null) {
        board[i] = "X";
        let score = minimax(board, depth + 1, true);
        board[i] = null;
        bestScore = Math.min(score, bestScore);
      }
    }
    return bestScore;
  }
}
