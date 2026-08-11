const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const { connectDB, saveGameResult } = require('./db');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, { cors: { origin: '*' } });

app.use(cors());

connectDB();

let deck = [];
let gameState = {
    dealer: [],
    dealerHidden: true,
    player: [],
    playerBalance: 500,
    playerBet: 0,
    winner: null,
    gameStarted: false // Game starts after clicking "Deal"
};

// Function to create and shuffle the deck
function initializeDeck() {
    const suits = ['clubs', 'diamonds', 'hearts', 'spades'];
    const values = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A'];
    deck = [];

    for (let suit of suits) {
        for (let value of values) {
            deck.push({ suit, value });
        }
    }

    deck.sort(() => Math.random() - 0.5); // Shuffle the deck
}

// Function to deal the initial cards
function dealInitialCards() {
    gameState.player = [drawCard(), drawCard()];
    gameState.dealer = [drawCard(), drawCard()];
    gameState.dealerHidden = true;
    gameState.gameStarted = true; // Cards are now visible
}

// Function to draw a card
function drawCard() {
    return deck.pop();
}

// Function to calculate hand value
function calculateHandValue(hand) {
    let value = 0;
    let aceCount = 0;

    for (let card of hand) {
        if (['J', 'Q', 'K'].includes(card.value)) {
            value += 10;
        } else if (card.value === 'A') {
            aceCount++;
            value += 11;
        } else {
            value += parseInt(card.value);
        }
    }

    while (value > 21 && aceCount > 0) {
        value -= 10;
        aceCount--;
    }

    return value;
}

// Function to get public game state (hides all cards before deal)
function getPublicGameState() {
    return {
        player: gameState.gameStarted
            ? gameState.player
            : [{ value: '?', suit: '?' }, { value: '?', suit: '?' }],
        dealer: gameState.gameStarted
            ? (gameState.dealerHidden
                ? [gameState.dealer[0], { value: '?', suit: '?' }]
                : gameState.dealer)
            : [{ value: '?', suit: '?' }, { value: '?', suit: '?' }],
        winner: gameState.winner,
        playerBalance: gameState.playerBalance,
        playerBet: gameState.playerBet,
        dealerHidden: gameState.dealerHidden,
        gameStarted: gameState.gameStarted,
    };
}

// Function to determine the winner
function determineWinner() {
    const playerScore = calculateHandValue(gameState.player);
    const dealerScore = calculateHandValue(gameState.dealer);

    if (dealerScore > 21) {
        gameState.winner = "Player Wins! Dealer Busted!";
        gameState.playerBalance += gameState.playerBet * 2;
    } else if (playerScore > dealerScore) {
        gameState.winner = "Player Wins!";
        gameState.playerBalance += gameState.playerBet * 2;
    } else if (playerScore < dealerScore) {
        gameState.winner = "Dealer Wins!";
    } else {
        gameState.winner = "It's a Tie!";
        gameState.playerBalance += gameState.playerBet;
    }

    saveGameResult(
        gameState.winner,
        gameState.playerBet,
        gameState.playerBalance
    );

    io.emit('gameState', getPublicGameState());
}

// Socket.io connections
io.on('connection', (socket) => {
    console.log("A player connected!");

    initializeDeck();
    io.emit('gameState', getPublicGameState());

    socket.on('placeBet', (betAmount) => {
        if (betAmount >= 5 && betAmount <= gameState.playerBalance) {
            gameState.playerBet = betAmount;
            gameState.playerBalance -= betAmount;
        }
        io.emit('gameState', getPublicGameState());
    });

    socket.on('deal', () => {
        dealInitialCards();
        io.emit('gameState', getPublicGameState());
    });

    socket.on('playerAction', (action) => {
        if (!gameState.gameStarted) return;

        if (action === 'hit') {
            gameState.player.push(drawCard());

            if (calculateHandValue(gameState.player) > 21) {
                gameState.winner = "Dealer Wins! Player Busted!";

                saveGameResult(
                    gameState.winner,
                    gameState.playerBet,
                    gameState.playerBalance
                );
            }
            io.emit('gameState', getPublicGameState());

        } else if (action === 'stand') {
            gameState.dealerHidden = false;

            const revealDealerCards = () => {
                if (calculateHandValue(gameState.dealer) < 17) {
                    gameState.dealer.push(drawCard());
                    io.emit('gameState', getPublicGameState());

                    setTimeout(revealDealerCards, 1000);
                } else {
                    determineWinner();
                }
            };

            revealDealerCards();
        }
    });

    socket.on('restartGame', () => {
        initializeDeck();
        gameState.player = [];
        gameState.dealer = [];
        gameState.playerBet = 0;
        gameState.winner = null;
        gameState.gameStarted = false;
        io.emit('gameState', getPublicGameState());
    });

    socket.on('disconnect', () => {
        console.log("A player disconnected!");
    });
});

server.listen(5500, () => {
    console.log("Server is running on port 5500");
});