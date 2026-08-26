import { useState, useMemo } from 'react';
import './App.css';

// Todas as 49 linhas vencedoras possíveis num cubo 3x3x3
// (linhas em cada camada, verticais entre camadas e diagonais espaciais)
const LINHAS_3D = [
  [0, 9, 18], [0, 3, 6], [0, 12, 24], [0, 1, 2], [0, 10, 20], [0, 4, 8], [0, 13, 26],
  [9, 12, 15], [9, 10, 11], [9, 13, 17],
  [18, 12, 6], [18, 21, 24], [18, 10, 2], [18, 19, 20], [18, 13, 8], [18, 22, 26],
  [3, 12, 21], [3, 4, 5], [3, 13, 23],
  [12, 13, 14], [21, 13, 5], [21, 22, 23],
  [6, 15, 24], [6, 4, 2], [6, 13, 20], [6, 7, 8], [6, 16, 26],
  [15, 13, 11], [15, 16, 17],
  [24, 13, 2], [24, 22, 20], [24, 16, 8], [24, 25, 26],
  [1, 10, 19], [1, 4, 7], [1, 13, 25],
  [10, 13, 16], [19, 13, 7], [19, 22, 25],
  [4, 13, 22], [7, 16, 25],
  [2, 11, 20], [2, 5, 8], [2, 14, 26],
  [11, 14, 17], [20, 14, 8], [20, 23, 26],
  [5, 14, 23], [8, 17, 26]
];

function calculaVencedor(squares) {
  for (const linha of LINHAS_3D) {
    const [a, b, c] = linha;
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return { vencedor: squares[a], linha };
    }
  }
  return null;
}

function Square({ valor, onSquareClick, destaque }) {
  return (
    <button
      className={'square' + (destaque ? ' square-vencedor' : '')}
      onClick={onSquareClick}
    >
      {valor}
    </button>
  );
}

// Cada camada representa um tabuleiro 3x3 (índices 0-8 dentro da camada)
function Camada({ nivel, squares, onSquareClick, linhaVencedora }) {
  return (
    <div className={`camada camada-${nivel}`}>
      <div className="camada-label">Nível {nivel + 1}</div>
      <div className="tabuleiro-3x3">
        {squares.map((valor, i) => {
          const globalIndex = nivel * 9 + i;
          return (
            <Square
              key={i}
              valor={valor}
              destaque={linhaVencedora?.includes(globalIndex)}
              onSquareClick={() => onSquareClick(globalIndex)}
            />
          );
        })}
      </div>
    </div>
  );
}

function Tabuleiro3D({ xIsNext, squares, onPlay }) {
  function handleClick(i) {
    if (squares[i] || calculaVencedor(squares)) {
      return;
    }
    const nextSquares = squares.slice();
    nextSquares[i] = xIsNext ? 'X' : 'O';
    onPlay(nextSquares);
  }

  const resultado = calculaVencedor(squares);
  const empate = !resultado && squares.every((s) => s !== null);

  let status;
  if (resultado) {
    status = 'Vencedor: ' + resultado.vencedor;
  } else if (empate) {
    status = 'Empate!';
  } else {
    status = 'Próximo jogador: ' + (xIsNext ? 'X' : 'O');
  }

  return (
    <>
      <div className="status">{status}</div>
      <div className="cena-3d">
        <div className="cubo-3d">
          {[0, 1, 2].map((nivel) => (
            <Camada
              key={nivel}
              nivel={nivel}
              squares={squares.slice(nivel * 9, nivel * 9 + 9)}
              onSquareClick={handleClick}
              linhaVencedora={resultado?.linha}
            />
          ))}
        </div>
      </div>
    </>
  );
}

export default function Game() {
  const [history, setHistory] = useState([Array(27).fill(null)]);
  const [currentMove, setCurrentMove] = useState(0);
  const xIsNext = currentMove % 2 === 0;
  const currentSquares = history[currentMove];

  function handlePlay(nextSquares) {
    const nextHistory = [...history.slice(0, currentMove + 1), nextSquares];
    setHistory(nextHistory);
    setCurrentMove(nextHistory.length - 1);
  }

  function jumpTo(nextMove) {
    setCurrentMove(nextMove);
  }

  function reiniciar() {
    setHistory([Array(27).fill(null)]);
    setCurrentMove(0);
  }

  const moves = useMemo(
    () =>
      history.map((squares, move) => {
        const description =
          move > 0 ? 'Ir para o movimento #' + move : 'Ir para o início do jogo';
        return (
          <li key={move}>
            <button
              className={move === currentMove ? 'move-atual' : ''}
              onClick={() => jumpTo(move)}
            >
              {description}
            </button>
          </li>
        );
      }),
    [history, currentMove]
  );

  return (
    <div className="pagina">
      <img
        className="logo-corinthians"
        src="https://images.seeklogo.com/logo-png/48/2/corinthians-paulista-logo-png_seeklogo-481734.png"
        alt="Logo do Corinthians"
      />

      <div className="game">
        <div className="game-board">
          <Tabuleiro3D
            xIsNext={xIsNext}
            squares={currentSquares}
            onPlay={handlePlay}
          />
          <button className="btn-reiniciar" onClick={reiniciar}>
            Reiniciar jogo
          </button>
        </div>

        <div className="game-info">
          <ol>{moves}</ol>
        </div>
      </div>
    </div>
  );
}