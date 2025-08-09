import React, { useEffect, useState } from 'react';
import ScoreBoard from './components/ScoreBoard';
import GameBoard from './components/GameBoard';
import { getAIMoverFromOpenRouter } from './utils/aiOpenRouter';
import { checkwinner } from './utils/winner';

const App = () => {
  const [board, setBoard] = useState(Array(9).fill(null));
  const [isPlayerTurn, setIsPlayerTurn] = useState(true);
  const [winner, setWinner] = useState(null);
  const [score, setScore] = useState({ X: 0, O: 0 });

  const handleClick = (i) => {
    if (!isPlayerTurn || board[i] || winner) return;

    console.log(`Player clicked cell: ${i}`);
    const newBoard = [...board];
    newBoard[i] = "X";
    setBoard(newBoard);
    console.log("Board after player move:", newBoard);

    setIsPlayerTurn(false);
  };
  useEffect(()=>{
    const result=checkwinner(board);
    if(result?.winner){
      setWinner(result.winner);
      setScore((prev)=>({
        ...prev,
        [result.winner]:prev[result.winner]+1
      }))
      return;
    }
  },[board]);
  
  useEffect(() => {
    if (!isPlayerTurn && !winner) {
      const aiTurn = async () => {
        console.log("AI thinking...");
        const move = await getAIMoverFromOpenRouter(board);
        console.log(`AI chose cell: ${move}`);

        if (move !== null && board[move] === null) {
          const newBoard = [...board];
          newBoard[move] = "O";
          setBoard(newBoard);
          console.log("Board after AI move:", newBoard);

          setIsPlayerTurn(true);
        }
      };
      const timeout = setTimeout(aiTurn, 600);
      return () => clearTimeout(timeout);
    }
  }, [board, isPlayerTurn, winner]);
  const restartGame=()=>{
    setBoard(Array(9).fill(null));
    setIsPlayerTurn(true);
    setWinner(null);

  }

  return (
    <div className="min-h-screen bg-[#0F172A] text-white flex flex-col items-center justify-center">
      <h1 className="text-3xl font-bold mb-4">PLAY TIC-TAC</h1>
      <ScoreBoard score={score} />
      <GameBoard board={board} handleClick={handleClick} />
      {winner&& (
        <div className='mt-4 text-xl'>
          {winner==="Draw"?"it is a draw":`${winner}  wins!`}
          <button onclick={restartGame}>PLAY AGAIN</button>
          </div>
      )}
    </div>
  );
};

export default App;
