import { useEffect, useReducer, useMemo, useState } from "react";
import {
  Container,
  Card,
  CardContent,
  Typography,
  Button,
  Stack,
  Box,
  Divider,
  Chip,
  Avatar,
  IconButton,
  useTheme,
  useMediaQuery,
} from "@mui/material";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import DarkModeIcon from "@mui/icons-material/DarkMode";
import LightModeIcon from "@mui/icons-material/LightMode";

const MAX_ROUNDS = 10;

/* ---------------- STATE ---------------- */

const initialState = {
  userScore: 0,
  computerScore: 0,
  round: 1,
  matchOver: false,
  result: "Choose your move",
  history: JSON.parse(localStorage.getItem("history")) || [],
};

function reducer(state, action) {
  switch (action.type) {
    case "PLAY_ROUND": {
      if (state.matchOver) return state;

      const { userChoice, computerChoice } = action.payload;
      let { userScore, computerScore, round } = state;
      let result = "";

      if (userChoice === computerChoice) {
        result = `Round ${round}: Draw`;
      } else if (
        (userChoice === "rock" && computerChoice === "scissors") ||
        (userChoice === "paper" && computerChoice === "rock") ||
        (userChoice === "scissors" && computerChoice === "paper")
      ) {
        userScore++;
        result = `Round ${round}: You win`;
      } else {
        computerScore++;
        result = `Round ${round}: Computer wins`;
      }

      if (round === MAX_ROUNDS) {
        const winner =
          userScore > computerScore
            ? "User"
            : userScore < computerScore
            ? "Computer"
            : "Draw";

        return {
          ...state,
          userScore,
          computerScore,
          matchOver: true,
          result: `Match Over • Winner: ${winner}`,
          history: [
            { rounds: MAX_ROUNDS, userScore, computerScore, winner },
            ...state.history,
          ],
        };
      }

      return {
        ...state,
        userScore,
        computerScore,
        round: round + 1,
        result,
      };
    }

    case "RESET_MATCH":
      return {
        ...state,
        userScore: 0,
        computerScore: 0,
        round: 1,
        matchOver: false,
        result: "Choose your move",
      };

    case "RESET_HISTORY":
      localStorage.removeItem("history");
      return { ...state, history: [] };

    default:
      return state;
  }
}

export default function App() {
  const [state, dispatch] = useReducer(reducer, initialState);

  /* -------- THEME MODE -------- */
  const [mode, setMode] = useState(
    localStorage.getItem("theme") || "dark"
  );

  const theme = useMemo(
    () =>
      createTheme({
        palette: {
          mode,
          primary: { main: "#6366F1" },
          background: {
            default:
              mode === "dark" ? "#0E1220" : "#F3F4F6",
            paper:
              mode === "dark"
                ? "rgba(22,26,44,0.95)"
                : "#FFFFFF",
          },
        },
        shape: { borderRadius: 22 },
        typography: {
          fontFamily: "Inter, Roboto, sans-serif",
        },
      }),
    [mode]
  );

  const toggleTheme = () => {
    const next = mode === "dark" ? "light" : "dark";
    setMode(next);
    localStorage.setItem("theme", next);
  };

  useEffect(() => {
    localStorage.setItem("history", JSON.stringify(state.history));
  }, [state.history]);

  const playGame = (choice) => {
    const options = ["rock", "paper", "scissors"];
    const computerChoice =
      options[Math.floor(Math.random() * options.length)];

    dispatch({
      type: "PLAY_ROUND",
      payload: { userChoice: choice, computerChoice },
    });
  };

  const muiTheme = useTheme();
  const isMobile = useMediaQuery(muiTheme.breakpoints.down("sm"));

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />

      {/* BACKGROUND */}
      <Box
        minHeight="100vh"
        display="flex"
        alignItems="center"
        justifyContent="center"
        sx={{
          background:
            mode === "dark"
              ? "radial-gradient(circle at top, #1B1F3B, #0E1220 70%)"
              : "linear-gradient(135deg, #EEF2FF, #FFFFFF)",
        }}
      >
        <Container maxWidth="sm">
          <Card
            sx={{
              backdropFilter: "blur(18px)",
              border:
                mode === "dark"
                  ? "1px solid rgba(255,255,255,0.08)"
                  : "1px solid #E5E7EB",
              boxShadow:
                mode === "dark"
                  ? "0 25px 80px rgba(0,0,0,0.55)"
                  : "0 25px 60px rgba(0,0,0,0.12)",
            }}
          >
            <CardContent>
              <Stack spacing={4} alignItems="center">
                {/* HEADER */}
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  width="100%"
                >
                  <Typography variant="h5" fontWeight={700}>
                    Rock Paper Scissors
                  </Typography>

                  <IconButton onClick={toggleTheme}>
                    {mode === "dark" ? (
                      <LightModeIcon />
                    ) : (
                      <DarkModeIcon />
                    )}
                  </IconButton>
                </Stack>

                {/* SCOREBOARD */}
                <Stack
                  direction={isMobile ? "column" : "row"}
                  spacing={2}
                >
                  <Chip
                    avatar={
                      <Avatar src="https://cdn-icons-png.flaticon.com/128/921/921347.png" />
                    }
                    label={`You: ${state.userScore}`}
                  />
                  <Chip
                    avatar={
                      <Avatar src="https://cdn-icons-png.flaticon.com/128/4712/4712109.png" />
                    }
                    label={`Computer: ${state.computerScore}`}
                  />
                </Stack>

                <Typography color="text.secondary">
                  Round {state.round} / {MAX_ROUNDS}
                </Typography>

                {/* GAME CONTROLS */}
                <Stack direction="row" spacing={3}>
                  {["rock", "paper", "scissors"].map((c) => (
                    <Button
                      key={c}
                      variant="contained"
                      onClick={() => playGame(c)}
                      disabled={state.matchOver}
                      sx={{
                        width: 90,
                        height: 90,
                        borderRadius: "50%",
                        textTransform: "capitalize",
                        fontWeight: 600,
                        boxShadow:
                          mode === "dark"
                            ? "0 12px 30px rgba(0,0,0,0.4)"
                            : "0 10px 25px rgba(0,0,0,0.2)",
                        "&:hover": {
                          transform: "scale(1.12)",
                        },
                      }}
                    >
                      {c}
                    </Button>
                  ))}
                </Stack>

                {/* RESULT */}
                <Typography fontWeight={600}>
                  {state.result}
                </Typography>

                {state.matchOver && (
                  <Button
                    variant="outlined"
                    onClick={() =>
                      dispatch({ type: "RESET_MATCH" })
                    }
                  >
                    Play Again
                  </Button>
                )}

                <Divider flexItem />

                {/* HISTORY */}
                <Box width="100%">
                  <Stack
                    direction="row"
                    justifyContent="space-between"
                  >
                    <Typography fontWeight={600}>
                      Match History
                    </Typography>
                    {state.history.length > 0 && (
                      <Button
                        size="small"
                        color="error"
                        onClick={() =>
                          dispatch({ type: "RESET_HISTORY" })
                        }
                      >
                        Clear
                      </Button>
                    )}
                  </Stack>

                  <Stack spacing={1} mt={1}>
                    {state.history.map((h, i) => (
                      <Chip
                        key={i}
                        label={`${h.userScore}:${h.computerScore} • ${h.winner}`}
                        variant="outlined"
                      />
                    ))}
                  </Stack>
                </Box>
              </Stack>
            </CardContent>
          </Card>
        </Container>
      </Box>
    </ThemeProvider>
  );
}
