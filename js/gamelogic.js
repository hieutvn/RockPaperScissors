const rock                  = document.getElementById('rock');
const paper                 = document.getElementById('paper');
const scissors              = document.getElementById('scissors');
const lifebarPlayer         = document.getElementById('active_player-lifebar');
const lifebarComputer       = document.getElementById('computer-lifebar');

const resultRenderPlayer        = document.getElementById('result-render-player');
const resultRenderComputer      = document.getElementById('result-render-computer');
const resultRenderRound         = document.getElementById('roundResultCanv');
const resultRenderPlayerCtx     = resultRenderPlayer.getContext('2d');
const resultRenderComputerCtx   = resultRenderComputer.getContext('2d');
const resultRenderRoundCtx      = resultRenderRound.getContext('2d');


const buttons           = document.querySelectorAll('button');

const options           = [rock, paper, scissors];
let life                = { mack: 100, kenji: 100 };
const damage            = 20;
const font              = new FontFace('Jersey', 'url(src/Jersey_10/Jersey10-Regular.woff)');


import { SamuraiMack, SamuraiKenji } from "./classes.js";
import { ctx } from "./main.js";
export { playRound, decideHit, damageDisplay, font };

function playersTurn()
{
    return new Promise((resolve, reject) => {
        options.forEach(option => {
            option.addEventListener('click', function() {
                
                let playersSelection = option;

                resolve(playersSelection.id);
            });
        });
    });
    
}

async function computersTurn() {

    const player = await playersTurn();
    return new Promise((resolve, reject) => {

        let select                = Math.floor(Math.random() * options.length);
        let computersSelection    = options[select];

            resolve(computersSelection.id);
        
    });
}

function checkWin(playersSelection, computersSelection) {

    let roundResult = '';

    if (playersSelection === computersSelection) {

        roundResult = 'TIE';
    }
    else if (
            (playersSelection === 'rock' && computersSelection === 'scissors') ||
            (playersSelection === 'paper' && computersSelection === 'rock') ||
            (playersSelection === 'scissors' && computersSelection === 'paper')) {

        roundResult = 'PLAYER HITS';
    }
    else if (
            (computersSelection === 'rock' && playersSelection === 'scissors') ||
            (computersSelection === 'paper' && playersSelection === 'rock') ||
            (computersSelection === 'scissors' && playersSelection === 'paper')) {

        roundResult = 'COMPUTER HITS';
    }

    return roundResult;
}

function decideHit(result) {

    disableButtons();

    if (result === 'PLAYER HITS') {

        SamuraiMack.state.isWin             = true;
        SamuraiKenji.state.isTakingHit      = true;

        life.kenji                         -= damage;
        
        updateLifeBar(life.kenji, lifebarComputer);
        
        SamuraiMack.changeSprite('attack');
        SamuraiKenji.changeSprite('takeHit');
    }
    else if (result === 'COMPUTER HITS') {

        SamuraiKenji.state.isWin            = true;
        SamuraiMack.state.isTakingHit       = true;

        life.mack                          -= damage;
        updateLifeBar(life.mack, lifebarPlayer);

        SamuraiKenji.changeSprite('attack');
        SamuraiMack.changeSprite('takeHit');
    }
    else if (result ==='TIE') {

        return;
    }
}

function decideDeath(lifeMack, lifeKenji) {

    if (lifeMack <= 0) {

        SamuraiMack.changeSprite('death');
        SamuraiMack.state.isDead = true;

        return true;
    }
    else if (lifeKenji <= 0) {

        SamuraiKenji.changeSprite('death');
        SamuraiKenji.state.isDead = true;

        return true;
    }

    return false;
}

function disableButtons() {

    buttons.forEach((button) => button.disabled = true );

    setTimeout(() => { 

        buttons.forEach((button) => button.disabled = false );
    }, 1000);
}

function updateLifeBar(life, lifebar) {

    lifebar.style.width = life + '%';
}

function damageDisplay( {render, text, position, font, color, align} ) {

    render.font            = font;
    render.fillStyle       = color;
    render.textAlign       = align;
    render.fillText(text, position.x, position.y);
}

function resultRender(playersSelection, computersSelection, result) {

    //window.requestAnimationFrame(resultRender);

    resultRenderPlayerCtx.clearRect(0, 0, resultRenderPlayer.width, resultRenderPlayer.height);
    resultRenderComputerCtx.clearRect(0, 0, resultRenderComputer.width, resultRenderComputer.height);
    resultRenderRoundCtx.clearRect(0, 0, resultRenderRound.width, resultRenderRound.height);


    damageDisplay({
        render          : resultRenderPlayerCtx,
        text            : playersSelection,
        position        : { x: 10, y: 70 },
        font            : '60px Jersey',
        color           : 'white',
        align           : 'left'
    });

    damageDisplay({
        render          : resultRenderComputerCtx,
        text            : computersSelection,
        position        : { x: 10, y: 70 },
        font            : '60px Jersey',
        color           : 'white',
        align           : 'left'
    });

    damageDisplay({
        render          : resultRenderRoundCtx,
        text            : result,
        position        : { x: 10, y: 85 },
        font            : '50px Jersey',
        color           : 'white',
        align           : 'left'
    });

}


async function playRound() {

    while (life.mack > 0 && life.kenji > 0) {

        const playersSelection      = await playersTurn();
        const computersSelection    = await computersTurn();
    
        console.log('Player: ', playersSelection);
        console.log('Computer: ', computersSelection);

        let result = checkWin(playersSelection, computersSelection);
        resultRender(playersSelection, computersSelection, result);
        decideHit(result);

        console.log('Result: ', result);
        console.log('Mack HP: ',life.mack, 'Kenji HP: ', life.kenji);
        const endGame = decideDeath(life.mack, life.kenji);

        if (endGame) {

            console.log('END GAME');
        }
        console.log('END ROUND');
    } 

    

}