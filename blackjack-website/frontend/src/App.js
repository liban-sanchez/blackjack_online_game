import React, { useState, useEffect } from 'react';
import io from 'socket.io-client';

const socket = io('http://localhost:5500'); // Ensure this matches your backend

export default function Blackjack() {
  const [gameState, setGameState] = useState(null);
  const [betAmount, setBetAmount] = useState(5);

  useEffect(() => {
    socket.on('gameState', (state) => {
      setGameState(state);
    });

    return () => socket.off('gameState');
  }, []);

  const placeBet = () => {
    if (betAmount >= 5 && betAmount <= gameState.playerBalance) {
      socket.emit('placeBet', betAmount);
    }
  };

  const dealCards = () => socket.emit('deal');
  const hit = () => socket.emit('playerAction', 'hit');
  const stand = () => socket.emit('playerAction', 'stand');
  const restartGame = () => socket.emit('restartGame');

  // Function to get the correct card image filename
  const getCardImage = (card) => {
    if (!card || card.value === '?' || card.suit === '?') {
      return process.env.PUBLIC_URL + '/cards/back.png'; // Hidden card before deal
    }

    // Map face cards and suits to correct file names
    const valueMap = { 'J': 'jack', 'Q': 'queen', 'K': 'king', 'A': 'ace' };
    const value = valueMap[card.value] || card.value;
    const suit = card.suit.toLowerCase();

    return `${process.env.PUBLIC_URL}/cards/${value}_of_${suit}.png`;
  };

  return (
    <div style={{
      textAlign: 'center',
      padding: '20px',
      backgroundImage: `url(${process.env.PUBLIC_URL + "/background.jpg"})`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      backgroundRepeat: 'no-repeat',
      height: '100vh',
      color: 'white',
    }}>
      <h1 style={{
        textShadow: '2px 2px 4px black', 
        fontSize: '50px',
      }}>
        <img 
          src={process.env.PUBLIC_URL + "/cards/king_of_hearts.png"} 
          alt="King of Hearts" 
          style={{ width: '100px', marginRight: '10px' }} 
        />
        Blackjack
        <img 
          src={process.env.PUBLIC_URL + "/cards/ace_of_diamonds.png"} 
          alt="Ace of Diamonds" 
          style={{ width: '100px', marginLeft: '10px' }} 
        />
      </h1>

      {gameState && (
        <>
          <h2 style={{ textShadow: '2px 2px 4px black' }}>
            Balance: ${gameState.playerBalance}
          </h2>
          <h3 style={{ textShadow: '2px 2px 4px black' }}>
            Current Bet: ${gameState.playerBet}
          </h3>

          <h2 style={{ textShadow: '2px 2px 4px black' }}>Dealer's Hand</h2>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '10px' }}>
            {gameState.dealer.map((card, index) => (
              <img 
                key={index} 
                src={getCardImage(card)} 
                alt={`${card.value} of ${card.suit}`} 
                style={{ width: '120px', height: '180px', objectFit: 'cover' }} 
              />
            ))}
          </div>

          <h2 style={{ textShadow: '2px 2px 4px black' }}>Your Hand</h2>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '10px' }}>
            {gameState.player.map((card, index) => (
              <img 
                key={index} 
                src={getCardImage(card)} 
                alt={`${card.value} of ${card.suit}`} 
                style={{ width: '120px', height: '180px', objectFit: 'cover' }} 
              />
            ))}
          </div>

          {gameState.winner ? (
            <>
              <h2 style={{
                color: 'red',
                textShadow: '2px 2px 4px white',
              }}>
                {gameState.winner}
              </h2>
              <button onClick={restartGame} style={{
                margin: '10px',
                padding: '10px',
                background: 'green',
                color: 'white',
                fontSize: '16px',
                borderRadius: '5px',
                border: 'none',
                cursor: 'pointer',
              }}>
                Restart Game
              </button>
            </>
          ) : (
            <>
              {!gameState.gameStarted ? (
                <>
                  <input 
                    type="number" 
                    value={betAmount} 
                    onChange={(e) => setBetAmount(Number(e.target.value))}
                    min="5"
                    max={gameState.playerBalance}
                    style={{
                      fontSize: '16px',
                      padding: '5px',
                      textAlign: 'center',
                      borderRadius: '5px',
                      border: '2px solid white',
                      backgroundColor: 'transparent',
                      color: 'white',
                      textShadow: '2px 2px 4px black',
                    }}
                  />
                  <button onClick={placeBet} disabled={gameState.playerBet > 0} style={{
                    margin: '10px',
                    padding: '10px',
                    background: 'blue',
                    color: 'white',
                    fontSize: '16px',
                    borderRadius: '5px',
                    border: 'none',
                    cursor: 'pointer',
                  }}>
                    Place Bet
                  </button>
                  <button onClick={dealCards} disabled={gameState.playerBet === 0} style={{
                    margin: '10px',
                    padding: '10px',
                    background: 'purple',
                    color: 'white',
                    fontSize: '16px',
                    borderRadius: '5px',
                    border: 'none',
                    cursor: 'pointer',
                  }}>
                    Deal
                  </button>
                </>
              ) : (
                <>
                  <button onClick={hit} style={{
                    margin: '10px',
                    padding: '10px',
                    background: 'darkred',
                    color: 'white',
                    fontSize: '16px',
                    borderRadius: '5px',
                    border: 'none',
                    cursor: 'pointer',
                  }}>
                    Hit
                  </button>
                  <button onClick={stand} style={{
                    margin: '10px',
                    padding: '10px',
                    background: 'darkblue',
                    color: 'white',
                    fontSize: '16px',
                    borderRadius: '5px',
                    border: 'none',
                    cursor: 'pointer',
                  }}>
                    Stand
                  </button>
                </>
              )}
            </>
          )}
        </>
      )}
    </div>
  );
}


