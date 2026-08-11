# Online Blackjack Game

A full-stack real-time Blackjack web application built with React, Node.js, Express, Socket.IO, and Microsoft SQL Server.

The application provides an interactive Blackjack experience with real-time game state synchronization, betting functionality, persistent game results, and a SQL Server-backed database.

## Features

- Interactive Blackjack gameplay
- Hit and stand player actions
- Blackjack hand-value calculation with Ace handling
- Automated dealer behavior
- Player betting and balance tracking
- Real-time communication using Socket.IO
- Persistent game-result storage using Microsoft SQL Server
- Game history including:
  - Game result
  - Bet amount
  - Ending balance
  - Date and time played

## Tech Stack

### Frontend
- React
- JavaScript
- HTML/CSS

### Backend
- Node.js
- Express
- Socket.IO
- REST-ready server architecture

### Database
- Microsoft SQL Server 2022
- T-SQL
- Node `mssql` driver
- Parameterized SQL queries

### Development Tools
- Git
- GitHub
- Docker
- Docker Desktop

## Architecture

The application uses a full-stack client-server architecture:

React Frontend  
↓  
Socket.IO  
↓  
Node.js / Express Backend  
↓  
Microsoft SQL Server  
↓  
BlackjackDB

The frontend handles the user interface and player interactions. Socket.IO provides real-time communication between the client and server. The Node.js backend manages Blackjack game logic and communicates with SQL Server to persist completed game results.

## Database

The application uses a SQL Server database named `BlackjackDB`.

Game results are stored in the `GameResults` table.

Example schema:

```sql
CREATE TABLE GameResults (
    id INT IDENTITY(1,1) PRIMARY KEY,
    result VARCHAR(100) NOT NULL,
    bet_amount DECIMAL(10,2) NOT NULL,
    ending_balance DECIMAL(10,2) NOT NULL,
    played_at DATETIME2 DEFAULT GETDATE()
);
