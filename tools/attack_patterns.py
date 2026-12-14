"""How the first move of a puzzle solution looks: which kind of sacrifice it is.
Used by build_calc.py (lesson "pattern") and build_auto_demos.py.
Board = position after the opponent's setup move; ms = the puzzle's uci moves; themes = Lichess tags."""
import chess


def _rel(sq, white):
    return sq if white else chess.square_mirror(sq)


def patterns(board, ms, themes):
    m = chess.Move.from_uci(ms[1]); white = board.turn
    pc = board.piece_at(m.from_square); cap = board.piece_at(m.to_square)
    to = _rel(m.to_square, white); f, r = chess.square_file(to), chess.square_rank(to)
    chk = board.gives_check(m)
    nxt = chess.Move.from_uci(ms[2]) if len(ms) > 2 else None
    taken = nxt is not None and nxt.to_square == m.to_square  # the sacrificed piece is captured
    out = set()
    if "sacrifice" not in themes:
        out.add("nosac")
    if pc.piece_type == chess.BISHOP and (f, r) == (7, 6) and cap and cap.piece_type == chess.PAWN and chk:
        out.add("greek")
    if (f, r) == (5, 6) and cap and pc.piece_type in (chess.KNIGHT, chess.BISHOP, chess.ROOK):
        out.add("f7")
    if (f, r) == (6, 6) and pc.piece_type in (chess.BISHOP, chess.ROOK, chess.KNIGHT) and taken:
        out.add("g7")
    if pc.piece_type in (chess.ROOK, chess.QUEEN) and f == 7 and r >= 5 and taken:
        out.add("hfile")
    if pc.piece_type == chess.KNIGHT and taken and (f, r) not in ((5, 6), (6, 6)):
        out.add("knight")
    if pc.piece_type == chess.ROOK and cap and cap.piece_type in (chess.KNIGHT, chess.BISHOP) and taken and "mate" not in themes:
        out.add("exchange")
    if pc.piece_type == chess.QUEEN and taken:
        out.add("queen")
    if "quietMove" in themes and not cap and not chk:
        out.add("quiet")
    if "attraction" in themes and taken and "mate" in themes:
        out.add("decoy")
    if "exposedKing" in themes and "mate" in themes and len(ms) >= 7:
        out.add("kinghunt")
    return out
