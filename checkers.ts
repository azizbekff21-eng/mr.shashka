export type Player = 'red' | 'black';

export type Piece = {
  id: string;
  player: Player;
  row: number;
  col: number;
  king: boolean;
};

export type Board = Array<Array<Piece | null>>;

export type Move = {
  from: { row: number; col: number };
  to: { row: number; col: number };
  captured?: { row: number; col: number };
  pieceId: string;
};

export const BOARD_SIZE = 8;

const DIRECTIONS = [
  [-1, -1],
  [-1, 1],
  [1, -1],
  [1, 1],
] as const;

export function isInside(row: number, col: number) {
  return row >= 0 && row < BOARD_SIZE && col >= 0 && col < BOARD_SIZE;
}

export function createInitialBoard(): Board {
  const board: Board = Array.from({ length: BOARD_SIZE }, () =>
    Array.from({ length: BOARD_SIZE }, () => null),
  );
  let redId = 1;
  let blackId = 1;

  for (let row = 0; row < BOARD_SIZE; row += 1) {
    for (let col = 0; col < BOARD_SIZE; col += 1) {
      if ((row + col) % 2 === 0) continue;
      if (row < 3) {
        board[row][col] = {
          id: `black-${blackId++}`,
          player: 'black',
          row,
          col,
          king: false,
        };
      } else if (row > 4) {
        board[row][col] = {
          id: `red-${redId++}`,
          player: 'red',
          row,
          col,
          king: false,
        };
      }
    }
  }
  return board;
}

export function cloneBoard(board: Board): Board {
  return board.map((row) => row.map((piece) => (piece ? { ...piece } : null)));
}

function simpleMovesForPiece(board: Board, piece: Piece): Move[] {
  const directions = piece.king
    ? DIRECTIONS
    : piece.player === 'red'
      ? ([
          [-1, -1],
          [-1, 1],
        ] as const)
      : ([
          [1, -1],
          [1, 1],
        ] as const);

  return directions.flatMap(([dr, dc]) => {
    const row = piece.row + dr;
    const col = piece.col + dc;
    if (!isInside(row, col) || board[row][col]) return [];
    return [{ from: { row: piece.row, col: piece.col }, to: { row, col }, pieceId: piece.id }];
  });
}

export function captureMovesForPiece(board: Board, piece: Piece): Move[] {
  return DIRECTIONS.flatMap(([dr, dc]) => {
    const jumpedRow = piece.row + dr;
    const jumpedCol = piece.col + dc;
    const landingRow = piece.row + dr * 2;
    const landingCol = piece.col + dc * 2;
    if (!isInside(landingRow, landingCol) || !isInside(jumpedRow, jumpedCol)) return [];
    const jumped = board[jumpedRow][jumpedCol];
    if (!jumped || jumped.player === piece.player || board[landingRow][landingCol]) return [];
    return [
      {
        from: { row: piece.row, col: piece.col },
        to: { row: landingRow, col: landingCol },
        captured: { row: jumpedRow, col: jumpedCol },
        pieceId: piece.id,
      },
    ];
  });
}

export const getCaptureMovesForPiece = captureMovesForPiece;

export function getLegalMoves(board: Board, player: Player, forcedPieceId?: string): Move[] {
  const pieces = board.flat().filter(
    (piece): piece is Piece =>
      piece !== null && piece.player === player && (!forcedPieceId || piece.id === forcedPieceId),
  );
  const captures = pieces.flatMap((piece) => captureMovesForPiece(board, piece));
  if (captures.length > 0 || forcedPieceId) return captures;
  return pieces.flatMap((piece) => simpleMovesForPiece(board, piece));
}

export function applyMove(board: Board, move: Move) {
  const next = cloneBoard(board);
  const piece = next[move.from.row][move.from.col];
  if (!piece) throw new Error('Move source is empty');
  next[move.from.row][move.from.col] = null;
  let capturedPiece: Piece | undefined;
  if (move.captured) {
    capturedPiece = next[move.captured.row][move.captured.col] ?? undefined;
    next[move.captured.row][move.captured.col] = null;
  }
  const promoted =
    !piece.king &&
    ((piece.player === 'red' && move.to.row === 0) ||
      (piece.player === 'black' && move.to.row === BOARD_SIZE - 1));
  const movedPiece = {
    ...piece,
    row: move.to.row,
    col: move.to.col,
    king: piece.king || promoted,
  };
  next[move.to.row][move.to.col] = movedPiece;
  return { board: next, piece: movedPiece, capturedPiece, promoted };
}

export function getCaptureSequences(board: Board, player: Player): Move[][] {
  const firstMoves = getLegalMoves(board, player).filter((move) => move.captured);
  const sequences: Move[][] = [];

  function extend(currentBoard: Board, currentPieceId: string, sequence: Move[]) {
    const continuations = getLegalMoves(currentBoard, player, currentPieceId).filter(
      (move) => move.captured,
    );
    if (continuations.length === 0) {
      sequences.push(sequence);
      return;
    }
    continuations.forEach((nextMove) => {
      const result = applyMove(currentBoard, nextMove);
      extend(result.board, currentPieceId, [...sequence, nextMove]);
    });
  }

  firstMoves.forEach((move) => {
    const result = applyMove(board, move);
    extend(result.board, move.pieceId, [move]);
  });
  return sequences;
}

export function getTurnSequences(board: Board, player: Player): Move[][] {
  const captures = getCaptureSequences(board, player);
  if (captures.length > 0) return captures;
  return getLegalMoves(board, player).map((move) => [move]);
}

export function applySequence(board: Board, sequence: Move[]) {
  let next = board;
  let promoted = false;
  let captured = 0;
  sequence.forEach((move) => {
    const result = applyMove(next, move);
    next = result.board;
    promoted = promoted || result.promoted;
    captured += result.capturedPiece ? 1 : 0;
  });
  return { board: next, promoted, captured };
}

function material(board: Board, player: Player) {
  return board.flat().reduce((total, piece) => {
    if (!piece) return total;
    const value = piece.king ? 3.6 : 1;
    const progress = piece.player === 'black' ? piece.row / 7 : (7 - piece.row) / 7;
    const score = value + progress * 0.18;
    return total + (piece.player === player ? score : -score);
  }, 0);
}

function evaluate(board: Board) {
  const blackPieces = board.flat().filter((piece) => piece?.player === 'black').length;
  const redPieces = board.flat().filter((piece) => piece?.player === 'red').length;
  if (blackPieces === 0) return -10000;
  if (redPieces === 0) return 10000;
  return material(board, 'black');
}

function minimax(
  board: Board,
  player: Player,
  depth: number,
  alpha: number,
  beta: number,
): number {
  const sequences = getTurnSequences(board, player);
  if (sequences.length === 0) return player === 'black' ? -10000 : 10000;
  if (depth === 0) return evaluate(board);
  const maximizing = player === 'black';
  let best = maximizing ? -Infinity : Infinity;
  for (const sequence of sequences) {
    const next = applySequence(board, sequence).board;
    const score = minimax(next, maximizing ? 'red' : 'black', depth - 1, alpha, beta);
    if (maximizing) {
      best = Math.max(best, score);
      alpha = Math.max(alpha, best);
    } else {
      best = Math.min(best, score);
      beta = Math.min(beta, best);
    }
    if (beta <= alpha) break;
  }
  return best;
}

export function chooseAiSequence(
  board: Board,
  difficulty: 'easy' | 'medium' | 'hard',
): Move[] {
  const sequences = getTurnSequences(board, 'black');
  if (sequences.length === 0) return [];
  if (difficulty === 'easy') {
    return sequences[Math.floor(Math.random() * sequences.length)] ?? sequences[0];
  }

  if (difficulty === 'medium') {
    return [...sequences].sort((a, b) => {
      const aResult = applySequence(board, a);
      const bResult = applySequence(board, b);
      return evaluate(bResult.board) - evaluate(aResult.board);
    })[0];
  }

  let bestSequence = sequences[0];
  let bestScore = -Infinity;
  for (const sequence of sequences) {
    const next = applySequence(board, sequence).board;
    const score = minimax(next, 'red', 2, -Infinity, Infinity);
    if (score > bestScore) {
      bestScore = score;
      bestSequence = sequence;
    }
  }
  return bestSequence;
}

export function countPieces(board: Board, player: Player) {
  return board.flat().filter((piece) => piece?.player === player).length;
}

export function getPieceById(board: Board, id: string) {
  return board.flat().find((piece) => piece?.id === id) ?? null;
}
