/* ==========================================================
   POLIGLOTA BOARD GAME
   Reusable engine for Practice Zone – Page 11
========================================================== */

(() => {

    const scriptURL = document.currentScript
        ? document.currentScript.src
        : window.location.href;

    const scriptDirectory = new URL("./", scriptURL);

    const vehicles = ["🚗", "🚙", "🚕", "🏎️", "🚌", "🚓"];

    let activeGame = null;


    /* ======================================================
       STYLES
    ====================================================== */

    const styles = `

      .pg-board-game {
        font-family: Arial, sans-serif;
        color: #17313b;
        width: 100%;
        max-width: 1100px;
        margin: 0 auto;
      }

      .pg-game-top {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        margin: 0 0 12px;
      }

      .pg-game-title {
        font-size: clamp(18px, 2.5vw, 25px);
        font-weight: 800;
        margin: 0;
      }

      .pg-player-status {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
      }

      .pg-player-pill {
        background: #fff;
        border: 2px solid #d7e3e8;
        border-radius: 12px;
        padding: 8px 12px;
        font-weight: 700;
      }

      .pg-player-pill.active {
        border-color: #c8102e;
        box-shadow: 0 0 0 2px #c8102e22;
      }

      .pg-board-wrap {
        position: relative;
        width: 100%;
        max-width: 782px;
        margin: 0 auto;
        line-height: 0;
        overflow: hidden;
        border-radius: 5px;
      }

      .pg-board-image {
        display: block;
        width: 100%;
        height: auto;
      }

      .pg-token {
        position: absolute;
        z-index: 3;
        width: 5.2%;
        aspect-ratio: 1;
        border: 2px solid white;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: clamp(13px, 2.5vw, 25px);
        line-height: 1;
        background: #123f72;
        box-shadow: 0 2px 5px #0008;
        transform: translate(-50%, -50%);
        transition: left .25s, top .25s;
      }

      .pg-token.player-b {
        background: #c8102e;
      }

      .pg-token-label {
        position: absolute;
        top: 100%;
        left: 50%;
        transform: translateX(-50%);
        font: bold clamp(8px, 1.2vw, 11px)/1 Arial;
        color: #fff;
        text-shadow: 0 1px 3px #000;
        white-space: nowrap;
      }

      .pg-game-controls {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 9px;
        margin: 14px 0;
      }

      .pg-btn {
        border: 0;
        border-radius: 9px;
        padding: 11px 16px;
        font-weight: 700;
        font-size: 14px;
        cursor: pointer;
        background: #155d75;
        color: white;
      }

      .pg-btn:disabled {
        opacity: .35;
        cursor: not-allowed;
      }

      .pg-btn.secondary {
        background: #e7eef1;
        color: #17313b;
      }

      .pg-btn.correct {
        background: #16834a;
      }

      .pg-btn.incorrect {
        background: #bd2437;
      }

      .pg-game-help {
        text-align: center;
        font-size: 13px;
        color: #526770;
        margin: 8px 0;
      }

      .pg-modal {
        position: fixed;
        inset: 0;
        z-index: 99999;
        background: #071d2dcc;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
        box-sizing: border-box;
      }

      .pg-modal[hidden] {
        display: none;
      }

      .pg-modal-card {
        width: min(520px, 100%);
        max-height: 90vh;
        overflow: auto;
        background: #fff;
        border-radius: 18px;
        padding: 22px;
        box-shadow: 0 15px 50px #0005;
        line-height: 1.45;
        text-align: center;
      }

      .pg-modal-card h2 {
        margin: 0 0 10px;
        font-size: 23px;
      }

      .pg-modal-card p {
        font-size: 19px;
        margin: 14px 0 20px;
        white-space: pre-wrap;
      }

      .pg-modal-actions {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 9px;
      }

      .pg-vehicle-choice {
        font-size: 25px;
        min-width: 55px;
        padding: 9px;
        background: #eef3f5;
        color: #17313b;
        border: 2px solid transparent;
      }

      .pg-vehicle-choice.selected {
        border-color: #c8102e;
        background: #fff;
      }

      .pg-direction-grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(72px, 1fr));
        gap: 8px;
        max-width: 310px;
        margin: 12px auto;
      }

      .pg-direction-grid .pg-btn {
        padding: 12px 5px;
      }

      .pg-score-line {
        font-size: 13px;
        color: #536770;
        margin-top: 8px;
      }

      @media(max-width:520px) {

        .pg-modal-card {
          padding: 18px 14px;
        }

        .pg-modal-card p {
          font-size: 17px;
        }

        .pg-btn {
          padding: 10px 12px;
        }

        .pg-player-pill {
          font-size: 12px;
          padding: 7px 9px;
        }

      }

    `;


    /* ======================================================
       ADD STYLES
    ====================================================== */

    function addStyles() {

        if (document.getElementById("pg-board-game-styles")) return;

        const style = document.createElement("style");

        style.id = "pg-board-game-styles";

        style.textContent = styles;

        document.head.appendChild(style);

    }


    /* ======================================================
       LOAD UNIT CONFIGURATION
    ====================================================== */

    function loadUnitConfig(unit) {

        return new Promise((resolve, reject) => {

            const existing =
                window.PoliglotaBoardGames &&
                window.PoliglotaBoardGames[unit];

            if (existing) return resolve(existing);

            const src = new URL(
                `board-games/unit-${String(unit).padStart(2, "0")}.js`,
                scriptDirectory
            ).href;

            const tag = document.createElement("script");

            tag.src = src;

            tag.onload = () => {

                const config =
                    window.PoliglotaBoardGames &&
                    window.PoliglotaBoardGames[unit];

                config
                    ? resolve(config)
                    : reject(new Error(
                        `Unit ${unit} board configuration is missing.`
                    ));

            };

            tag.onerror = () => reject(
                new Error(`Could not load ${src}`)
            );

            document.head.appendChild(tag);

        });

    }


    /* ======================================================
       BUTTON CREATION
    ====================================================== */

    function makeButton(label, className, onClick) {

        const button = document.createElement("button");

        button.type = "button";

        button.className = `pg-btn ${className || ""}`.trim();

        button.textContent = label;

        button.addEventListener("click", onClick);

        return button;

    }


    /* ======================================================
       MODAL
    ====================================================== */

  function showModal(title, message, buttons, options = {}) {

    const modal = activeGame.modal;

    modal.hidden = false;

    modal.querySelector("h2").textContent = title;

    modal.querySelector("p").textContent = message || "";

    const actions = modal.querySelector(".pg-modal-actions");

    actions.innerHTML = "";

    if (buttons instanceof DocumentFragment) {

        actions.appendChild(buttons);

    } else if (Array.isArray(buttons)) {

        buttons.forEach(button => {
            actions.appendChild(button);
        });

    } else if (buttons instanceof Node) {

        actions.appendChild(buttons);

    }

    modal.dataset.mode = options.mode || "";

}

/* ======================================================
   HIDE MODAL
====================================================== */

function hideModal() {

    activeGame.modal.hidden = true;

    activeGame.modal.dataset.mode = "";

}
    /* ======================================================
       BOARD COORDINATES
    ====================================================== */

    function coords(position) {

        const colCenters = [
            10.55, 29.55, 48.55, 67.55, 86.55
        ];

        const rowCenters = [
            13.35, 21.85, 30.35, 38.85, 47.35,
            55.85, 64.35, 72.85, 81.35, 89.85
        ];

        if (position.row < 0) {
            return {
                left: colCenters[position.col],
                top: 7.9
            };
        }

        if (position.row >= 10) {
            return {
                left: 48.55,
                top: 96.0
            };
        }

        return {
            left: colCenters[position.col],
            top: rowCenters[position.row]
        };

    }


    /* ======================================================
       RENDER PLAYER TOKENS
    ====================================================== */

  function renderTokens() {

    activeGame.players.forEach((player, index) => {

        const token = activeGame.tokenElements[index];

        const point = coords(player.position);

        token.style.left = `${point.left}%`;
        token.style.top = `${point.top}%`;

        token.querySelector(".pg-token-vehicle").textContent =
            player.vehicle;

        token.querySelector(".pg-token-label").textContent =
            player.name;

    });

    activeGame.playerPills.forEach((pill, index) => {

        pill.classList.toggle(
            "active",
            index === activeGame.currentPlayer
        );

    });

}


    /* ======================================================
       AVAILABLE MOVEMENTS
    ====================================================== */

    function availableDirections(position, directionSet) {

        const moves = directionSet === "forward"

            ? [
                {
                    id: "sw",
                    label: "↙ Down-left",
                    dr: 1,
                    dc: -1
                },
                {
                    id: "s",
                    label: "↓ Down",
                    dr: 1,
                    dc: 0
                },
                {
                    id: "se",
                    label: "↘ Down-right",
                    dr: 1,
                    dc: 1
                }
            ]

            : directionSet === "backward"

                ? [
                    {
                        id: "nw",
                        label: "↖ Up-left",
                        dr: -1,
                        dc: -1
                    },
                    {
                        id: "n",
                        label: "↑ Up",
                        dr: -1,
                        dc: 0
                    },
                    {
                        id: "ne",
                        label: "↗ Up-right",
                        dr: -1,
                        dc: 1
                    }
                ]

                : [
                    {
                        id: "w",
                        label: "← West",
                        dr: 0,
                        dc: -1
                    },
                    {
                        id: "e",
                        label: "→ East",
                        dr: 0,
                        dc: 1
                    }
                ];

        return moves.filter(move =>

            position.col + move.dc >= 0 &&
            position.col + move.dc < 5 &&
            position.row + move.dr >= -1 &&
            position.row + move.dr <= 10

        );

    }


    /* ======================================================
       MOVE PLAYER
    ====================================================== */

    function movePlayer(playerIndex, move, suppressLandingPopup = false) {

        const player = activeGame.players[playerIndex];

        player.position = {
            row: player.position.row + move.dr,
            col: player.position.col + move.dc
        };

        if (player.position.row >= 10) {

            player.position = {
                row: 10,
                col: 2
            };

            renderTokens();

            showModal(
                "Congratulations!",
                `${player.name} reached the finish line!`,
                [
                    makeButton("Play again", "", resetGame)
                ]
            );

            return true;

        }

        renderTokens();

        const squareIndex =
            player.position.row * 5 + player.position.col;

        const square =
            player.position.row >= 0
                ? activeGame.config.squares[squareIndex]
                : null;

        if (suppressLandingPopup) return false;

        if (square && square.type === "joker") {

            activeGame.jokerLandingPlayer = playerIndex;

            showJoker();

        } else if (square) {

            activeGame.currentPlayer = playerIndex;

            showSquare(playerIndex, square);

        } else {

            nextTurn(playerIndex);

        }

        return false;

    }


    /* ======================================================
       MOVEMENT CHOICE POP-UP
    ====================================================== */

    function showDirectionChoice(
        playerIndex,
        directionSet,
        heading,
        afterMove
    ) {

        const player = activeGame.players[playerIndex];

        const moves = availableDirections(
            player.position,
            directionSet
        );

        const grid = document.createElement("div");

        grid.className = "pg-direction-grid";

        moves.forEach(move => {

            grid.appendChild(
                makeButton(move.label, "", () => {

                    hideModal();

                    movePlayer(
                        playerIndex,
                        move,
                        Boolean(afterMove)
                    );

                    if (afterMove) afterMove();

                })
            );

        });

        showModal(
            heading,
            `${player.name}: choose your direction.`,
            [grid],
            { mode: "movement" }
        );

    }


    /* ======================================================
       NORMAL SQUARE
    ====================================================== */

    function showSquare(playerIndex, square) {

        const player = activeGame.players[playerIndex];

        const colourLabel =
            square.colour === "blue"
                ? "Blue square – question"
                : "Yellow square – response";

        const correct = makeButton(
            "Correct",
            "correct",
            () => showDirectionChoice(
                playerIndex,
                "forward",
                "Correct answer"
            )
        );

        const incorrect = makeButton(
            "Incorrect",
            "incorrect",
            () => showDirectionChoice(
                playerIndex,
                "horizontal",
                "Incorrect answer"
            )
        );

        const endTurn = makeButton(
            "Finish turn",
            "secondary",
            () => nextTurn(playerIndex)
        );

        showModal(
            `${player.name} · ${colourLabel}`,
            square.text,
            [correct, incorrect, endTurn]
        );

    }


    /* ======================================================
       JOKER SQUARE
    ====================================================== */

    function showJoker() {

        const landed =
            activeGame.players[activeGame.jokerLandingPlayer];

        const buttons = [

            makeButton(
                "Player A wins",
                "correct",
                () => resolveJoker(0)
            ),

            makeButton(
                "Player B wins",
                "incorrect",
                () => resolveJoker(1)
            )

        ];

        showModal(
            "JOKER!",
            `${landed.name} landed on a Joker. The teacher asks a question for both players. Select the winner.`,
            buttons
        );

    }


    function resolveJoker(winnerIndex) {

        const loserIndex =
            winnerIndex === 0 ? 1 : 0;

        showDirectionChoice(
            winnerIndex,
            "forward",
            `${activeGame.players[winnerIndex].name} wins the Joker`,

            () => {

                showDirectionChoice(
                    loserIndex,
                    "backward",
                    `${activeGame.players[loserIndex].name} moves backwards`,

                    () => nextTurn(
                        activeGame.jokerLandingPlayer
                    )

                );

            }
        );

    }


    /* ======================================================
       NEXT TURN
    ====================================================== */

    function nextTurn(previousIndex) {

        activeGame.currentPlayer =
            previousIndex === 0 ? 1 : 0;

        renderTokens();

        const player =
            activeGame.players[activeGame.currentPlayer];

        showModal(
            "Next turn",
            `${player.name}, it's your turn. Move to a neighbouring rectangle.`,

            [
                makeButton(
                    "Choose movement",
                    "",
                    () => showTurnMovement(activeGame.currentPlayer)
                )
            ]
        );

    }


    /* ======================================================
       PLAYER TURN MOVEMENT
    ====================================================== */

    function showTurnMovement(playerIndex) {

        const player = activeGame.players[playerIndex];

        const moves = availableDirections(
            player.position,
            "forward"
        );

        const grid = document.createElement("div");

        grid.className = "pg-direction-grid";

        moves.forEach(move => {

            grid.appendChild(
                makeButton(move.label, "", () => {

                    hideModal();

                    movePlayer(playerIndex, move);

                })
            );

        });

        showModal(
            `${player.name}'s turn`,
            "Choose one of the available forward directions to reach the next rectangle.",
            [grid]
        );

    }


    /* ======================================================
       RESET GAME
    ====================================================== */

    function resetGame() {

        activeGame.players[0].position = {
            row: -1,
            col: 1
        };

        activeGame.players[1].position = {
            row: -1,
            col: 3
        };

        activeGame.currentPlayer = 0;

        renderTokens();

        showModal(
            "Choose vehicles",
            "Each player selects a vehicle. Player A starts above column 2; Player B starts above column 4.",
            vehiclePicker()
        );

    }


    /* ======================================================
       VEHICLE SELECTION
    ====================================================== */

    function vehiclePicker() {

        const actions = document.createDocumentFragment();

        activeGame.players.forEach((player, playerIndex) => {

            const section = document.createElement("div");

            section.style.margin = "12px 0";

            const label = document.createElement("strong");

            label.textContent = `${player.name}: `;

            section.appendChild(label);

            vehicles.forEach(vehicle => {

                const button = makeButton(
                    vehicle,
                    "pg-vehicle-choice" +
                    (player.vehicle === vehicle ? " selected" : ""),

                    () => {

                        player.vehicle = vehicle;

                        renderTokens();

                        showModal(
                            "Choose vehicles",
                            "Both players can choose a vehicle. Press Start when ready.",
                            vehiclePicker()
                        );

                    }
                );

                section.appendChild(button);

            });

            actions.appendChild(section);

        });

        actions.appendChild(
            makeButton(
                "Start game",
                "correct",
                () => {

                    hideModal();

                    activeGame.currentPlayer = 0;

                    showTurnMovement(0);

                }
            )
        );

        return actions;

    }


    /* ======================================================
       INITIALISE GAME
    ====================================================== */

    async function init(container, options = {}) {

        if (!container) {
            throw new Error("Board game container was not found.");
        }

        const unit = Number(
            options.unit ||
            new URLSearchParams(window.location.search).get("unit") ||
            1
        );

        const config = await loadUnitConfig(unit);

        if (
            !config ||
            !Array.isArray(config.squares) ||
            config.squares.length !== 50
        ) {

            throw new Error(
                `Unit ${unit} must provide exactly 50 board squares.`
            );

        }

        addStyles();

        container.innerHTML = `

          <section class="pg-board-game">

            <div class="pg-game-top">

              <h2 class="pg-game-title"></h2>

              <div class="pg-player-status">

                <span class="pg-player-pill" id="pg-player-a">
                  🚗 Player A
                </span>

                <span class="pg-player-pill" id="pg-player-b">
                  🚙 Player B
                </span>

              </div>

            </div>

            <div class="pg-board-wrap">

              <img
                class="pg-board-image"
                alt="Unit ${unit} board game"
              />

             <div class="pg-token" id="pg-token-a">
    <span class="pg-token-vehicle">🚗</span>
    <span class="pg-token-label">Player A</span>
</div>

<div class="pg-token player-b" id="pg-token-b">
    <span class="pg-token-vehicle">🚙</span>
    <span class="pg-token-label">Player B</span>
</div>

            </div>

            <div class="pg-game-controls">

              <button
                class="pg-btn secondary"
                type="button"
                id="pg-restart"
              >
                Restart game
              </button>

            </div>

            <p class="pg-game-help">
              The teacher checks spoken answers and selects
              Correct or Incorrect. No dice are used.
            </p>

          </section>

          <div class="pg-modal" id="pg-game-modal" hidden>

            <div class="pg-modal-card">

              <h2></h2>

              <p></p>

              <div class="pg-modal-actions"></div>

            </div>

          </div>

        `;

        const image = container.querySelector(".pg-board-image");

        image.src = new URL(
            config.boardImage,
            document.baseURI
        ).href;

        image.onerror = () => {

            image.alt =
                "Board image could not be loaded. Check the boardImage path in the unit configuration.";

        };

        container.querySelector(".pg-game-title").textContent =
            config.title || `Unit ${unit} Board Game`;

        activeGame = {

            config,

            modal: container.querySelector("#pg-game-modal"),

            players: [

                {
                    name: "Player A",
                    vehicle: "🚗",
                    position: {
                        row: -1,
                        col: 1
                    }
                },

                {
                    name: "Player B",
                    vehicle: "🚙",
                    position: {
                        row: -1,
                        col: 3
                    }
                }

            ],

            tokenElements: [

                container.querySelector("#pg-token-a"),
                container.querySelector("#pg-token-b")

            ],

            playerPills: [

                container.querySelector("#pg-player-a"),
                container.querySelector("#pg-player-b")

            ],

            currentPlayer: 0,

            jokerLandingPlayer: 0

        };

        container.querySelector("#pg-restart")
            .addEventListener("click", resetGame);

        renderTokens();

        showModal(
            "Choose vehicles",
            "Each player selects a vehicle. Player A starts above column 2; Player B starts above column 4.",
            vehiclePicker()
        );

    }


    /* ======================================================
       PUBLIC GAME FUNCTION
    ====================================================== */

    window.BoardGame = {
        init
    };

})();
